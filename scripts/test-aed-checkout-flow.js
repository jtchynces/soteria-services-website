const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local';
process.env.VERCEL_ENV = 'preview';

const { getProductList } = require('../lib/content');
const { resolveCheckoutItems } = require('../lib/commerce');
const AedCatalog = require('../aed-catalog');
const CatalogueSections = require('../catalogue-sections');

const expected = [
  ['DCF-E100', 'sos-aed-dcf-e100', 'Defibtech Lifeline AED Package (DCF-E100)'],
  ['DCF-100', 'sos-defibtech-lifeline', 'Defibtech Lifeline AED (DCF-100)'],
  ['DCF-E2310PCA', 'sos-aed-dcf-e2310pca', 'Defibtech Lifeline View AED Package, bilingual (DCF-E2310PCA)'],
  ['DCF-E2310CA', 'sos-lifeline-view', 'Defibtech Lifeline View AED (DCF-E2310CA)'],
  ['A16M', 'sos-aed-a16m', 'Mediana HeartOn A16 AED (A16M)'],
  ['ZOLL AED PLUS', 'sos-zoll-aed-plus', 'ZOLL AED Plus'],
  ['ZOLL AED 3', 'sos-zoll-aed-3', 'ZOLL AED 3, semi-automatic or automatic']
];

const source = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
const productDetail = ['function onlineUnknown(', 'function availabilityMarkup(', 'function stockPill(', 'function productDetail('].map((prefix) => source.find((line) => line.startsWith(prefix))).join('\n');
const listeners = {};
const storage = new Map();
let posted;

function pageContext(catalog, id) {
  const context = {
    CatalogueSections,
    esc: (value) => String(value || '').replace(/[&<>"']/g, ''),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    productImage: (product) => CatalogueSections.productImageMarkup(product, context.esc),
    productDescription: (product) => CatalogueSections.productDescriptionMarkup(product, context.esc, false),
    productAction: (product) => CatalogueSections.productAction(product, context.esc),
    productPriceMarkup: (product) => (product.price_verified === true && Number(product.amount) > 0 ? '<p><strong>' + context.money(product.amount) + '</strong></p>' : '<p><strong>Price on request</strong></p>'),
    productPath: (product) => '/products/' + product.id,
    route: () => '/products/' + id,
    products: () => catalog,
    hero: (name) => '<h1>' + name + '</h1>'
  };
  vm.createContext(context);
  vm.runInContext(['aed-sheet.js', 'aed-catalog.js', 'aed-inline.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\n' + productDetail + '\nthis.html = productDetail();', context);
  return context.html;
}

(async () => {
  const list = await getProductList(null);
  const devices = expected.map(([part, id, name]) => {
    const product = list.find((item) => item.part_number === part);
    assert.ok(product, part);
    assert.equal(product.id, id);
    assert.equal(product.name, name);
    assert.equal(product.mode, 'buy_now');
    assert.equal(product.checkout_verified, true);
    const withoutCategory = { ...product, category_id: '', category: 'AED Sales' };
    const built = AedCatalog.build([withoutCategory]);
    assert.equal(built.aeds.length, 1, name + ' is a device without category_id');
    assert.equal(built.accessories.length, 0, name + ' is not an accessory');
    const byPart = { ...product, category_id: '', installation_group: '', category: 'Supplies', name: 'Stored device' };
    const fromSheet = AedCatalog.build([byPart]);
    assert.equal(fromSheet.aeds.length, 1, part + ' sheet part stays a device');
    assert.equal(fromSheet.accessories.length, 0);
    const html = pageContext(list, product.id);
    assert.match(html, /class="product-purchase"/);
    assert.match(html, /data-aed-inline-add="[^"]+"/);
    assert.equal((html.match(/data-aed-inline-add=/g) || []).length, 1, name + ' has one cart button');
    assert.ok(html.indexOf('product-purchase') < html.indexOf('Fulfillment'), name + ' purchase block is before fulfillment');
    assert.match(html, /included:/);
    assert.match(html, /Soteria Ready/);
    assert.match(html, /Bronze \(included\)/);
    assert.match(html, /Compare Soteria Ready tiers/);
    assert.doesNotMatch(html, /data-quote-add-package|Build an AED Package|aed-configurator/);
    return product;
  });

  const quotePad = { id: 'quote-pad', name: 'Quote only pads', category: 'AED Pads & Batteries', category_id: 'aed-pads-batteries', mode: 'request_quote', enabled: true, amount: 0, price_verified: false, checkout_verified: false, currency: 'cad', inventory_status: 'quote_required' };
  assert.equal(AedCatalog.build([quotePad]).accessories.length, 1);
  const catalog = devices.concat([quotePad]);
  const context = {
    document: { addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); }, getElementById() { return null; }, querySelector() { return null; } },
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    products: () => catalog,
    AedCatalog,
    AedInline: require('../aed-inline'),
    CatalogueSections,
    esc: (value) => String(value || ''),
    hero: () => '',
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    render() {},
    go() {},
    setMessage() {},
    fetch: async (url, options) => { posted = JSON.parse(options.body); return { ok: true, url }; },
    jsonResponse: async () => ({ url: 'https://checkout.example/session' }),
    location: { href: '' }
  };
  vm.createContext(context);
  vm.runInContext(['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\nthis.cart = QuoteCart;', context);

  for (const product of devices) {
    storage.clear();
    context.cart.add([{ productId: product.id, quantity: 1 }]);
    const alone = context.cart.renderPage();
    assert.match(alone, /data-unified-checkout/, product.name);
    assert.doesNotMatch(alone, /Request a quote for this cart/, product.name);
    assert.match(alone, new RegExp(product.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    posted = null;
    await listeners.click.find((fn) => fn.toString().includes('data-unified-checkout'))({ target: { closest: (selector) => selector === '[data-unified-checkout]' ? { disabled: false } : null } });
    assert.deepEqual(posted.items.map((item) => item.productId), [product.id], product.name + ' checkout is the device only');
    storage.clear();
    context.cart.add([{ productId: product.id, quantity: 1 }, { productId: 'quote-pad', quantity: 1 }]);
    const mixed = context.cart.renderPage();
    assert.match(mixed, /data-unified-checkout/, product.name + ' quote accessory does not block checkout');
    assert.match(mixed, /data-checkout-held/);
    assert.match(mixed, /Quote only pads/);
    posted = null;
    await listeners.click.find((fn) => fn.toString().includes('data-unified-checkout'))({ target: { closest: (selector) => selector === '[data-unified-checkout]' ? { disabled: false } : null } });
    assert.deepEqual(posted.items.map((item) => item.productId), [product.id]);
  }

  const lookup = async (id) => catalog.find((item) => item.id === id);
  await assert.rejects(() => resolveCheckoutItems([{ productId: devices[0].id, quantity: 1 }, { productId: 'quote-pad', quantity: 1 }], lookup), /no longer available for checkout|verified before checkout/);
  const accepted = await resolveCheckoutItems([{ productId: devices[0].id, quantity: 1 }], lookup);
  assert.equal(accepted.length, 1);
  assert.equal(accepted[0].product.amount, devices[0].amount);
  console.log('AED checkout flow checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
