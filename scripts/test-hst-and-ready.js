const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Hst = require('../lib/hst');
const { summarizeSession } = require('../lib/checkout-summary');
const { notifyQuoteInquiry, escapeHtml } = require('../lib/quote-notification');

assert.equal(Hst.on(100), 13);
assert.equal(Hst.on(1), 0);
assert.equal(Hst.on(5), 1);
assert.equal(Hst.on(333), 43);
const mixed = Hst.summarize([
  { amountCents: 1000, quantity: 2, taxable: true },
  { amountCents: 500, quantity: 1, taxable: false }
], 1999, 0);
assert.equal(mixed.itemTax, Hst.on(2000));
assert.equal(mixed.shippingTax, Hst.on(1999));
assert.equal(mixed.taxCents, Hst.on(2000) + Hst.on(1999));
const untaxedShip = Hst.summarize([{ amountCents: 500, quantity: 1, taxable: false }], 1999, 0);
assert.equal(untaxedShip.taxCents, 0);
assert.equal(Hst.summarize([{ amountCents: 5, quantity: 1, taxable: true }, { amountCents: 5, quantity: 1, taxable: true }, { amountCents: 5, quantity: 1, taxable: true }], 0, 0).taxCents, 3);
assert.equal(Hst.on(15), 2);

const aedSession = summarizeSession({
  id: 'cs_test_order',
  customer_details: { name: 'Ava Stone', email: 'ava@valid.ca', phone: '555' },
  line_items: { data: [
    { description: 'ZOLL AED 3', price: { product: { name: 'ZOLL AED 3', metadata: { aed_device: 'true' } } } },
    { description: 'HST (13%)', price: { product: { name: 'HST (13%)', metadata: { aed_device: 'false' } } } }
  ] }
});
assert.equal(aedSession.containsAed, true);
assert.deepEqual(aedSession.aedModels, ['ZOLL AED 3']);
assert.equal(aedSession.name, 'Ava Stone');
assert.equal(aedSession.email, 'ava@valid.ca');
assert.equal(aedSession.phone, '555');
assert.equal(aedSession.reference, 'cs_test_order');
const plain = summarizeSession({ id: 'cs_test_pads', customer_details: { name: 'Pat' }, line_items: { data: [{ price: { product: { name: 'Pads', metadata: { aed_device: 'false' } } } }] } });
assert.equal(plain.containsAed, false);
assert.deepEqual(plain.aedModels, []);

const store = { value: '' };
const context = {
  sessionStorage: { getItem: () => store.value, setItem: (key, value) => { store.value = value; } },
  document: { addEventListener() {} },
  hero: (title) => '<h1>' + title + '</h1>',
  esc: (value) => String(value || '').replace(/[&<>"']/g, ''),
  products: () => [],
  content: () => ({ body: '' })
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8') + '\nthis.routes = expansionRoutes;', context);
store.value = JSON.stringify({ fromAedOrder: true, name: 'Ava Stone', email: 'ava@valid.ca', phone: '555', reference: 'cs_test_order', aedModels: 'ZOLL AED 3' });
const prefilled = context.routes['/soteria-ready']();
assert.match(prefilled, /Request a quote/);
assert.match(prefilled, />Silver</);
assert.match(prefilled, />Gold</);
assert.match(prefilled, />Complete</);
assert.doesNotMatch(prefilled, /<option>Bronze<\/option>/);
assert.match(prefilled, /<th scope="col">Bronze<\/th>/);
assert.doesNotMatch(prefilled, /\$\d/);
assert.match(prefilled, /value="ZOLL AED 3"/);
assert.match(prefilled, /value="cs_test_order"/);
store.value = '';
const open = context.routes['/soteria-ready']();
const bronzeLine = 'Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.';
const bronzePattern = new RegExp(bronzeLine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
assert.match(open, />Bronze</);
assert.match(open, /Request a quote/);
assert.match(open, /Includes Soteria Ready Bronze/);
assert.match(open, /Included with every AED purchase/);
assert.match(open, bronzePattern);
assert.match(open, /Monthly inspections and reports/);
assert.doesNotMatch(open, /Monthly visits and reports/);
assert.match(open, /<caption>Soteria Ready package comparison<\/caption>/);
assert.match(open, /Free with AED purchase/);
assert.match(open, /Yearly AED and first aid kit inspection/);
const table = open.slice(open.indexOf('<table>'), open.indexOf('</table>'));
assert.equal((table.match(/✓/g) || []).length, 4 + 3 + 3 + 2 + 2 + 2 + 2 + 1);
assert.doesNotMatch(table.split('Price')[0], />Yes</);
assert.match(table, /fire extinguishers, eyewash, naloxone and more/);
const yearly = table.slice(table.indexOf('Yearly AED'), table.indexOf('Inspection report'));
assert.equal((yearly.match(/✓/g) || []).length, 3);
assert.match(yearly, /Not included/);
assert.doesNotMatch(fs.readFileSync('app.js', 'utf8').match(/function productDetail\(\)\{[\s\S]*?function /)[0], /Purchase your AED from us/);
assert.doesNotMatch(open, /\$\d/);
assert.match(prefilled, bronzePattern);
assert.match(fs.readFileSync('app.js', 'utf8'), /Interested in more\? This is Soteria Ready/);
assert.match(fs.readFileSync('app.js', 'utf8'), /Includes Soteria Ready Bronze/);
for (const file of ['app.js', 'expansion.js', 'quote-cart.js']) {
  const source = fs.readFileSync(file, 'utf8');
  assert.match(source, bronzePattern);
  assert.doesNotMatch(source, /inspection dates/);
}
assert.doesNotMatch(fs.readFileSync('quote-cart.js', 'utf8'), /Pulse/);

assert.equal(escapeHtml('<b>&"\''), '&lt;b&gt;&amp;&quot;&#39;');
(async () => {
  const sent = [];
  const mail = async (message) => { sent.push(message); return { skipped: false }; };
  const first = await notifyQuoteInquiry({ name: 'Ava <Stone>', email: 'ava@valid.ca', organization: 'North\nWind', phone: '555', serviceInterest: 'Soteria Ready', tier: 'Silver', aedModel: 'ZOLL AED 3', orderReference: 'cs_test_order', deliveryLocation: 'Chatham', message: 'Hello' }, { sendMail: mail, now: 1000 });
  assert.equal(first.emailNotification, 'sent');
  assert.equal(sent[0].replyTo, 'ava@valid.ca');
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
  assert.match(sent[0].html, /&lt;Stone&gt;/);
  assert.doesNotMatch(sent[0].html, /<Stone>/);
  const missing = await notifyQuoteInquiry({ name: 'Ava', email: 'ava@valid.ca', serviceInterest: 'Soteria Ready' }, { sendMail: async () => ({ skipped: true, reason: 'provider' }), now: 2000, skipMemory: true });
  assert.equal(missing.emailNotification, 'skipped');
  assert.equal(missing.reason, 'not configured');
  const again = await notifyQuoteInquiry({ name: 'Ava', email: 'ava@valid.ca', serviceInterest: 'Soteria Ready' }, { sendMail: mail, now: 1000 + 1000 });
  assert.equal(again.emailNotification, 'skipped');
  assert.equal(again.reason, 'duplicate');
  const failed = await notifyQuoteInquiry({ name: 'Bea', email: 'bea@valid.ca', serviceInterest: 'Other' }, { sendMail: async () => { throw new Error('mailbox down'); }, now: 5000 });
  assert.equal(failed.emailNotification, 'failed');
  console.log('HST, Soteria Ready prompt, and quote email checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
