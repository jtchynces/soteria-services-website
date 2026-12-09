const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const key of ['VERCEL_ENV', 'ENABLE_LIVE_CHECKOUT', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY']) {
  delete process.env[key];
}
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.VERCEL_ENV = 'preview';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local';

const { getProductList } = require('../lib/content');
const { resolveCheckoutItems } = require('../lib/commerce');
const CatalogueSections = require('../catalogue-sections');

const athletic = {
  id: 'athletic-standard-utility-box-plastic-medium',
  category: 'First Aid Kits & Refills',
  name: 'Athletic Standard - Utility Box (Plastic) Medium',
  description: 'Athletic first aid kit in a water resistant utility box.',
  amount: 14124,
  currency: 'cad',
  tax_behavior: 'confirm_manually',
  inventory_status: 'available',
  image_url: '',
  mode: 'buy_now',
  enabled: true
};
const trauma = {
  id: 'trauma-crisis-standard-nylon-small',
  category: 'First Aid Kits & Refills',
  name: 'Trauma/Crisis Standard (Nylon) Small',
  description: 'Trauma kit in a soft nylon bag.',
  amount: 30397,
  currency: 'cad',
  tax_behavior: 'confirm_manually',
  inventory_status: 'available',
  image_url: '',
  mode: 'buy_now',
  enabled: true
};
const denied = { ...trauma, id: 'denied-kit', name: 'Denied Kit', checkout_verified: false };
const quoted = { ...athletic, id: 'quoted-kit', name: 'Quoted Kit', mode: 'request_quote' };
const stockout = { ...trauma, id: 'stockout-kit', name: 'Stockout Kit', inventory_status: 'out_of_stock' };
const rows = [athletic, trauma, denied, quoted, stockout];
const db = { from: () => ({ select: () => ({ order: async () => ({ data: rows, error: null }) }) }) };

function cardContext(product) {
  const source = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
  const definitions = ['function productImage(', 'function productDescription(', 'function productAction(', 'function productPriceMarkup(', 'function onlineUnknown(', 'function availabilityMarkup(', 'function stockPill(', 'function productCard(', 'function productDetail('].map((prefix) => source.find((line) => line.startsWith(prefix))).join('\n');
  const context = {
    CatalogueSections,
    esc: (value) => String(value || ''),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    brandLogo: () => '',
    productPath: (item) => '/products/' + item.id,
    quoteUrl: (item) => '/request-quote?product=' + item.id,
    route: () => '/products/' + product.id,
    products: () => [product],
    hero: (name) => '<h1>' + name + '</h1>'
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8') + '\n' + definitions + '\nthis.card = productCard(products()[0]); this.detail = productDetail();', context);
  return context;
}

function cartPage(products, items) {
  const context = {
    document: { addEventListener() {}, getElementById() { return null; } },
    localStorage: {
      getItem(key) { return key === 'soteria-quote-cart-v1' ? JSON.stringify({ items, services: [], requestId: '' }) : null; },
      setItem() {}
    },
    products: () => products,
    AedCatalog: require('../aed-catalog'),
    CatalogueSections,
    Hst: require('../lib/hst'),
    ShippingConfig: require('../config/shipping'),
    quoteShipping: require('../lib/shipping').quoteShipping,
    esc: (value) => String(value || ''),
    hero: () => '',
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2)
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('checkout-totals.js', 'utf8') + '\n' + fs.readFileSync('quote-cart.js', 'utf8') + '\nthis.page = QuoteCart.renderPage();', context);
  return context.page;
}

(async () => {
  const list = await getProductList(db);
  const lookup = async (id) => list.find((product) => product.id === id);
  const flags = ['price_verified', 'checkout_verified', 'fulfillment_verified', 'shipping_verified'];
  for (const id of [athletic.id, trauma.id]) {
    const product = list.find((item) => item.id === id);
    assert.ok(product, id);
    assert.equal(product.mode, 'buy_now');
    assert.equal(product.category, 'First Aid Kits & Refills');
    assert.equal(product.currency, 'cad');
    for (const flag of flags) assert.equal(product[flag], true, id + ' ' + flag);
    const resolved = await resolveCheckoutItems([{ productId: id, quantity: 1 }], lookup);
    assert.equal(resolved.length, 1);
    assert.equal(resolved[0].product.amount, product.amount);
    assert.equal(CatalogueSections.productActionKind(product), 'cart');
    const view = cardContext(product);
    assert.match(view.card, new RegExp('data-quote-add="' + id + '"'));
    assert.match(view.detail, new RegExp('data-quote-add="' + id + '"'));
    assert.match(view.card, product.amount === 14124 ? /\$141\.24/ : /\$303\.97/);
    assert.doesNotMatch(view.card, /Price on request/);
    assert.doesNotMatch(view.detail, /Request a Quote/);
  }
  const both = await resolveCheckoutItems([{ productId: athletic.id, quantity: 1 }, { productId: trauma.id, quantity: 2 }], lookup);
  assert.equal(both[0].quantity, 1);
  assert.equal(both[1].quantity, 2);
  const ready = list.filter((product) => product.id === athletic.id || product.id === trauma.id);
  const page = cartPage(ready, [{ productId: athletic.id, quantity: 1 }, { productId: trauma.id, quantity: 1 }]);
  const summary = require('../checkout-totals').summarizeCheckout(ready.map((product) => ({ ...product, quantity: 1 })));
  assert.equal(summary.itemSubtotal, 44521);
  assert.match(page, /data-unified-checkout/);
  assert.match(page, /Athletic Standard - Utility Box \(Plastic\) Medium/);
  assert.match(page, /Trauma\/Crisis Standard \(Nylon\) Small/);
  assert.match(page, new RegExp('data-summary="subtotal" data-cents="' + summary.itemSubtotal + '"'));
  assert.match(page, new RegExp('data-summary="item-hst" data-cents="' + summary.itemTax + '"'));
  assert.match(page, new RegExp('data-summary="total" data-cents="' + summary.total + '"'));

  const blocked = list.find((product) => product.id === 'denied-kit');
  assert.equal(blocked.mode, 'buy_now');
  assert.equal(blocked.checkout_verified, false);
  assert.equal(blocked.price_verified, true);
  await assert.rejects(() => resolveCheckoutItems([{ productId: 'denied-kit', quantity: 1 }], lookup), /verified before checkout/);
  assert.doesNotMatch(cartPage([blocked], [{ productId: 'denied-kit', quantity: 1 }]), /data-unified-checkout/);

  const quote = list.find((product) => product.id === 'quoted-kit');
  assert.equal(quote.mode, 'request_quote');
  assert.equal(quote.checkout_verified, false);
  assert.notEqual(quote.price_verified, true);
  await assert.rejects(() => resolveCheckoutItems([{ productId: 'quoted-kit', quantity: 1 }], lookup), /no longer available for checkout/);
  assert.equal(CatalogueSections.productActionKind(quote), 'quote');

  const unavailable = list.find((product) => product.id === 'stockout-kit');
  assert.equal(unavailable.mode, 'buy_now');
  assert.equal(unavailable.price_verified, true);
  assert.equal(unavailable.checkout_verified, false);
  assert.equal(unavailable.fulfillment_verified, false);
  assert.equal(unavailable.shipping_verified, false);
  assert.equal(CatalogueSections.productActionKind(unavailable), 'quote');
  await assert.rejects(() => resolveCheckoutItems([{ productId: 'stockout-kit', quantity: 1 }], lookup), /out of stock/);

  delete process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT;
  const closed = await getProductList(db);
  for (const id of [athletic.id, trauma.id]) {
    const product = closed.find((item) => item.id === id);
    assert.equal(product.mode, 'request_quote');
    assert.equal(product.checkout_verified, false);
    assert.equal(product.fulfillment_verified, false);
    assert.equal(product.shipping_verified, false);
  }
  const closedLookup = async (id) => closed.find((product) => product.id === id);
  await assert.rejects(() => resolveCheckoutItems([{ productId: athletic.id, quantity: 1 }], closedLookup), /no longer available for checkout/);

  console.log('Buy-now kit verification checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
