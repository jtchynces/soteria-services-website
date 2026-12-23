const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.VERCEL_ENV = 'preview';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local';

const NOTE = "Availability confirmed after order; we'll contact you if there's a delay.";
const { getProductList } = require('../lib/content');
const { resolveCheckoutItems, checkoutLineDescription } = require('../lib/commerce');
const { formatOrderEmail } = require('../lib/order-notification');
const { AVAILABILITY_NOTE } = require('../lib/priced-catalogue');

(async () => {
  assert.equal(AVAILABILITY_NOTE, NOTE);
  const list = await getProductList(null);
  const buy = list.filter((product) => product.mode === 'buy_now');
  const byCategory = {};
  for (const product of buy) byCategory[product.category] = (byCategory[product.category] || 0) + 1;
  assert.ok(buy.length > 1000);
  assert.ok(buy.every((product) => product.price_verified === true && Number(product.amount) >= 50 && ['in_stock', 'available', 'availability_unknown'].includes(product.inventory_status)));
  assert.ok(buy.some((product) => product.inventory_status === 'availability_unknown'));
  assert.ok(buy.some((product) => product.inventory_status === 'in_stock'));
  assert.equal(list.filter((product) => String(product.id || '').startsWith('crc-online-') && product.mode === 'buy_now').length, 16);
  assert.ok(list.filter((product) => product.category === 'Supplier training courses (SOS)' || product.tag === 'SOS').every((product) => product.mode === 'request_quote'));
  assert.ok(list.filter((product) => String(product.id || '').startsWith('soteria-training-')).every((product) => product.mode === 'request_quote'));
  assert.ok(list.filter((product) => /soteria ready/i.test(product.name + ' ' + product.category)).every((product) => product.mode !== 'buy_now'));
  assert.ok(list.filter((product) => product.inventory_status === 'quote_required' || product.contact_for_pricing || Number(product.amount) < 50 || product.price_verified !== true).every((product) => product.mode !== 'buy_now'));

  const blocked = { id: 'blocked', name: 'Blocked', mode: 'buy_now', amount: 5000, currency: 'cad', tax_behavior: 'non_taxable', checkout_verified: true, price_verified: true, fulfillment_verified: true, shipping_verified: true };
  for (const status of ['out_of_stock', 'unavailable', 'sold_out']) {
    await assert.rejects(() => resolveCheckoutItems([{ productId: 'blocked', quantity: 1 }], async () => ({ ...blocked, inventory_status: status })), /out of stock/);
  }

  const unknown = list.find((product) => product.mode === 'buy_now' && product.inventory_status === 'availability_unknown');
  assert.ok(unknown);
  const glove = list.find((product) => product.id === 'sos-web-ctglove');
  assert.ok(glove);
  assert.equal(glove.name, 'Pair Cotton Knit Gloves w/Dots');
  assert.equal(glove.mode, 'buy_now');
  assert.equal(glove.inventory_status, 'availability_unknown');
  assert.equal(glove.stock_label, NOTE);
  assert.doesNotMatch(glove.stock_label, /call to order/i);
  assert.ok(buy.filter((product) => product.inventory_status === 'availability_unknown').every((product) => product.stock_label === NOTE && !/call to order/i.test(product.stock_label)));
  assert.ok(buy.filter((product) => product.inventory_status === 'in_stock').every((product) => product.stock_label === 'In stock'));
  const quoteUnknown = list.filter((product) => product.mode === 'request_quote' && product.inventory_status === 'availability_unknown');
  assert.ok(quoteUnknown.length > 0);
  assert.ok(quoteUnknown.every((product) => product.stock_label !== NOTE));
  assert.ok(quoteUnknown.some((product) => /call to order/i.test(product.stock_label || '')));
  const quoteSample = quoteUnknown.find((product) => /call to order/i.test(product.stock_label || ''));

  const source = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
  const detail = ['function onlineUnknown(', 'function availabilityMarkup(', 'function stockPill(', 'function productCard(', 'function productDetail('].map((prefix) => source.find((line) => line.startsWith(prefix))).join('\n');
  const context = {
    CatalogueSections: require('../catalogue-sections'),
    esc: (value) => String(value || ''),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    productImage: () => '',
    productDescription: () => '<p>desc</p>',
    productAction: () => '<button data-quote-add>Add to Cart</button>',
    productPriceMarkup: () => '<p>$1.00</p>',
    productPath: (product) => '/products/' + product.id,
    route: () => '/products/' + glove.id,
    products: () => [glove],
    hero: () => '<h1></h1>'
  };
  vm.createContext(context);
  vm.runInContext(detail + '\nthis.html = productDetail(); this.card = productCard(products()[0]);', context);
  assert.match(context.html, /data-availability-note/);
  assert.match(context.html, /Availability confirmed after order/);
  assert.doesNotMatch(context.html, /call to order/i);
  assert.match(context.card, /data-availability-note/);
  assert.match(context.card, /Availability confirmed after order/);
  assert.doesNotMatch(context.card, /call to order/i);
  context.products = () => [quoteSample];
  context.route = () => '/products/' + quoteSample.id;
  vm.runInContext('this.quoteHtml = productDetail(); this.quoteCard = productCard(products()[0]);', context);
  assert.match(context.quoteHtml, /call to order/i);
  assert.doesNotMatch(context.quoteHtml, /data-availability-note/);
  assert.doesNotMatch(context.quoteCard, /data-availability-note/);
  assert.doesNotMatch(context.quoteCard, /Availability confirmed after order/);
  const stocked = { ...glove, inventory_status: 'in_stock', stock_label: 'In stock' };
  context.products = () => [stocked];
  context.route = () => '/products/' + glove.id;
  vm.runInContext('this.stocked = productDetail(); this.stockedCard = productCard(products()[0]);', context);
  assert.doesNotMatch(context.stocked, /data-availability-note/);
  assert.match(context.stocked, /In stock/);
  assert.doesNotMatch(context.stockedCard, /data-availability-note/);

  const checkoutCopy = checkoutLineDescription(glove);
  assert.match(checkoutCopy, /Availability confirmed after order; we'll contact you if there's a delay/);
  assert.match(checkoutCopy, /Part CTGLOVE/);
  assert.doesNotMatch(checkoutCopy, /call to order/i);
  const stockedCopy = checkoutLineDescription(stocked);
  assert.match(stockedCopy, /In stock/);
  assert.doesNotMatch(stockedCopy, /call to order|Availability confirmed after order/);
  const quoteCopy = checkoutLineDescription(quoteSample);
  assert.match(quoteCopy, /call to order/i);
  assert.doesNotMatch(quoteCopy, /Availability confirmed after order/);
  assert.match(fs.readFileSync('lib/commerce.js', 'utf8'), /description: checkoutLineWithReady\(checkoutLineDescription\(product\), ready, product\)/);

  const cartContext = {
    document: { addEventListener() {}, getElementById() { return null; } },
    localStorage: {
      getItem(key) { return key === 'soteria-quote-cart-v1' ? JSON.stringify({ items: [{ productId: glove.id, quantity: 1 }], services: [], requestId: '10000000-0000-4000-8000-000000000001' }) : null; },
      setItem() {}
    },
    products: () => [glove],
    AedCatalog: { build: () => ({ aeds: [], accessories: [] }), partNumber: () => glove.part_number, compatible() { return true; }, exclusiveGroup() { return ''; } },
    CatalogueSections: require('../catalogue-sections'),
    esc: (value) => String(value || ''),
    hero: () => '',
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2)
  };
  vm.createContext(cartContext);
  vm.runInContext(['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\nthis.page = QuoteCart.renderPage();', cartContext);
  assert.match(cartContext.page, /data-availability-note/);
  assert.match(cartContext.page, /Availability confirmed after order; we'll contact you if there's a delay/);
  assert.doesNotMatch(cartContext.page, /call to order/i);

  const email = formatOrderEmail({ id: 'cs_test', currency: 'cad', amount_total: 100, metadata: { availability_note: 'yes' }, line_items: { data: [] } });
  assert.match(email, /Availability confirmed after order; we'll contact you if there's a delay/);
  const plain = formatOrderEmail({ id: 'cs_test', currency: 'cad', amount_total: 100, metadata: {}, line_items: { data: [] } });
  assert.doesNotMatch(plain, /Availability confirmed after order/);
  assert.match(fs.readFileSync('quote-cart.js', 'utf8'), /data-availability-note/);

  console.log('BUY_NOW_TOTAL', buy.length);
  for (const [category, count] of Object.entries(byCategory).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) console.log(count + '\t' + category);
  console.log('Whole-store checkout checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
