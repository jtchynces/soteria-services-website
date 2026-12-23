const assert = require('node:assert/strict');
const fs = require('node:fs');
const { courses, overlayTraining } = require('../lib/soteria-training');
const { publicCourses } = require('../lib/red-cross-online-courses');
const { getProductList } = require('../lib/content');
const CatalogueSections = require('../catalogue-sections');
const { captureProductPages } = require('../lib/prerender');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';

const sheets = {
  'soteria-training-basic-first-aid': /6\.5 hours|7 hours/,
  'soteria-training-intermediate-first-aid': /13 hours|14 hours/,
  'soteria-training-blended-first-aid': /8 hours online/,
  'soteria-training-basic-life-support': /4 hours/,
  'soteria-training-oxygen-and-airways': /1–2 hours|1-2 hours/,
  'soteria-training-first-responder': /40 hours/,
  'soteria-training-emr': /80–120 hours|80-120 hours/
};

const roster = courses();
assert.equal(roster.length, 7);
for (const course of roster) {
  assert.doesNotMatch(course.description, /^A |^An /);
  assert.ok(course.learns, course.id);
  assert.ok(course.audience, course.id);
  assert.match(course.duration, sheets[course.id], course.id);
  assert.ok(course.certification, course.id);
  assert.ok(course.delivery, course.id);
  assert.match(course.group_booking, /Wallaceburg/);
  assert.match(course.group_booking, /Chatham-Kent/);
  assert.match(course.group_booking, /on-site/);
}
assert.equal(roster.find((course) => course.id === 'soteria-training-basic-life-support').prerequisites, 'None');
assert.equal(roster.find((course) => course.id === 'soteria-training-emr').prerequisites, 'Standard First Aid with CPR Level C.');
assert.equal(roster.find((course) => course.id === 'soteria-training-basic-first-aid').prerequisites, undefined);
assert.equal(roster.find((course) => course.id === 'soteria-training-basic-first-aid').amount_cents, 9000);
assert.equal(roster.find((course) => course.id === 'soteria-training-intermediate-first-aid').amount_cents, 13000);
assert.equal(roster.find((course) => course.id === 'soteria-training-first-responder').amount_cents, 57500);
assert.equal(roster.find((course) => course.id === 'soteria-training-emr').amount_cents, 100000);

const overlaid = overlayTraining([{ id: 'db-bls', category: 'First Aid Training', name: 'BLS', description: 'Old copy from admin', amount: 1, enabled: true }]);
const bls = overlaid.find((product) => product.id === 'db-bls');
assert.equal(bls.description, roster.find((course) => course.id === 'soteria-training-basic-life-support').description);
assert.equal(bls.duration, 'Stand-alone course: 4 hours. With Airway Management: 5 hours. With Oxygen Therapy: 5 hours. With Airway Management and Oxygen Therapy: 6 hours.');
assert.doesNotMatch(bls.description, /Old copy/);

const html = CatalogueSections.courseDetailsMarkup(bls, (value) => String(value));
assert.match(html, /What you learn/);
assert.match(html, /Who it(?:'|&#39;)s for/);
assert.match(html, /Duration/);
assert.match(html, /Prerequisites/);
assert.equal(CatalogueSections.courseDetailsMarkup({ name: 'Kit' }, (value) => String(value)), '');
assert.equal(CatalogueSections.courseImageMarkup({ category: 'First Aid Training', training_source: 'config', name: 'Basic Life Support' }, (value) => String(value)), '');

(async () => {
  const list = await getProductList(null);
  const training = list.filter((product) => product.training_source);
  assert.equal(training.length, 7);
  assert.ok(training.every((product) => product.learns && product.duration && product.group_booking));
  const online = list.filter((product) => product.tag === 'Canadian Red Cross');
  assert.equal(online.length, 16);
  const groups = new Set(online.map((product) => product.online_group));
  assert.deepEqual([...groups].sort(), ['community-safety', 'healthcare', 'industrial-safety', 'mental-health', 'remote-wilderness', 'workplace-safety']);
  assert.equal(online.find((product) => product.id === 'crc-online-whmis-2015').amount, 3795);
  assert.equal(publicCourses().find((product) => product.id === 'crc-online-medical-terminology').amount, 28000);

  const pages = captureProductPages(training.concat(online.slice(0, 1)));
  const blsPage = pages.get(training.find((product) => /basic life support/i.test(product.name)).id);
  assert.match(blsPage.main, /1-year certification in Basic Life Support/);
  assert.match(blsPage.main, /Download course info sheet \(PDF\)/);
  assert.doesNotMatch(blsPage.main, /data-image-placeholder=/);
  const onlinePage = pages.get('crc-online-dogs-cats');
  assert.match(onlinePage.main, /vital signs/);
  assert.match(onlinePage.main, /Online courses are non-refundable/);
  assert.doesNotMatch(onlinePage.main, /data-image-placeholder=/);

  const expansion = fs.readFileSync('expansion.js', 'utf8');
  assert.match(expansion, /id="online-enrollment"/);
  assert.match(expansion, /function onlineEnrollmentSection/);
  console.log('Course description checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
