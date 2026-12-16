const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const CourseSheets = require('../course-sheets');
const { courses, blankCourse } = require('../lib/soteria-training');
const { getProductList, getContentList, heldFromPublicSite } = require('../lib/content');
const { captureProductPages } = require('../lib/prerender');

const SHEET = '/assets/course-sheets/';
const LINK = /<p class="course-sheet"><a href="([^"]+)" target="_blank" rel="noopener noreferrer">Download course info sheet \(PDF\)<\/a><\/p>/;

function courseRecord(course) {
  return { ...course, category: 'First Aid Training', training_source: 'config' };
}

const expected = {
  'soteria-training-basic-first-aid': 'first-aid-cpr-program.pdf',
  'soteria-training-intermediate-first-aid': 'first-aid-cpr-program.pdf',
  'soteria-training-blended-first-aid': 'first-aid-cpr-program.pdf',
  'soteria-training-basic-life-support': 'basic-life-support.pdf',
  'soteria-training-oxygen-and-airways': 'oxygen-therapy.pdf',
  'soteria-training-first-responder': 'first-responder.pdf',
  'soteria-training-emr': 'emergency-medical-responder.pdf'
};

for (const [file, pages] of [
  ['oxygen-therapy.pdf', 1],
  ['first-responder.pdf', 1],
  ['emergency-medical-responder.pdf', 1],
  ['basic-life-support.pdf', 1],
  ['first-aid-cpr-program.pdf', 2]
]) {
  const bytes = fs.readFileSync('assets/course-sheets/' + file);
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', file);
  const matches = bytes.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || [];
  assert.ok(matches.length >= pages, file + ' should keep its info sheet pages');
}

const roster = courses();
assert.equal(roster.some((course) => course.name === 'Oxygen Therapy'), false);
assert.equal(roster.some((course) => /^cpr\b/i.test(course.name)), false);
for (const course of roster) {
  const file = expected[course.id];
  assert.ok(file, course.id);
  const record = courseRecord(course);
  assert.equal(CourseSheets.sheetFor(record), SHEET + file, course.name);
  const html = CourseSheets.linkHtml(record, (value) => String(value));
  assert.match(html, LINK);
  assert.equal(html.match(LINK)[1], SHEET + file);
}

assert.equal(CourseSheets.sheetFor({ name: 'Oxygen Therapy', category: 'First Aid Training', id: 'oxygen-therapy' }), SHEET + 'oxygen-therapy.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'First Responder Training Course', category: 'First Aid Training', id: 'first-responder-training' }), SHEET + 'first-responder.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'EMR (Emergency Medical Responder)', category: 'First Aid Training', id: 'soteria-training-emr' }), SHEET + 'emergency-medical-responder.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'Standard First Aid & CPR', category: 'First Aid Training', id: 'standard-first-aid' }), SHEET + 'first-aid-cpr-program.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'Emergency First Aid', category: 'First Aid Training', id: 'emergency-first-aid' }), SHEET + 'first-aid-cpr-program.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'Basic/Emergency First Aid', category: 'First Aid Training', id: 'basic-emergency-first-aid' }), SHEET + 'first-aid-cpr-program.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'Intermediate/Standard First Aid & CPR', category: 'First Aid Training', id: 'intermediate-standard-first-aid-cpr' }), SHEET + 'first-aid-cpr-program.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'CPR/AED', category: 'First Aid Training', id: 'cpr-aed' }), SHEET + 'first-aid-cpr-program.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'Emergency Medical Responder', category: 'First Aid Training', id: 'sos-web-emr' }), SHEET + 'emergency-medical-responder.pdf');
assert.notEqual(CourseSheets.sheetFor({ name: 'EMR (Emergency Medical Responder)', category: 'First Aid Training', id: 'soteria-training-emr' }), SHEET + 'first-responder.pdf');
assert.equal(CourseSheets.sheetFor({ name: 'CPR Face Shield', category: 'CPR', id: 'cpr-face-shield' }), '');
assert.equal(CourseSheets.sheetFor({ name: 'ZOLL AED Plus', category: 'AED Devices', id: 'sos-zoll-aed-plus' }), '');
assert.equal(CourseSheets.sheetFor({ name: 'First Aid for Dogs & Cats', category: 'Online Courses', id: 'crc-online-dogs-cats' }), '');
assert.match(CourseSheets.programLinkHtml((value) => String(value)), new RegExp(SHEET.replace(/\//g, '\\/') + 'first-aid-cpr-program\\.pdf" target="_blank"'));

const pages = captureProductPages(roster.map((course) => blankCourse(course)));
for (const course of roster) {
  const page = pages.get(course.id);
  assert.ok(page, course.id);
  assert.match(page.main, new RegExp('href="' + SHEET + expected[course.id] + '" target="_blank" rel="noopener noreferrer"'));
  assert.match(page.main, /Download course info sheet \(PDF\)/);
}
const shield = captureProductPages([{ id: 'cpr-face-shield', category: 'CPR', name: 'CPR Face Shield', description: 'A CPR supply.', amount: 100, enabled: true }]);
assert.doesNotMatch(shield.get('cpr-face-shield').main, /course-sheets/);

assert.equal(heldFromPublicSite({ id: 'mask-fit-testing-session', category: 'Mask Fit Testing', name: 'Mask Fit Testing Appointment', description: 'Qualitative respirator fit testing appointment.' }), true);
assert.equal(heldFromPublicSite({ id: 'basic-life-support', category: 'First Aid Training', name: 'Basic Life Support', description: 'A basic life support course.' }), false);

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
delete process.env.SOS_PRICED_CATALOGUE;
process.env.NODE_ENV = 'test';

const stored = {
  from(table) {
    const rows = table === 'products'
      ? [{ id: 'mask-fit-testing-session', category: 'Mask Fit Testing', name: 'Mask Fit Testing Appointment', description: 'Qualitative respirator fit testing appointment.', amount: 4500, currency: 'cad', tax_behavior: 'confirm_manually', inventory_status: 'available', mode: 'buy_now', enabled: true }]
      : [
        { slug: 'home', title: 'Home', summary: 'Home', body: 'Plans, and mass respirator fit testing for teams.', enabled: true, sort_order: 10 },
        { slug: 'mask-fit-testing', title: 'Mask Fit Testing', summary: 'Qualitative respirator fit testing', body: 'Mask fit testing appointments.', enabled: true, sort_order: 60 }
      ];
    return { select: () => ({ order: async () => ({ data: rows, error: null }) }) };
  }
};

(async () => {
  const publicProducts = await getProductList(stored, false);
  assert.equal(publicProducts.some((product) => heldFromPublicSite(product)), false);
  const adminProducts = await getProductList(stored, true);
  assert.equal(adminProducts.some((product) => product.id === 'mask-fit-testing-session'), true);

  const publicContent = await getContentList(stored, false);
  assert.equal(publicContent.some((section) => section.slug === 'mask-fit-testing'), false);
  const home = publicContent.find((section) => section.slug === 'home');
  assert.ok(home);
  assert.doesNotMatch(home.body, /fit testing/i);
  const adminContent = await getContentList(stored, true);
  assert.equal(adminContent.some((section) => section.slug === 'mask-fit-testing'), true);

  const app = fs.readFileSync('app.js', 'utf8');
  const options = app.match(/const serviceOptions=(\[[^\]]+\])/);
  assert.ok(options);
  assert.deepEqual(JSON.parse(options[1].replace(/'/g, '"')), [
    'First Aid Training',
    'AED Sales',
    'First Aid Kits',
    'Event Medical',
    'Readiness Assessment',
    'Managed Services',
    'Soteria Ready',
    'Other'
  ]);
  const interestStart = app.indexOf('function serviceInterestFor');
  const interestFn = app.slice(interestStart, app.indexOf('function quoteUrl'));
  const context = {};
  vm.createContext(context);
  vm.runInContext(interestFn + '\nthis.serviceInterestFor = serviceInterestFor;', context);
  assert.equal(context.serviceInterestFor('Mask Fit Testing'), 'Other');
  assert.equal(context.serviceInterestFor('First Aid Training'), 'First Aid Training');
  assert.match(app, /if\(route\(\)==='\/mask-fit-testing'\)history\.replaceState\(null,'','\/health-safety'/);

  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const redirect = vercel.redirects.find((item) => item.source === '/mask-fit-testing');
  assert.equal(redirect.destination, '/health-safety');
  assert.equal(redirect.statusCode, 301);
  assert.equal(fs.existsSync('dist/mask-fit-testing/index.html'), false);

  console.log('Course info sheet and mask fit removal checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
