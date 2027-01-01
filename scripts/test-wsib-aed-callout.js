const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {
  document: { addEventListener() {}, querySelector() { return null; }, getElementById() { return null; } },
  location: { search: '' },
  URLSearchParams,
  esc: (value) => String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])),
  hero: (title, summary) => '<h1>' + title + '</h1><p>' + summary + '</p>',
  products: () => [
    { name: 'ZOLL AED 3', category: 'AED Devices', description: 'Defibrillator', enabled: true },
    { name: 'Nitrile Gloves', category: 'Gloves', description: 'Exam gloves', enabled: true }
  ],
  productCard: (product) => '<article>' + product.name + '</article>'
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8'), context);

const callout = context.wsibConstructionAedCallout({ shopAeds: true });
assert.match(callout, /id="wsib-aed-reimbursement"/);
assert.match(callout, /WSIB Construction AED Reimbursement/);
assert.match(callout, /\$2,500 per AED/);
assert.match(callout, /one AED for each qualifying construction project site/);
assert.match(callout, /WSIB account credit/);
assert.match(callout, /active WSIB account/);
assert.match(callout, /3 months or longer/);
assert.match(callout, /20 or more workers/);
assert.match(callout, /including subcontractors/);
assert.match(callout, /trained first aider on site/);
assert.match(callout, /O\. Reg\. 213\/91 s\. 27\.1/);
assert.match(callout, /July 1, 2025 through June 30, 2027/);
assert.match(callout, /purchased by June 30, 2027/);
assert.match(callout, /July 31, 2027/);
assert.match(callout, /Business Safety Portal/);
assert.match(callout, /proof of purchase and the Notice of Project/);
assert.match(callout, /invoice ready for WSIB submission/);
assert.match(callout, /First Aid\/CPR training/);
assert.match(callout, /Soteria Ready pad and battery compliance/);
assert.match(callout, /WSIB covers the AED purchase only, not training or maintenance/);
assert.match(callout, /href="\/shop\?category=aeds" data-link>Shop AEDs<\/a>/);
assert.match(callout, /Request a contractor quote/);
assert.match(callout, /mailto:josh@soteriaservices\.net/);
assert.match(callout, /548-378-2140/);
assert.match(callout, /href="https:\/\/www\.wsib\.ca\/en\/AED" target="_blank" rel="noopener noreferrer"/);
assert.doesNotMatch(callout, /Soteria Pulse|sostor|SOS Emergency|SOSTOR|Joshua|Chynces/i);

assert.equal(context.shopShowsWsibAedCallout('', null), true);
assert.equal(context.shopShowsWsibAedCallout('', context.shopGroup('?group=aeds')), true);
assert.equal(context.shopShowsWsibAedCallout('AED Devices', null), true);
assert.equal(context.shopShowsWsibAedCallout('AED Sales', null), true);
assert.equal(context.shopShowsWsibAedCallout('', context.shopGroup('?group=prestan')), false);
assert.equal(context.shopShowsWsibAedCallout('', context.shopGroup('?group=supplies')), false);
assert.equal(context.shopShowsWsibAedCallout('', context.shopGroup('?group=aed-accessories')), false);
assert.equal(context.shopShowsWsibAedCallout('AED Accessories', null), false);
assert.equal(context.shopShowsWsibAedCallout('Gloves', null), false);

context.location.search = '';
const shop = context.shopEquipment();
assert.match(shop, /id="wsib-aed-reimbursement"/);
assert.doesNotMatch(shop, /class="wsib-aed-wrap" hidden/);

context.location.search = '?group=aeds';
const aeds = context.shopEquipment();
assert.match(aeds, /id="wsib-aed-reimbursement"/);
assert.doesNotMatch(aeds, /class="wsib-aed-wrap" hidden/);
assert.doesNotMatch(aeds, /href="\/shop\?group=aeds" data-link>Shop AEDs<\/a>/);

context.location.search = '?group=prestan';
assert.match(context.shopEquipment(), /class="wsib-aed-wrap" hidden/);

const app = fs.readFileSync('app.js', 'utf8');
assert.match(app, /wsibConstructionAedCallout\(\{shopAeds:true\}\)/);
assert.doesNotMatch(callout + shop, /Soteria Pulse|sostor|SOS Emergency|SOSTOR/i);

console.log('WSIB AED callout checks passed.');
