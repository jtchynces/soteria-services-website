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
const { resolveCheckoutItems } = require('../lib/commerce');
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
  const detail = fs.readFileSync('app.js', 'utf8').split(/\r?\n/).find((line) => line.startsWith('function productDetail('));
  const context = {
    CatalogueSections: require('../catalogue-sections'),
    esc: (value) => String(value || ''),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    productImage: () => '',
    productDescription: () => '<p>desc</p>',
    productAction: () => '<button data-quote-add>Add to Cart</button>',
    productPriceMarkup: () => '<p>$1.00</p>',
    route: () => '/products/' + unknown.id,
    products: () => [unknown],
    hero: () => '<h1></h1>'
  };
  vm.createContext(context);
  vm.runInContext(detail + '\nthis.html = productDetail();', context);
  assert.match(context.html, /data-availability-note/);
  assert.match(context.html, /Availability confirmed after order/);
  const stocked = { ...unknown, inventory_status: 'in_stock' };
  context.products = () => [stocked];
  vm.runInContext('this.stocked = productDetail();', context);
  assert.doesNotMatch(context.stocked, /data-availability-note/);

  const email = formatOrderEmail({ id: 'cs_test', currency: 'cad', amount_total: 100, metadata: { availability_note: 'yes' }, line_items: { data: [] } });
  assert.match(email, /Availability confirmed after order; we'll contact you if there's a delay/);
  const plain = formatOrderEmail({ id: 'cs_test', currency: 'cad', amount_total: 100, metadata: {}, line_items: { data: [] } });
  assert.doesNotMatch(plain, /Availability confirmed after order/);
  assert.match(fs.readFileSync('quote-cart.js', 'utf8'), /data-availability-note/);

  console.log('BUY_NOW_TOTAL', buy.length);
  for (const [category, count] of Object.entries(byCategory).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) console.log(count + '\t' + category);
  console.log('Whole-store checkout checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
