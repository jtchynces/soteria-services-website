const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const listeners = {};
const context = {
  document: { addEventListener(name, callback) { listeners[name] = callback; } },
  hero: (title, description) => `<h1>${title}</h1><p>${description}</p>`,
  esc: value => String(value).replace(/[&<>"']/g, ''),
  products: () => [],
  content: () => ({ body: '' }),
  location: { search: '' },
  URLSearchParams,
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('first-aid-training-copy.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8') + '\nthis.routes = expansionRoutes; this.metadata = expansionSeo;', context);
for (const path of ['/medical-services', '/emergency-management', '/health-safety', '/corporate-training', '/medical-coverage-request', '/about', '/shop-equipment', '/courses']) {
  assert.equal(typeof context.routes[path], 'function');
  assert.ok(context.metadata[path][0]);
  assert.match(context.routes[path](), /<h1>/);
}
const about = context.routes['/about']();
assert.match(about, /Soteria Services is an authorized training partner and reseller of the Canadian Red Cross\./);
assert.match(about, /Founded in 2017, Soteria Services is a Canadian emergency preparedness/);
assert.match(about, /We help businesses, industries, communities, and organizations protect their people/);
assert.match(about, /Southwestern Ontario/);
assert.match(about, /Chatham-Kent/);
assert.match(about, /one-stop shop for emergency management, health and safety, and event medical and remote medical services/);
assert.doesNotMatch(about, /respirator|mask fit|fit testing/i);
assert.match(about, /id="about-cta"/);
assert.match(about, /Is Your Organization Ready for an Emergency\?/);
assert.match(about, /href="\/request-quote"/);
assert.match(about, /Speak With Our Team/);
assert.match(about, /href="tel:\+15483782140"/);
assert.match(about, />548-378-2140</);
assert.doesNotMatch(about, /Joshua|Josh|Chynces|Founder|josh@/i);
assert.doesNotMatch(context.metadata['/about'][1], /Joshua|Josh|Chynces|josh@/i);
assert.match(context.routes['/emergency-management'](), /authorization/);
assert.match(context.routes['/medical-coverage-request'](), /evacuation arrangements/);
assert.match(context.routes['/medical-coverage-request'](), /Required medical qualifications/);
assert.match(context.routes['/corporate-training'](), /Certification renewal deadlines/);
assert.equal(typeof listeners.submit, 'function');
console.log('Expansion page checks passed.');
