const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Readable } = require('node:stream');

for (const key of ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY', 'CANADA_POST_API_USERNAME', 'CANADA_POST_API_PASSWORD', 'CANADA_POST_CUSTOMER_NUMBER', 'CANADA_POST_ORIGIN_POSTAL_CODE', 'CANADA_POST_ENV', 'CANADA_POST_CONTRACT_ID']) {
  delete process.env[key];
}
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.VERCEL_ENV = 'preview';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local';

const created = [];
const stripePath = require.resolve('stripe');
require.cache[stripePath] = {
  id: stripePath,
  filename: stripePath,
  loaded: true,
  exports: function Stripe() {
    this.checkout = {
      sessions: {
        create: async (payload) => {
          created.push(payload);
          return { id: 'cs_test_glove_' + created.length, url: 'https://checkout.stripe.test/pay' };
        }
      }
    };
  }
};

const Hst = require('../lib/hst');
const { quoteShipping } = require('../lib/shipping');
const { rateShipment, flatResult, shippingCharge, clearRateCache } = require('../lib/canada-post');
const { gloveOnlyOrder, TEST_PRODUCT_ID, zeroCharge } = require('../glove-shipping-test-override');
const { getProductList } = require('../lib/content');
const { shippingRates, createCheckoutSession } = require('../lib/commerce');

const glove = { id: TEST_PRODUCT_ID, catalogue: 'sos', shippable: true, quantity: 1, amount: 50, name: 'Pair Cotton Knit Gloves w/Dots' };
const other = { id: 'sos-web-other', catalogue: 'sos', shippable: true, quantity: 1, amount: 1000, shipping: {} };
const course = { id: 'crc-online-example', catalogue: 'course', shippable: false, quantity: 1, amount: 3000 };
const measured = { id: 'sos-web-box', catalogue: 'sos', shippable: true, quantity: 1, shipping: { weight_kg: 0.5, length_cm: 30, width_cm: 20, height_cm: 10 } };
const measuredGlove = { ...glove, shipping: { weight_kg: 0.2, length_cm: 20, width_cm: 10, height_cm: 2 } };

function totals(amountCents, quantity, shippingCents) {
  const hst = Hst.summarize([{ amountCents, quantity, taxable: true }], shippingCents, 0);
  return { hst, total: amountCents * quantity + shippingCents + hst.taxCents };
}

assert.equal(gloveOnlyOrder([glove]), true);
assert.equal(gloveOnlyOrder([{ productId: TEST_PRODUCT_ID, quantity: 2 }]), true);
assert.equal(gloveOnlyOrder([glove, other]), false);
assert.equal(gloveOnlyOrder([glove, course]), false);
assert.equal(gloveOnlyOrder([other]), false);
assert.equal(gloveOnlyOrder([]), false);

const quoted = quoteShipping([glove], { country: 'CA' });
assert.equal(quoted.amountCents, 0);
assert.equal(quoted.testOverride, true);
assert.equal(quoteShipping([{ ...glove, quantity: 3 }], { country: 'CA' }).amountCents, 0);
assert.equal(quoteShipping([glove], { country: 'US' }).status, 'unavailable');
assert.equal(quoteShipping([other], { country: 'CA' }).amountCents, 1999);
assert.equal(quoteShipping([glove, other], { country: 'CA' }).amountCents, 1999);
assert.equal(quoteShipping([glove, course], { country: 'CA' }).amountCents, 1999);
assert.equal(quoteShipping([measured], { country: 'CA' }).amountCents, 1999);

const flatGlove = flatResult([measuredGlove], 'missing_measurements');
assert.equal(flatGlove.amountCents, 0);
assert.equal(flatGlove.testOverride, true);
assert.equal(flatGlove.services[0].priceCents, 0);
assert.equal(flatGlove.placeholder, false);
assert.equal(flatGlove.message, '');

function renderCart(products, items) {
  const storage = new Map();
  storage.set('soteria-unified-cart-migrated-v1', '1');
  storage.set('soteria-quote-cart-v1', JSON.stringify({ items, services: [], requestId: '' }));
  const context = {
    document: { addEventListener() {}, getElementById() { return { textContent: '' }; } },
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    products: () => products,
    AedCatalog: require('../aed-catalog'),
    hero: () => '',
    esc: (value) => String(value || ''),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    GloveShippingTestOverride: require('../glove-shipping-test-override')
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('quote-cart.js', 'utf8') + '\nthis.cart = QuoteCart;', context);
  return context.cart.renderPage();
}

async function post(handler, body) {
  const req = Readable.from([JSON.stringify(body)]);
  req.method = 'POST';
  req.headers = { host: 'localhost:3000' };
  let status;
  let payload;
  await handler(req, { writeHead(code) { status = code; }, end(data) { payload = JSON.parse(data); } });
  return { status, payload };
}

(async () => {
  clearRateCache();
  let calls = 0;
  const gloveRate = await rateShipment([measuredGlove], 'N7M5J5', { fetchImpl() { calls += 1; throw new Error('Canada Post must not rate a glove-only order'); } });
  assert.equal(calls, 0);
  assert.equal(gloveRate.amountCents, 0);
  assert.equal(gloveRate.testOverride, true);
  assert.equal(gloveRate.services[0].priceCents, 0);
  assert.equal(zeroCharge().amountCents, 0);

  const one = totals(50, 1, gloveRate.amountCents);
  assert.equal(one.hst.itemTax, 7);
  assert.equal(one.hst.shippingTax, 0);
  assert.equal(one.total, 57);

  const alone = await rateShipment([other], 'N7M 5J5', { fetchImpl() { calls += 1; throw new Error('should not be called'); } });
  assert.equal(calls, 0);
  assert.equal(alone.amountCents, 1999);
  assert.equal(alone.testOverride, false);
  const mixed = await rateShipment([glove, other], 'N7M5J5', { fetchImpl() { calls += 1; throw new Error('should not be called'); } });
  assert.equal(mixed.amountCents, 1999);
  assert.notEqual(mixed.testOverride, true);
  const withCourse = await rateShipment([glove, course], '', { fetchImpl() { calls += 1; throw new Error('should not be called'); } });
  assert.equal(withCourse.amountCents, 1999);
  const charged = await shippingCharge('ship', [glove], 'N7M5J5', { fetchImpl() { throw new Error('should not be called'); } });
  assert.equal(charged.amountCents, 0);

  process.env.CANADA_POST_API_USERNAME = 'user';
  process.env.CANADA_POST_API_PASSWORD = 'secret';
  process.env.CANADA_POST_CUSTOMER_NUMBER = '0001234567';
  process.env.CANADA_POST_ORIGIN_POSTAL_CODE = 'N7L3Y5';
  process.env.CANADA_POST_ENV = 'development';
  clearRateCache();
  const sample = '<price-quote><service-code>DOM.EP</service-code><service-name>Expedited Parcel</service-name><base>16.00</base></price-quote>';
  const liveGlove = await rateShipment([measuredGlove], 'N7M5J5', { fetchImpl() { calls += 1; return { ok: true, text: async () => sample }; } });
  assert.equal(calls, 0);
  assert.equal(liveGlove.amountCents, 0);
  const liveOther = await rateShipment([measured], 'N7M5J5', { fetchImpl() { calls += 1; return { ok: true, text: async () => sample }; } });
  assert.equal(calls, 1);
  assert.equal(liveOther.amountCents, 1600);
  assert.notEqual(liveOther.amountCents, 0);
  const liveMixed = await rateShipment([measuredGlove, measured], 'N7M5J5', { fetchImpl() { calls += 1; return { ok: true, text: async () => sample }; } });
  assert.equal(calls, 2);
  assert.equal(liveMixed.amountCents, 1600);
  for (const key of ['CANADA_POST_API_USERNAME', 'CANADA_POST_API_PASSWORD', 'CANADA_POST_CUSTOMER_NUMBER', 'CANADA_POST_ORIGIN_POSTAL_CODE', 'CANADA_POST_ENV']) delete process.env[key];
  clearRateCache();

  const list = await getProductList(null);
  const realGlove = list.find((product) => product.id === TEST_PRODUCT_ID);
  assert.ok(realGlove, 'sos-web-ctglove is in the priced catalogue');
  assert.equal(realGlove.amount, 50);
  assert.equal(realGlove.name, 'Pair Cotton Knit Gloves w/Dots');
  assert.equal(realGlove.mode, 'buy_now');
  assert.equal(realGlove.checkout_verified, true);
  assert.equal(realGlove.shippable, true);
  const realOther = list.find((product) => product.id !== TEST_PRODUCT_ID && product.mode === 'buy_now' && product.shippable !== false && product.checkout_verified === true && product.catalogue);
  assert.ok(realOther);

  const glovePage = renderCart([realGlove], [{ productId: realGlove.id, quantity: 1 }]);
  assert.match(glovePage, /Verified subtotal: <strong>\$0\.50<\/strong>/);
  assert.match(glovePage, /HST \(13%\): <strong>\$0\.07<\/strong>/);
  assert.match(glovePage, /data-test-shipping="0"/);
  assert.match(glovePage, /Shipping: <strong>\$0\.00<\/strong>/);
  assert.match(glovePage, /Total: <strong>\$0\.57<\/strong>/);
  const pairPage = renderCart([realGlove], [{ productId: realGlove.id, quantity: 2 }]);
  assert.match(pairPage, /Shipping: <strong>\$0\.00<\/strong>/);
  const otherPage = renderCart([realOther], [{ productId: realOther.id, quantity: 1 }]);
  assert.doesNotMatch(otherPage, /data-test-shipping|Shipping:/);
  const mixedPage = renderCart([realGlove, realOther], [{ productId: realGlove.id, quantity: 1 }, { productId: realOther.id, quantity: 1 }]);
  assert.doesNotMatch(mixedPage, /data-test-shipping|Shipping: <strong>\$0\.00<\/strong>/);

  const gloveApi = await post(shippingRates, { items: [{ productId: realGlove.id, quantity: 1 }], postal: 'N7M 5J5', fulfilment: 'ship' });
  assert.equal(gloveApi.status, 200);
  assert.equal(gloveApi.payload.amountCents, 0);
  assert.equal(gloveApi.payload.services[0].priceCents, 0);
  assert.equal(gloveApi.payload.testOverride, true);
  const otherApi = await post(shippingRates, { items: [{ productId: realOther.id, quantity: 1 }], postal: 'N7M 5J5', fulfilment: 'ship' });
  assert.equal(otherApi.payload.amountCents, 1999);
  const mixedApi = await post(shippingRates, { items: [{ productId: realGlove.id, quantity: 1 }, { productId: realOther.id, quantity: 1 }], postal: 'N7M 5J5', fulfilment: 'ship' });
  assert.equal(mixedApi.payload.amountCents, 1999);
  assert.notEqual(mixedApi.payload.testOverride, true);

  const address = { country: 'CA', line1: '1 Test St', city: 'Chatham', province: 'ON', postal: 'N7M 5J5' };
  const customer = { name: 'Owner', email: 'owner@example.com' };
  const gloveCheckout = await post(createCheckoutSession, { items: [{ productId: realGlove.id, quantity: 1 }], fulfilment: 'ship', shippingAddress: address, customer });
  assert.equal(gloveCheckout.status, 200, JSON.stringify(gloveCheckout.payload));
  assert.equal(gloveCheckout.payload.order.amount, 57);
  const gloveSession = created[0];
  assert.equal(gloveSession.line_items[0].price_data.unit_amount, 50);
  assert.equal(gloveSession.line_items[0].quantity, 1);
  const gloveTax = gloveSession.line_items.find((line) => line.price_data.product_data.name === 'HST (13%)');
  assert.equal(gloveTax.price_data.unit_amount, 7);
  assert.doesNotMatch(gloveTax.price_data.product_data.description, /and shipping/);
  assert.equal(gloveSession.shipping_options[0].shipping_rate_data.fixed_amount.amount, 0);
  assert.equal(gloveSession.shipping_options[0].shipping_rate_data.metadata.test_override, 'true');
  assert.deepEqual(gloveSession.shipping_address_collection.allowed_countries, ['CA']);
  assert.equal(gloveSession.metadata.shipping_rate_cents, '0');
  assert.equal(gloveSession.metadata.shipping_source, 'test-override');
  const chargedTotal = gloveSession.line_items.reduce((sum, line) => sum + line.price_data.unit_amount * line.quantity, 0) + gloveSession.shipping_options[0].shipping_rate_data.fixed_amount.amount;
  assert.equal(chargedTotal, 57);

  const mixedCheckout = await post(createCheckoutSession, {
    items: [{ productId: realGlove.id, quantity: 1 }, { productId: realOther.id, quantity: 1 }],
    fulfilment: 'ship',
    shippingAddress: address,
    customer
  });
  assert.equal(mixedCheckout.status, 200, JSON.stringify(mixedCheckout.payload));
  const mixedSession = created[1];
  assert.equal(mixedSession.shipping_options[0].shipping_rate_data.fixed_amount.amount, 1999);
  assert.equal(mixedSession.metadata.test_override, undefined);
  assert.equal(mixedSession.shipping_options[0].shipping_rate_data.metadata.test_override, 'false');
  const mixedTax = mixedSession.line_items.find((line) => line.price_data.product_data.name === 'HST (13%)');
  const expected = Hst.summarize([
    { amountCents: realGlove.amount, quantity: 1, taxable: true },
    { amountCents: realOther.amount, quantity: 1, taxable: true }
  ], 1999, 0);
  assert.equal(mixedTax.price_data.unit_amount, expected.taxCents);
  assert.equal(expected.shippingTax, Hst.on(1999));
  assert.match(mixedTax.price_data.product_data.description, /and shipping/);

  const otherCheckout = await post(createCheckoutSession, { items: [{ productId: realOther.id, quantity: 1 }], fulfilment: 'ship', shippingAddress: address, customer });
  assert.equal(otherCheckout.status, 200, JSON.stringify(otherCheckout.payload));
  assert.equal(created[2].shipping_options[0].shipping_rate_data.fixed_amount.amount, 1999);
  assert.equal(created[2].metadata.shipping_source, 'flat');

  assert.match(fs.readFileSync('index.html', 'utf8'), /src="\/glove-shipping-test-override\.js"/);
  assert.match(fs.readFileSync('server.js', 'utf8'), /glove-shipping-test-override\.js/);
  assert.ok(require('./deploy-assets').rootFiles.includes('glove-shipping-test-override.js'));

  console.log('Glove shipping override checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
