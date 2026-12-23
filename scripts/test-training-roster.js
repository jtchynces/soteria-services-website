const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sections = require('../catalogue-sections');
const { courses } = require('../lib/soteria-training');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
delete process.env.ENABLE_DEMO_CONTENT;
delete process.env.SOS_CATALOG_PREVIEW;
delete process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT;
delete process.env.STRIPE_SECRET_KEY;
process.env.NODE_ENV = 'production';

const { getProductList } = require('../lib/content');
const config = JSON.parse(fs.readFileSync('config/soteria-training.json', 'utf8'));

assert.equal(config.currency, 'cad');
assert.equal(config.courses.length, 7);
assert.ok(!JSON.stringify(config).match(/cost|tp_cents|"tp"/i));

const expected = [
  ['soteria-training-basic-first-aid', 'Basic First Aid (formerly Emergency First Aid)', 9000, false],
  ['soteria-training-intermediate-first-aid', 'Intermediate First Aid (formerly Standard First Aid)', 13000, false],
  ['soteria-training-blended-first-aid', 'Blended First Aid (for Standard/Intermediate)', 0, true],
  ['soteria-training-basic-life-support', 'Basic Life Support', 0, true],
  ['soteria-training-oxygen-and-airways', 'Oxygen and Airways', 0, true],
  ['soteria-training-first-responder', 'First Responder', 57500, false],
  ['soteria-training-emr', 'EMR (Emergency Medical Responder)', 100000, false]
];

function roster(list) {
  return list.filter(sections.isTrainingProduct);
}

(async () => {
  process.env.SOS_PRICED_CATALOGUE = 'true';
  const rows = [
    { id: 'db-efa', category: 'First Aid Training', name: 'Emergency First Aid', description: 'Old copy', amount: 5000, currency: 'cad', mode: 'buy_now', enabled: true, checkout_verified: true, tax_behavior: 'confirm_manually' },
    { id: 'db-bls', category: 'First Aid Training', name: 'BLS', description: 'Old', amount: 8000, mode: 'buy_now', enabled: true, tax_behavior: 'non_taxable' },
    { id: 'db-hidden', category: 'First Aid Training', name: 'Standard First Aid', amount: 100, enabled: false, mode: 'request_quote' },
    { id: 'sos-web-efa', category: 'First Aid Training', name: 'Emergency First Aid Training', amount: 1, enabled: true, mode: 'request_quote' },
    { id: 'first-aid-training-seat', category: 'First Aid Training', name: 'First Aid / CPR Training Seat', amount: 12500, enabled: true, mode: 'buy_now' },
    { id: 'soteria-custom', category: 'First Aid Training', name: 'Emergency First Aid Training', amount: 1, enabled: true, mode: 'request_quote' }
  ];
  const db = { from: () => ({ select: () => ({ order: async () => ({ data: rows, error: null }) }) }) };
  const merged = await getProductList(db);
  const training = roster(merged);
  assert.equal(training.some((product) => product.id === 'sos-web-efa'), false);
  assert.equal(training.some((product) => product.id === 'first-aid-training-seat'), false);
  assert.equal(training.some((product) => product.id === 'soteria-training-basic-first-aid'), false);
  const basic = training.find((product) => product.id === 'db-efa');
  assert.equal(basic.name, 'Basic First Aid (formerly Emergency First Aid)');
  assert.equal(basic.amount, 9000);
  assert.equal(basic.mode, 'request_quote');
  assert.equal(basic.checkout_verified, false);
  assert.equal(basic.training_source, 'database');
  assert.equal(basic.price_note, undefined);
  const sameName = merged.find((product) => product.id === 'soteria-custom');
  assert.equal(sameName.training_suppressed, true);
  assert.equal(training.some((product) => product.id === 'soteria-custom'), false);
  const bls = training.find((product) => product.id === 'db-bls');
  assert.equal(bls.name, 'Basic Life Support');
  assert.equal(bls.amount, 0);
  assert.equal(bls.contact_for_pricing, true);
  assert.equal(bls.mode, 'request_quote');
  assert.equal(bls.price_note, undefined);
  assert.equal(training.some((product) => product.id === 'soteria-training-basic-life-support'), false);
  const hst = training.filter((product) => product.price_note === '+ HST').map((product) => product.id).sort();
  assert.deepEqual(hst, ['soteria-training-emr', 'soteria-training-first-responder']);
  for (const [id, name, amount, contact] of expected) {
    if (id === 'soteria-training-basic-first-aid' || id === 'soteria-training-basic-life-support') continue;
    const course = training.find((product) => product.id === id);
    assert.ok(course, id);
    assert.equal(course.name, name);
    assert.equal(course.amount, amount);
    assert.equal(course.category, 'First Aid Training');
    assert.equal(!!course.contact_for_pricing, contact);
    assert.equal(course.training_source, 'config');
    assert.doesNotMatch(course.description, /WSIB/i);
    assert.ok(course.learns);
    assert.ok(course.audience);
    assert.ok(course.duration);
    assert.ok(course.delivery);
    assert.ok(course.group_booking);
  }
  assert.equal(training.filter((product) => product.price_note && product.price_note !== '+ HST').length, 0);
  assert.ok(training.every((product) => product.category === 'First Aid Training'));
  assert.equal(merged.some((product) => product.id === 'sos-web-sfa' && sections.isTrainingProduct(product)), false);
  assert.ok(!JSON.stringify(training).match(/cost_cents|tp_cents|"tp"/));

  const plain = roster(await getProductList(null));
  assert.equal(plain.length, 7);
  assert.deepEqual(plain.map((product) => product.id), courses().map((course) => course.id));
  assert.ok(plain.every((product) => product.training_source === 'config'));

  const app = fs.readFileSync('app.js', 'utf8');
  const index = fs.readFileSync('index.html', 'utf8');
  assert.match(index, /href="\/soteria-ready" data-link>Soteria Ready/);
  assert.doesNotMatch(index, />Soteria Pulse</);
  assert.doesNotMatch(app, /soteria-pulse/);
  assert.doesNotMatch(app, /history\.replaceState\(null,'','\/soteria-ready'\)/);
  assert.doesNotMatch(app, /filter==='Mask Fit'/);
  assert.doesNotMatch(app, /serviceOptions=\[[^\]]*Mask Fit Testing/);
  assert.match(app, /contact_for_pricing/);
  const priceStart = app.indexOf('function productPriceMarkup');
  const priceFn = app.slice(priceStart, app.indexOf('function productCard'));
  const context = { esc: (value) => String(value), money: (cents) => '$' + (cents / 100).toFixed(2) };
  vm.createContext(context);
  vm.runInContext(priceFn + '\nthis.markup = productPriceMarkup;', context);
  assert.equal(context.markup({ contact_for_pricing: true, amount: 9000, price_verified: true }), '<p><strong>Price on request</strong></p>');
  const unpriced = ['soteria-training-blended-first-aid', 'soteria-training-basic-life-support', 'soteria-training-oxygen-and-airways'];
  for (const course of plain) {
    const html = context.markup(course);
    assert.match(html, /<p><strong>.+<\/strong>/);
    assert.doesNotMatch(html, /<strong>\s*<\/strong>/);
    if (unpriced.includes(course.id)) assert.equal(html, '<p><strong>Price on request</strong></p>');
    else assert.match(html, /\$\d/);
  }
  assert.match(context.markup({ price_verified: true, amount: 57500, tax_behavior: 'taxable' }), /\$575\.00/);
  assert.match(context.markup({ price_verified: true, amount: 57500, tax_behavior: 'taxable' }), /HST \(13%\) \$74\.75/);
  assert.equal(context.markup({ price_verified: true, amount: 9000 }), '<p><strong>$90.00</strong></p>');
  const expansion = fs.readFileSync('expansion.js', 'utf8');
  assert.doesNotMatch(expansion, /soteria-pulse/);
  assert.doesNotMatch(expansion, /pulse-demo-form/);
  assert.doesNotMatch(expansion, /\['PRESTAN Equipment'/);
  delete process.env.SOS_PRICED_CATALOGUE;
  const productionRows = [
    { id: 'kit-trauma', category: 'First Aid Kits', name: 'Trauma/Crisis Standard Nylon Small', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'athletic-box', category: 'First Aid Training', name: 'Athletic Standard - Utility Box (Plastic) Medium', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'db-bls-full', category: 'First Aid Training', name: 'Basic Life Support', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'db-blend-old', category: 'First Aid Training', name: 'Blended Intermediate (Standard) First Aid', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'db-basic-slash', category: 'First Aid Training', name: 'Basic/Emergency First Aid', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'db-inter-old', category: 'First Aid Training', name: 'Intermediate/Standard First Aid & CPR', amount: 100, enabled: true, mode: 'request_quote' },
    { id: 'db-extra-course', category: 'First Aid Training', name: 'Old Workplace Seminar', amount: 100, enabled: true, mode: 'request_quote' }
  ];
  const productionDb = { from: () => ({ select: () => ({ order: async () => ({ data: productionRows, error: null }) }) }) };
  const production = await getProductList(productionDb);
  const productionTraining = roster(production);
  assert.equal(productionTraining.length, 7);
  assert.equal(new Set(productionTraining.map((product) => product.name)).size, 7);
  const basicSlash = productionTraining.find((product) => product.id === 'db-basic-slash');
  const intermediateOld = productionTraining.find((product) => product.id === 'db-inter-old');
  const blendedOld = productionTraining.find((product) => product.id === 'db-blend-old');
  const blsFull = productionTraining.find((product) => product.id === 'db-bls-full');
  assert.equal(basicSlash.name, 'Basic First Aid (formerly Emergency First Aid)');
  assert.equal(basicSlash.amount, 9000);
  assert.equal(intermediateOld.name, 'Intermediate First Aid (formerly Standard First Aid)');
  assert.equal(intermediateOld.amount, 13000);
  assert.equal(blendedOld.name, 'Blended First Aid (for Standard/Intermediate)');
  assert.equal(blendedOld.contact_for_pricing, true);
  assert.equal(blsFull.name, 'Basic Life Support');
  assert.equal(blsFull.contact_for_pricing, true);
  assert.equal(productionTraining.some((product) => product.id === 'soteria-training-basic-first-aid'), false);
  assert.equal(productionTraining.some((product) => product.id === 'soteria-training-basic-life-support'), false);
  const box = production.find((product) => product.id === 'athletic-box');
  assert.equal(sections.isEquipmentProduct(box), true);
  assert.equal(sections.isTrainingProduct(box), false);
  assert.equal(box.category, 'First Aid Kits & Refills');
  const extra = production.find((product) => product.id === 'db-extra-course');
  assert.equal(extra.training_suppressed, true);
  assert.equal(sections.isTrainingProduct(extra), false);
  const hidden = production.filter((product) => product.training_suppressed).map((product) => product.name);
  assert.deepEqual(hidden, ['Old Workplace Seminar']);
  console.log('Hidden unmatched training rows:', hidden.join(', '));
  console.log('Training roster checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
