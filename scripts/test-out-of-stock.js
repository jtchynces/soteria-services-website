const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Readable } = require('node:stream');

for (const key of ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY', 'STRIPE_WEBHOOK_SECRET']) {
  delete process.env[key];
}
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.VERCEL_ENV = 'preview';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';

const CatalogueSections = require('../catalogue-sections');
const { getProductList } = require('../lib/content');
const { resolveCheckoutItems, createCheckoutSession } = require('../lib/commerce');
const structured = require('../lib/structured-data');
const { formatQuoteConfirmation } = require('../lib/quote-confirmation');

const SUPPLIER = /sostor\.com|SOS Emergency Response Technologies|SOS Technologies|\bSOSTOR\b/i;

function quoteUrl(product) {
  const params = new URLSearchParams({ service: 'First Aid Kits', product: product.name || '' });
  return '/request-quote?' + params.toString();
}

async function post(handler, body) {
  const req = Readable.from([JSON.stringify(body)]);
  req.method = 'POST';
  req.headers = { host: 'localhost' };
  let status;
  let payload;
  const res = { writeHead(code) { status = code; }, end(data) { payload = JSON.parse(data); } };
  await handler(req, res);
  return { status, payload };
}

const priced = {
  id: 'stock-state',
  name: 'Stock state sample',
  mode: 'buy_now',
  amount: 5000,
  currency: 'cad',
  tax_behavior: 'non_taxable',
  checkout_verified: true,
  price_verified: true,
  fulfillment_verified: true,
  shipping_verified: true
};

(async () => {
  const list = await getProductList(null);
  const lookup = async (id) => list.find((product) => product.id === id) || null;

  const inStock = list.find((product) => product.mode === 'buy_now' && product.inventory_status === 'in_stock' && product.price_verified === true);
  assert.ok(inStock, 'in stock sample');
  assert.equal(CatalogueSections.knownOutOfStock(inStock), false);
  assert.equal(CatalogueSections.productActionKind(inStock), 'cart');
  const bought = await resolveCheckoutItems([{ productId: inStock.id, quantity: 1 }], lookup);
  assert.equal(bought[0].product.amount, inStock.amount);
  assert.match(CatalogueSections.productAction(inStock, (value) => String(value || ''), quoteUrl), /Add to Cart/);

  const unknown = list.find((product) => product.id === 'sos-web-ctglove');
  assert.ok(unknown);
  assert.equal(unknown.inventory_status, 'availability_unknown');
  assert.equal(CatalogueSections.knownOutOfStock(unknown), false);
  assert.equal(CatalogueSections.productActionKind(unknown), 'cart');
  const unknownBought = await resolveCheckoutItems([{ productId: unknown.id, quantity: 1 }], lookup);
  assert.equal(unknownBought[0].product.amount, unknown.amount);

  const missing = { ...priced, id: 'stock-missing', name: 'Stock not reported' };
  delete missing.inventory_status;
  delete missing.stock_label;
  assert.equal(CatalogueSections.knownOutOfStock(missing), false);
  assert.equal(CatalogueSections.productActionKind(missing), 'cart');
  const missingBought = await resolveCheckoutItems([{ productId: missing.id, quantity: 1 }], async () => missing);
  assert.equal(missingBought[0].quantity, 1);

  const blank = { ...priced, id: 'stock-blank', inventory_status: '', stock_label: '' };
  assert.equal(CatalogueSections.knownOutOfStock(blank), false);
  assert.equal(CatalogueSections.productActionKind(blank), 'cart');

  for (const status of ['out_of_stock', 'unavailable', 'sold_out']) {
    const product = { ...priced, id: 'stock-' + status, name: 'Blocked ' + status, inventory_status: status, stock_label: 'In stock' };
    assert.equal(CatalogueSections.knownOutOfStock(product), true, status);
    assert.equal(CatalogueSections.productActionKind(product), 'quote', status);
    const action = CatalogueSections.productAction(product, (value) => String(value || ''), quoteUrl);
    assert.match(action, /Request a Quote/);
    assert.doesNotMatch(action, /Add to Cart/);
    assert.equal(new URLSearchParams(action.match(/href="([^"]+)"/)[1].split('?')[1]).get('product'), product.name);
    await assert.rejects(() => resolveCheckoutItems([{ productId: product.id, quantity: 1 }], async () => product), /This item is out of stock\. Please request a quote\./);
  }

  const labelOnly = { ...priced, id: 'stock-label', name: 'Labelled out', inventory_status: 'in_stock', stock_label: 'Out of stock' };
  assert.equal(CatalogueSections.knownOutOfStock(labelOnly), true);
  assert.equal(CatalogueSections.productActionKind(labelOnly), 'quote');
  await assert.rejects(() => resolveCheckoutItems([{ productId: labelOnly.id, quantity: 1 }], async () => labelOnly), /out of stock/);
  assert.equal(structured.productGraph(labelOnly)['@graph'][0].offers.availability, 'https://schema.org/OutOfStock');

  const unavailableLabel = { ...priced, id: 'stock-unavail-label', inventory_status: 'availability_unknown', stock_label: 'Currently unavailable' };
  assert.equal(CatalogueSections.knownOutOfStock(unavailableLabel), true);
  assert.equal(CatalogueSections.productActionKind(unavailableLabel), 'quote');

  const stillOpen = { ...priced, id: 'stock-unknown-label', inventory_status: 'availability_unknown', stock_label: 'Availability unknown — call to order' };
  assert.equal(CatalogueSections.knownOutOfStock(stillOpen), false);
  assert.equal(CatalogueSections.productActionKind(stillOpen), 'cart');
  await resolveCheckoutItems([{ productId: stillOpen.id, quantity: 1 }], async () => stillOpen);
  assert.equal(structured.productGraph(stillOpen)['@graph'][0].offers.availability, 'https://schema.org/LimitedAvailability');

  const kit = list.find((product) => product.id === 'sos-prestan-pp-fm-601m-ms');
  assert.ok(kit);
  assert.equal(kit.name, 'PRESTAN TAKE2 Kit with CPR Feedback');
  assert.equal(kit.part_number, 'PP-FM-601M-MS');
  assert.equal(kit.amount, 124476);
  assert.equal(kit.currency, 'cad');
  assert.equal(kit.price_verified, true);
  assert.equal(kit.catalogue, 'prestan');
  assert.equal(kit.category, 'Prestan Training Kits');
  assert.equal(kit.brand, 'Prestan');
  assert.equal(kit.inventory_status, 'unavailable');
  assert.equal(kit.stock_label, 'Out of stock');
  assert.equal(kit.checkout_verified, false);
  assert.equal(CatalogueSections.productActionKind(kit), 'quote');
  assert.match(kit.description, /Professional Adult Female Manikin/);
  assert.match(kit.description, /English\/French/);
  assert.doesNotMatch(JSON.stringify(kit), SUPPLIER);
  assert.doesNotMatch(kit.description, /\bphone\b/i);
  assert.doesNotMatch(kit.description, /pulse/i);
  assert.equal(kit.image_placeholder, 'training');
  assert.equal(kit.image, '/assets/placeholders/training.svg');
  const kitAction = CatalogueSections.productAction(kit, (value) => String(value || ''), quoteUrl);
  assert.match(kitAction, /Request a Quote/);
  assert.doesNotMatch(kitAction, /Add to Cart/);
  assert.equal(new URLSearchParams(kitAction.match(/href="([^"]+)"/)[1].split('?')[1]).get('product'), kit.name);
  const graph = structured.productGraph(kit);
  const node = graph['@graph'][0];
  assert.equal(node.brand.name, 'Prestan');
  assert.equal(node.offers.price, '1244.76');
  assert.equal(node.offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(node.offers.seller.name, 'Soteria Services');
  assert.doesNotMatch(JSON.stringify(graph), SUPPLIER);
  const confirmation = formatQuoteConfirmation({
    name: 'Alex Buyer',
    email: 'alex@example.com',
    serviceInterest: 'First Aid Kits',
    message: 'Product interest: ' + kit.name + '\n' + kit.description
  });
  assert.match(confirmation.text, /PRESTAN TAKE2 Kit with CPR Feedback/);
  assert.doesNotMatch(confirmation.text + confirmation.html + confirmation.subject, SUPPLIER);
  const raw = JSON.parse(fs.readFileSync('config/sos-catalogue.json', 'utf8')).products.find((product) => product.id === kit.id);
  assert.equal(raw.amount, 124476);
  assert.equal(raw.price_source, 'prestan_spreadsheet');
  assert.equal(raw.catalogue, 'prestan');
  assert.equal(raw.brand, 'Prestan');
  assert.equal(raw.image, '');
  assert.doesNotMatch(JSON.stringify(raw), SUPPLIER);
  const session = await post(createCheckoutSession, { productId: kit.id });
  assert.equal(session.status, 400);
  assert.match(session.payload.error, /This item is out of stock\. Please request a quote\./);

  console.log('Out-of-stock purchase rule checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
