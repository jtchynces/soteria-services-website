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

const expected = {
  'soteria-training-basic-first-aid': [/CPR Level C/, /1-day/, /Canadian Red Cross certification/],
  'soteria-training-intermediate-first-aid': [/CPR Level C/, /2-day/, /Canadian Red Cross certification/],
  'soteria-training-blended-first-aid': [/CPR Level C/, /online learning followed by 1 day in class/, /Canadian Red Cross certification/],
  'soteria-training-basic-life-support': [/4 hours/, /no prerequisites/, /1-year certification/, /2 hours/],
  'soteria-training-oxygen-and-airways': [/1–2 hours|1-2 hours/, /no prerequisites/, /3-year Oxygen Therapy certification/],
  'soteria-training-first-responder': [/40 hours/, /no prerequisites/, /3-year certification/, /20 hours/],
  'soteria-training-emr': [/80–120 hours|80-120 hours/, /Standard First Aid with CPR Level C/, /3-year certification/, /40 hours/]
};

const roster = courses();
assert.equal(roster.length, 7);
for (const course of roster) {
  assert.doesNotMatch(course.description, /^A |^An /);
  assert.doesNotMatch(course.description, /CPR A|6\.5 hours|13 hours|7 hours|14 hours|7\.5 hours|8 hours/);
  assert.equal(course.learns, undefined);
  assert.equal(course.duration, undefined);
  const sentences = course.description.split(/(?<=\.)\s+/).filter(Boolean);
  assert.ok(sentences.length >= 2 && sentences.length <= 4, course.id + ' should be 2-4 sentences');
  for (const pattern of expected[course.id]) assert.match(course.description, pattern, course.id);
}
assert.equal(roster.find((course) => course.id === 'soteria-training-basic-first-aid').amount_cents, 9000);
assert.equal(roster.find((course) => course.id === 'soteria-training-intermediate-first-aid').amount_cents, 13000);
assert.equal(roster.find((course) => course.id === 'soteria-training-first-responder').amount_cents, 57500);
assert.equal(roster.find((course) => course.id === 'soteria-training-emr').amount_cents, 100000);

const overlaid = overlayTraining([{ id: 'db-bls', category: 'First Aid Training', name: 'BLS', description: 'Old copy from admin', amount: 1, enabled: true, learns: 'Old list' }]);
const bls = overlaid.find((product) => product.id === 'db-bls');
assert.equal(bls.description, roster.find((course) => course.id === 'soteria-training-basic-life-support').description);
assert.equal(bls.learns, undefined);
assert.doesNotMatch(bls.description, /Old copy/);
assert.equal(CatalogueSections.courseDetailsMarkup(bls, (value) => String(value)), '');
assert.equal(CatalogueSections.courseImageMarkup({ category: 'First Aid Training', training_source: 'config', name: 'Basic Life Support' }, (value) => String(value)), '');

(async () => {
  const list = await getProductList(null);
  const training = list.filter((product) => product.training_source);
  assert.equal(training.length, 7);
  assert.ok(training.every((product) => product.description && !product.learns && !product.duration));
  const online = list.filter((product) => product.tag === 'Canadian Red Cross');
  assert.equal(online.length, 16);
  const groups = new Set(online.map((product) => product.online_group));
  assert.deepEqual([...groups].sort(), ['community-safety', 'healthcare', 'industrial-safety', 'mental-health', 'remote-wilderness', 'workplace-safety']);
  assert.equal(online.find((product) => product.id === 'crc-online-whmis-2015').amount, 3795);
  assert.equal(online.find((product) => product.id === 'crc-online-whmis-2015').name, 'WHMIS 2022');
  assert.doesNotMatch(JSON.stringify(online.map((product) => product.name)), /WHMIS 2015/);
  assert.equal(publicCourses().find((product) => product.id === 'crc-online-medical-terminology').amount, 28000);
  assert.match(online.find((product) => product.id === 'crc-online-dogs-cats').description, /about an hour/);
  assert.match(online.find((product) => product.id === 'crc-online-opioid').description, /1-hour/);
  assert.match(online.find((product) => product.id === 'crc-online-tdg-energy').description, /5–9 hour|5-9 hour/);
  assert.doesNotMatch(JSON.stringify(training), /CPR A/);

  const pages = captureProductPages(training.concat(online.slice(0, 1), online.filter((product) => product.id === 'crc-online-whmis-2015')));
  const blsPage = pages.get(training.find((product) => /basic life support/i.test(product.name)).id);
  assert.match(blsPage.main, /1-year certification/);
  assert.match(blsPage.main, /Download course info sheet \(PDF\)/);
  assert.doesNotMatch(blsPage.main, /course-facts|What you learn|data-image-placeholder=/);
  const onlinePage = pages.get('crc-online-dogs-cats');
  assert.match(onlinePage.main, /vital signs/);
  assert.match(onlinePage.main, /Online courses are non-refundable/);
  assert.doesNotMatch(onlinePage.main, /data-image-placeholder=/);
  const whmisPage = pages.get('crc-online-whmis-2015');
  assert.match(whmisPage.main, /WHMIS 2022/);
  assert.doesNotMatch(whmisPage.main, /WHMIS 2015/);
  assert.equal(whmisPage.route, '/products/crc-online-whmis-2015');

  const expansion = fs.readFileSync('expansion.js', 'utf8');
  assert.match(expansion, /id="online-enrollment"/);
  assert.match(expansion, /function onlineEnrollmentSection/);
  assert.doesNotMatch(expansion, /courseFacts\(/);
  console.log('Course description checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
