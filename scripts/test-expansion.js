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
vm.runInContext(fs.readFileSync('local-seo-pages.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8') + '\nthis.routes = expansionRoutes; this.metadata = expansionSeo;', context);
for (const path of ['/medical-services', '/emergency-management', '/health-safety', '/corporate-training', '/medical-coverage-request', '/about', '/shop-equipment', '/courses']) {
  assert.equal(typeof context.routes[path], 'function');
  assert.ok(context.metadata[path][0]);
  assert.match(context.routes[path](), /<h1>/);
}
const about = context.routes['/about']();
assert.match(about, /Soteria Services is an authorized training partner and reseller of the Canadian Red Cross\./);
assert.match(about, /Founded in 2017 and currently based in Wallaceburg, Ontario\. Soteria Services is a Canadian emergency preparedness/);
assert.doesNotMatch(about, /founded in 2017 in Wallaceburg/i);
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
const emergency = context.routes['/emergency-management']();
const medical = context.routes['/medical-services']();
const health = context.routes['/health-safety']();
assert.match(emergency, /authorization/);
assert.match(emergency, /Planning and assessment/);
assert.match(emergency, /HIRA \(Hazard Identification and Risk Assessment\)/);
assert.match(emergency, /emergency response plans/);
assert.match(emergency, /Exercises and improvement/);
assert.match(emergency, /Emergency operations/);
assert.match(emergency, /IMS and EM training/);
assert.match(emergency, /standard operating procedures and standard operating guidelines for Emergency Operations Centres/);
assert.match(emergency, /business continuity plans/);
assert.match(emergency, /Organizations that want staff prepared for emergencies and how to manage them\./);
assert.match(emergency, /Professional training by certified instructors with real experience\./);
assert.match(emergency, /Official IMS and EM course delivery is subject to the required authorization and permissions\./);
assert.doesNotMatch(emergency, /\bEMO\b/);
assert.match(medical, /Event coverage/);
assert.match(medical, /Remote medical coverage/);
assert.match(medical, /remote workplaces and camps/);
assert.match(medical, /remote mines/);
assert.doesNotMatch(medical, /What to include|Service arrangements|industrial operations/);
assert.match(health, /Workplace Safety/);
assert.doesNotMatch(health, /Occupational Health|\bOHS\b/);
assert.match(health, /Workplace training/);
assert.match(context.routes['/courses'](), /First aid, CPR, and Professional Responder training for individuals and organizations/);
assert.doesNotMatch(context.routes['/courses']().split('Available Training')[0], /prehospital|healthcare|\bOHS\b|Occupational Health/i);
assert.match(health, /WHMIS/);
assert.match(health, /Training needs/);
assert.match(health, /Equipment and readiness/);
for (const html of [emergency, medical, health]) {
  assert.match(html, /Who it(?:'|&#39;)s for/);
  assert.match(html, /What you get/);
  assert.match(html, /How it works/);
  assert.match(html, /Related services/);
  assert.match(html, /id="service-cta"/);
  assert.match(html, /href="\/request-quote"/);
  assert.match(html, /548-378-2140/);
  assert.match(html, /josh@soteriaservices.net/);
  assert.match(html, /id="service-notes"/);
  assert.match(html, /href="\/soteria-ready"/);
  assert.match(html, /href="\/courses"/);
  assert.doesNotMatch(html, /\b(ask about|discuss|explore|inquire)\b/i);
  assert.doesNotMatch(html, /mask fit|fit testing|respirator|Soteria Pulse|Joshua|Chynces|sostor|SOS Technologies/i);
}
assert.match(emergency, /href="\/medical-services"/);
assert.match(emergency, /href="\/health-safety"/);
assert.match(medical, /href="\/emergency-management"/);
assert.match(medical, /href="\/health-safety"/);
assert.match(health, /href="\/emergency-management"/);
assert.match(health, /href="\/medical-services"/);
assert.match(medical, /does not confirm coverage/);
assert.match(health, /Awareness courses are distinct from regulated certifications/);
assert.match(context.metadata['/emergency-management'][0], /Wallaceburg|Southwestern Ontario/);
assert.match(context.metadata['/medical-services'][0], /Chatham-Kent|Southwestern Ontario/);
assert.match(context.metadata['/health-safety'][0], /Wallaceburg|Chatham-Kent/);
context.content = () => ({ body: 'ADMIN OVERRIDE SHOULD NOT APPEAR' });
assert.doesNotMatch(context.routes['/medical-services'](), /ADMIN OVERRIDE SHOULD NOT APPEAR/);
assert.match(context.routes['/medical-coverage-request'](), /evacuation arrangements/);
assert.match(context.routes['/medical-coverage-request'](), /Required medical qualifications/);
assert.match(context.routes['/corporate-training'](), /Certification renewal deadlines/);
assert.equal(typeof listeners.submit, 'function');
console.log('Expansion page checks passed.');
