const assert = require('node:assert/strict');
const fs = require('node:fs');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.VERCEL_ENV = 'preview';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local';

const { getProductList } = require('../lib/content');
const { resolveCheckoutItems } = require('../lib/commerce');
const { publicCourses, officialPrice, readStudents, studentMetadata, ACCESS_NOTE } = require('../lib/red-cross-online-courses');
const { isTrainingOrCourse, isRedCrossOnlineCourse } = require('../lib/env-flag');
const { rateShipment } = require('../lib/canada-post');
const { resolveFulfilment } = require('../lib/installation');
const Hst = require('../lib/hst');
const { formatOrderEmail } = require('../lib/order-notification');
const prices = require('../config/red-cross-online-courses.json').prices_cents;

(async () => {
  const courses = publicCourses();
  assert.equal(courses.length, 16);
  for (const course of courses) {
    assert.equal(course.mode, 'buy_now');
    assert.equal(course.checkout_verified, true);
    assert.equal(course.amount, prices[course.id]);
    assert.equal(course.amount, officialPrice(course.id));
    assert.equal(course.tax_behavior, 'taxable');
    assert.equal(course.shippable, false);
    assert.equal(isTrainingOrCourse(course), false);
    assert.equal(isRedCrossOnlineCourse(course), true);
  }
  assert.ok(!JSON.stringify(courses).match(/cost_cents|cost_basis|"tp"|tp_cents|distributor/));

  const list = await getProductList(null);
  const listed = list.filter((product) => isRedCrossOnlineCourse(product));
  assert.equal(listed.length, 16);
  assert.ok(listed.every((course) => course.mode === 'buy_now' && course.amount === prices[course.id]));
  const training = list.filter((product) => product.id && String(product.id).startsWith('soteria-training-'));
  assert.ok(training.length >= 7);
  assert.ok(training.every((course) => course.mode === 'request_quote' && course.checkout_verified !== true));
  const supplier = list.filter((product) => product.tag === 'SOS' || product.category === 'Supplier training courses (SOS)');
  assert.ok(supplier.length >= 10);
  assert.ok(supplier.every((course) => course.mode === 'request_quote'));
  assert.equal(isTrainingOrCourse({ id: 'soteria-ready-silver', name: 'Soteria Ready Silver', category: 'Soteria Ready' }), false);
  const ready = fs.readFileSync('expansion.js', 'utf8');
  assert.match(ready, /Request a quote/);
  assert.doesNotMatch(ready, /Pay now, Soteria will contact you to book your session date/);
  const note = JSON.parse(fs.readFileSync('config/soteria-training.json', 'utf8')).session_checkout_note;
  assert.equal(note, 'Pay now, Soteria will contact you to book your session date');
  for (const file of ['app.js', 'expansion.js', 'quote-cart.js', 'lib/order-notification.js']) {
    assert.equal(fs.readFileSync(file, 'utf8').includes(note), false);
    assert.match(fs.readFileSync(file, 'utf8'), /course access within 24 hours of payment/);
  }

  const course = courses[0];
  const students = [{ firstName: 'Pat', lastName: 'Example', email: 'pat@valid.ca' }, { firstName: 'Sam', lastName: 'Lee', email: 'sam@valid.ca' }];
  assert.throws(() => readStudents({ quantity: 2, participants: [students[0]] }), /each course seat/);
  assert.throws(() => readStudents({ quantity: 1, participants: [{ firstName: 'Pat', email: 'pat@valid.ca' }] }), /each course seat/);
  const bought = await resolveCheckoutItems([{ productId: course.id, quantity: 2, participants: students, price: course.amount }], async () => course);
  assert.equal(bought[0].product.amount, 3000);
  assert.equal(bought[0].participants[1].lastName, 'Lee');
  const hst = Hst.summarize([{ amountCents: bought[0].product.amount, quantity: 2, taxable: true }], 0, 0);
  assert.equal(hst.taxCents, Math.round(6000 * 13 / 100));
  await assert.rejects(() => resolveCheckoutItems([{ productId: course.id, quantity: 1, participants: [students[0]] }], async () => ({ ...course, amount: 9999 })), /does not match the catalogue/);
  await assert.rejects(() => resolveCheckoutItems([{ productId: course.id, quantity: 1, price: 1, participants: [students[0]] }], async () => course), /does not match the catalogue/);

  let called = false;
  const courseOnly = await rateShipment([{ ...course, quantity: 1, shipping: { weight_kg: 99, length_cm: 99, width_cm: 99, height_cm: 99 } }], 'N6A1A1', { fetchImpl: async () => { called = true; throw new Error('Canada Post was called'); } });
  assert.equal(called, false);
  assert.equal(courseOnly.amountCents, 0);
  assert.equal(resolveFulfilment([course], { installationRequested: true, postal: 'N6A 1A1' }).rejected, true);
  process.env.CANADA_POST_API_USERNAME = 'user';
  process.env.CANADA_POST_API_PASSWORD = 'secret';
  process.env.CANADA_POST_CUSTOMER_NUMBER = '000111';
  process.env.CANADA_POST_ORIGIN_POSTAL_CODE = 'N7L3Y5';
  let xml = '';
  const mixed = await rateShipment([
    { shippable: true, catalogue: 'aed', quantity: 1, shipping: { weight_kg: 2, length_cm: 30, width_cm: 20, height_cm: 10 } },
    { ...course, quantity: 3, shipping: { weight_kg: 99, length_cm: 99, width_cm: 99, height_cm: 99 } }
  ], 'N6A 1A1', { fetchImpl: async (url, options) => { xml = options.body; return { ok: true, text: async () => '<price-quote><service-code>DOM.EP</service-code><service-name>Expedited</service-name><base>12.50</base></price-quote>' }; } });
  assert.match(xml, new RegExp('<weight>2</weight>'));
  assert.doesNotMatch(xml, />99</);
  assert.equal(mixed.amountCents, 1250);
  const physical = Hst.summarize([{ amountCents: 3000, quantity: 1, taxable: true }, { amountCents: 179900, quantity: 1, taxable: true }], mixed.amountCents, 0);
  assert.equal(physical.shippingTax, Math.round(1250 * 13 / 100));

  const packed = studentMetadata([{ courseId: course.id, firstName: 'A'.repeat(80), lastName: 'B'.repeat(80), email: 'person@valid.ca' }].concat(Array.from({ length: 40 }, (_, index) => ({ courseId: course.id, firstName: 'First' + index, lastName: 'Last' + index, email: 'student' + index + '@valid.ca' }))));
  assert.equal(packed.metadata.course_access, 'yes');
  assert.ok(Object.keys(packed.metadata).some((key) => key.startsWith('course_students_')));
  const email = formatOrderEmail({ id: 'cs_test_local', metadata: packed.metadata, customer_details: { name: 'Buyer', email: 'buyer@valid.ca' }, line_items: { data: [] }, currency: 'cad', amount_total: 6000 });
  assert.match(email, /Pat Example|First0 Last0|course access within 24 hours/);
  assert.match(email, /student0@valid.ca/);
  assert.doesNotMatch(email, /cost_cents|tp_cents/);
  const overflow = studentMetadata(Array.from({ length: 200 }, (_, index) => ({ courseId: 'crc-online-dogs-cats', firstName: 'Firstname' + index, lastName: 'Lastname' + index, email: 'student' + index + '@example.ca' })));
  assert.equal(overflow.metadata.course_students_overflow, 'order_notes');
  assert.ok(overflow.full.length > overflow.metadata.course_students_01.length);
  assert.equal(ACCESS_NOTE, "You'll receive course access within 24 hours of payment");
  console.log('Red Cross checkout checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
