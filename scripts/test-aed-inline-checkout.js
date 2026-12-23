const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { resolveOrderReady, checkoutLineWithReady } = require('../lib/soteria-ready-order');
const { checkoutLineDescription } = require('../lib/commerce');
const { formatOrderEmail } = require('../lib/order-notification');
const { formatCustomerConfirmation } = require('../lib/customer-confirmation');

const zoll = {
  id: 'sos-zoll-aed-3',
  name: 'ZOLL AED 3, semi-automatic or automatic',
  category: 'AED Devices',
  category_id: 'aed-devices',
  part_number: 'ZOLL AED 3',
  amount: 255500,
  currency: 'cad',
  price_verified: true,
  description: 'Professional AED'
};
const battery = {
  id: 'sos-zoll-aed-3-battery',
  name: 'ZOLL AED 3 Battery Pack (8000-000696)',
  category: 'AED Pads & Batteries',
  amount: 26400,
  price_verified: true
};

const ready = resolveOrderReady({ soteriaReady: { included: 'Bronze', upgrade: 'Silver', label: 'ignored' } }, [{ product: zoll, quantity: 1 }, { product: battery, quantity: 1 }]);
assert.equal(ready.included, 'Bronze');
assert.equal(ready.upgrade, 'Silver');
assert.equal(ready.label, 'Soteria Ready: Bronze (included) — Upgrade requested: Silver');
assert.equal(resolveOrderReady({ soteriaReady: { upgrade: 'Platinum' } }, [{ product: zoll }]).upgrade, '');
assert.equal(zoll.amount + battery.amount, 281900);

const line = checkoutLineWithReady(checkoutLineDescription(zoll), ready, zoll);
assert.match(line, /Soteria Ready: Bronze \(included\) — Upgrade requested: Silver/);
assert.equal(checkoutLineWithReady(checkoutLineDescription(battery), ready, battery), checkoutLineDescription(battery));

const session = {
  id: 'cs_inline_ready',
  livemode: true,
  currency: 'cad',
  amount_total: 281900,
  customer_details: { name: 'Ava Stone', email: 'ava@valid.ca' },
  metadata: {
    soteria_ready: ready.label,
    soteria_ready_upgrade: 'Silver'
  },
  line_items: {
    data: [
      { description: zoll.name, quantity: 1, price: { unit_amount: zoll.amount, product: { name: zoll.name, description: line, metadata: { part_number: zoll.part_number, aed_device: 'true' } } } },
      { description: battery.name, quantity: 1, price: { unit_amount: battery.amount, product: { name: battery.name, metadata: { part_number: '8000-000696' } } } }
    ]
  }
};
const owner = formatOrderEmail(session);
assert.match(owner, /Soteria Ready: Bronze \(included\) — Upgrade requested: Silver/);
assert.match(owner, /ZOLL AED 3/);
const customer = formatCustomerConfirmation(session);
assert.match(customer.text, /Soteria Ready: Bronze \(included\) — Upgrade requested: Silver/);

const commerce = fs.readFileSync('lib/commerce.js', 'utf8');
assert.match(commerce, /soteria_ready: ready \? ready\.label/);
assert.match(commerce, /checkoutLineWithReady/);
assert.doesNotMatch(commerce, /unit_amount: .*upgrade/i);

const storage = new Map();
let posted;
const listeners = [];
const products = [
  { ...zoll, enabled: true, mode: 'buy_now', checkout_verified: true, fulfillment_verified: true, shipping_verified: true, tax_behavior: 'non_taxable' },
  { ...battery, enabled: true, mode: 'buy_now', checkout_verified: true, fulfillment_verified: true, shipping_verified: true, tax_behavior: 'non_taxable', price_verified: true, currency: 'cad' }
];
const context = {
  document: {
    addEventListener(type, fn) { listeners.push({ type, fn }); },
    getElementById() { return null; },
    querySelector() { return null; }
  },
  localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
  products: () => products,
  AedCatalog: require('../aed-catalog'),
  AedInline: require('../aed-inline'),
  CatalogueSections: require('../catalogue-sections'),
  esc: value => String(value || ''),
  hero: () => '',
  money: cents => '$' + (Number(cents) / 100).toFixed(2),
  fetch: async (url, options) => { posted = JSON.parse(options.body); return { ok: true, url }; },
  jsonResponse: async () => ({ url: 'https://checkout.example/session' }),
  location: { href: '' },
  setMessage() {}
};
vm.createContext(context);
vm.runInContext(['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map(file => fs.readFileSync(file, 'utf8')).join('\n') + '\nthis.cart = QuoteCart;', context);
context.cart.add([
  { productId: zoll.id, quantity: 1, soteriaReady: { included: 'Bronze', upgrade: 'Gold' } },
  { productId: battery.id, quantity: 1 }
]);
const page = context.cart.renderPage();
assert.match(page, /Soteria Ready: Bronze \(included\) — Upgrade requested: Gold/);
assert.match(page, /data-unified-checkout/);
assert.match(page, /data-summary="subtotal" data-cents="281900"/);

(async () => {
  const checkout = listeners.find(entry => entry.type === 'click' && entry.fn.toString().includes('data-unified-checkout'));
  assert.ok(checkout);
  await checkout.fn({ target: { closest: selector => selector === '[data-unified-checkout]' ? { disabled: false } : null } });
  assert.deepEqual(posted.items.map(item => item.productId), [zoll.id, battery.id]);
  assert.equal(posted.soteriaReady.upgrade, 'Gold');
  assert.equal(posted.soteriaReady.label, 'Soteria Ready: Bronze (included) — Upgrade requested: Gold');
  assert.equal(posted.items.some(item => item.amount || item.price), false);
  console.log('Inline AED checkout and Soteria Ready order checks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
