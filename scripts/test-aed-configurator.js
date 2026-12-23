const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const AedCatalog = require('../aed-catalog');
const AedInline = require('../aed-inline');
const CatalogueSections = require('../catalogue-sections');
const { readyLabel, resolveOrderReady, checkoutLineWithReady } = require('../lib/soteria-ready-order');
const { formatOrderEmail } = require('../lib/order-notification');
const { pricedProducts } = require('../lib/priced-catalogue');

process.env.SOS_PRICED_CATALOGUE = 'true';

const source = pricedProducts();
const catalog = AedCatalog.build(source);
assert.ok(catalog.aeds.some(item => item.id === 'sos-zoll-aed-3'));
assert.ok(catalog.accessories.some(item => item.id === 'sos-zoll-aed-3-battery'));
assert.ok(!catalog.aeds.some(item => /pads|batter|trainer/i.test(item.name)));

const devices = ['sos-zoll-aed-3', 'sos-zoll-aed-plus', 'sos-defibtech-lifeline', 'sos-lifeline-view'].map(id => catalog.aeds.find(item => item.id === id));
const parts = ['8000-000696', '8900-0800-01', 'DDP-100', 'DDP-2001'].map((model, index) => ({ id: `part-${index}`, name: `Part ${index}`, model }));
const registry = Object.fromEntries([...devices.map((item, index) => [item.id, { name: item.name, model: ['ZOLL AED 3', 'ZOLL AED Plus', 'DDU-100', 'DDU-2300'][index] }]), ...parts.map(item => [item.id, { name: item.name, model: item.model }])]);
for (let i = 0; i < devices.length; i++) for (let j = 0; j < parts.length; j++) assert.equal(AedCatalog.compatible(devices[i], parts[j], registry), i === j);
assert.equal(AedCatalog.compatible(devices[0], { ...parts[0], name: 'Changed product' }, registry), false);
const battery = catalog.accessories.find(item => item.id === 'sos-zoll-aed-3-battery');
const pads = catalog.accessories.find(item => item.id === 'sos-lifeline-view-adult-pads');
assert.equal(AedCatalog.compatible(devices[0], battery), true);
assert.equal(AedCatalog.compatible(devices[3], pads), true);
assert.equal(AedCatalog.compatible(devices[0], pads), false);
assert.equal(AedCatalog.compatible(devices[3], battery), false);
assert.equal(AedCatalog.partNumber(battery), '8000-000696');
assert.equal(AedCatalog.partNumber(pads), 'DDP-2001');
const universal = { id: 'universal', name: 'Reviewed universal' };
const universalRegistry = { ...registry, universal: { name: universal.name, model: 'UNIV', kind: 'universal', devices: ['DDU-100'] } };
assert.equal(AedCatalog.compatible(devices[2], universal, universalRegistry), true);
assert.equal(AedCatalog.compatible(devices[0], universal, universalRegistry), false);
assert.equal(AedCatalog.quantity(3), 3);
assert.equal(AedCatalog.quantity(-1), 1);
assert.equal(AedCatalog.quantity(100), 1);
assert.deepEqual(AedCatalog.summary([{ price: 25000, quantity: 2 }, { price: null, quantity: 1 }]), { knownSubtotal: 50000, needsQuote: true });
assert.deepEqual(AedCatalog.summary([]), { knownSubtotal: 0, needsQuote: true });

const zoll = source.find(item => item.id === 'sos-zoll-aed-3');
assert.equal(AedInline.canConfigure(zoll), true);
assert.equal(AedInline.canConfigure({ ...zoll, mode: 'request_quote' }), true);
const zollAddons = AedInline.compatibleAddons(zoll, source);
assert.ok(zollAddons.some(item => item.id === 'sos-zoll-aed-3-battery'));
assert.ok(zollAddons.some(item => item.id === 'sos-aed-8900-000280'));
assert.ok(zollAddons.every(item => !CatalogueSections.knownOutOfStock(item)));
assert.ok(!zollAddons.some(item => item.id === 'sos-lifeline-view-adult-pads'));
const groups = AedInline.groupedAddons(zoll, source);
assert.ok(groups.some(group => group.label === 'Spare Battery'));
assert.ok(groups.some(group => group.label === 'Spare Pads' && group.exclusive === 'pads'));

const markup = AedInline.purchaseMarkup(zoll, {
  esc: value => String(value || ''),
  money: cents => '$' + (Number(cents) / 100).toFixed(2),
  products: source,
  image: '',
  price: '<p><strong>$2555.00</strong></p>',
  stock: ''
});
assert.match(markup, /id="aed-inline-config"/);
assert.match(markup, /Spare Battery/);
assert.match(markup, /Spare Pads/);
assert.match(markup, /\+\$264\.00/);
assert.match(markup, /\+\$289\.00/);
assert.match(markup, /None/);
assert.match(markup, /Package total/);
assert.match(markup, /Bronze \(included\)/);
assert.match(markup, /No upgrade — Bronze \(included\)/);
assert.match(markup, /Request Silver upgrade/);
assert.match(markup, /Request Gold upgrade/);
assert.match(markup, /Request Complete upgrade/);
assert.match(markup, /Compare Soteria Ready tiers/);
assert.match(markup, /does not change today's checkout price/);
assert.match(markup, /data-aed-inline-add="sos-zoll-aed-3"/);
assert.doesNotMatch(markup, /Soteria Pulse|Build an AED Package|TrackMyAED|TrackMy/);

const oos = { ...zoll, inventory_status: 'out_of_stock', stock_label: 'Out of stock' };
assert.equal(AedInline.canConfigure(oos), false);
const previewAed = { id: 'sos-zoll-aed-3', name: 'ZOLL AED 3', category: 'AED Sales', mode: 'request_quote', amount: 0, enabled: true, inventory_status: 'quote_required' };
const previewBattery = { id: 'sos-zoll-aed-3-battery', name: 'ZOLL AED 3 Battery Pack', category: 'AED Pads & Batteries', mode: 'request_quote', amount: 0, enabled: true, inventory_status: 'quote_required' };
assert.equal(CatalogueSections.productActionKind(previewAed), 'quote');
assert.equal(AedInline.canConfigure(previewAed), true);
assert.equal(AedInline.isDevice({ id: 'stryker-1', name: 'Stryker AED', category: 'Stryker', enabled: true }), true);
assert.equal(AedInline.isDevice({ id: 'physio-1', name: 'Physio AED', category: 'Physio AED', enabled: true }), true);
assert.deepEqual(AedInline.compatibleAddons(previewAed, [previewAed, previewBattery]).map(item => item.id), ['sos-zoll-aed-3-battery']);
const previewMarkup = AedInline.purchaseMarkup(previewAed, {
  esc: value => String(value || ''),
  money: cents => '$' + (Number(cents) / 100).toFixed(2),
  products: [previewAed, previewBattery],
  image: '',
  price: '<p><strong>Price on request</strong></p>',
  stock: ''
});
assert.match(previewMarkup, /id="aed-inline-config"/);
assert.match(previewMarkup, /ZOLL AED 3 Battery Pack/);
assert.match(previewMarkup, /Soteria Ready/);
assert.match(previewMarkup, /No upgrade — Bronze \(included\)/);
assert.match(previewMarkup, /data-aed-inline-quote="sos-zoll-aed-3"/);
assert.match(previewMarkup, /Request a Quote/);
assert.doesNotMatch(previewMarkup, /data-aed-inline-add=/);
const previewQuote = new URL(AedInline.quoteHref(previewAed, { quantity: 1, addons: [previewBattery], ready: { label: AedInline.readyLabel('Silver'), upgrade: 'Silver' } }), 'https://www.soteriaservices.net');
assert.equal(previewQuote.pathname, '/request-quote');
assert.match(previewQuote.searchParams.get('details'), /Upgrade requested: Silver/);
assert.match(previewQuote.searchParams.get('details'), /ZOLL AED 3 Battery Pack/);
assert.equal(previewQuote.searchParams.get('ready'), 'Silver');

assert.equal(readyLabel(''), 'Soteria Ready: Bronze (included)');
assert.equal(readyLabel('Silver'), 'Soteria Ready: Bronze (included) — Upgrade requested: Silver');
assert.equal(AedInline.readyLabel('Gold'), 'Soteria Ready: Bronze (included) — Upgrade requested: Gold');
assert.equal(resolveOrderReady({ soteriaReady: { upgrade: 'Complete' } }, [{ product: zoll }]).label, 'Soteria Ready: Bronze (included) — Upgrade requested: Complete');
assert.equal(resolveOrderReady({}, [{ product: zoll }]).upgrade, '');
assert.equal(resolveOrderReady({ soteriaReady: { upgrade: 'Silver' } }, [{ product: { id: 'glove', category: 'Gloves' } }]), null);
assert.match(checkoutLineWithReady('Part ZOLL AED 3', resolveOrderReady({ soteriaReady: { upgrade: 'Silver' } }, [{ product: zoll }]), zoll), /Upgrade requested: Silver/);

const email = formatOrderEmail({
  id: 'cs_ready',
  livemode: true,
  currency: 'cad',
  amount_total: 255500,
  customer_details: { name: 'Ava Stone', email: 'ava@valid.ca' },
  metadata: { soteria_ready: 'Soteria Ready: Bronze (included) — Upgrade requested: Silver' },
  line_items: { data: [{ description: 'ZOLL AED 3', quantity: 1, price: { unit_amount: 255500, product: { name: 'ZOLL AED 3', metadata: { part_number: 'ZOLL AED 3' } } } }] }
});
assert.match(email, /Soteria Ready: Bronze \(included\) — Upgrade requested: Silver/);

const app = fs.readFileSync('app.js', 'utf8');
assert.match(app, /id="aed-configurator-picker"/);
assert.match(app, /Configure this AED/);
assert.doesNotMatch(app, /Build an AED Package/);
assert.match(app, /AedInline\.purchaseMarkup/);
assert.match(fs.readFileSync('server.js', 'utf8'), /aed-inline\.js/);
assert.match(fs.readFileSync('index.html', 'utf8'), /src="\/aed-inline\.js"/);

const pickerContext = {
  AedCatalog,
  AedInline,
  CatalogueSections,
  products: () => source,
  productImage: () => '',
  productPriceMarkup: product => '<p><strong>$' + ((product.amount || 0) / 100).toFixed(2) + '</strong></p>',
  productPath: product => '/products/' + product.id,
  esc: value => String(value || ''),
  hero: title => '<h1>' + title + '</h1>',
  ProductProvider: { loadAEDConfigurator: () => AedCatalog.build(source) },
  wsibConstructionAedCallout: () => '<aside class="card wsib-aed-callout" id="wsib-aed-reimbursement"><h2>WSIB Construction AED Reimbursement</h2></aside>'
};
vm.createContext(pickerContext);
const pickerFn = app.split(/\r?\n/).find(line => line.startsWith('function aedConfigurator('));
vm.runInContext(pickerFn + '\nthis.html = aedConfigurator();', pickerContext);
assert.match(pickerContext.html, /id="aed-configurator-picker"/);
assert.match(pickerContext.html, /id="wsib-aed-reimbursement"/);
assert.match(pickerContext.html, /ZOLL AED 3/);
assert.match(pickerContext.html, /Configure this AED/);
assert.match(pickerContext.html, /href="\/products\/sos-zoll-aed-3"/);
assert.doesNotMatch(pickerContext.html, /aed-configurator-form|Request Quote/);

const storage = new Map();
const listeners = [];
const cartContext = {
  document: { addEventListener(type, fn) { listeners.push(fn); }, getElementById() { return null; }, querySelector() { return null; } },
  localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
  products: () => source.map(item => ({ ...item, mode: 'buy_now', checkout_verified: true, price_verified: true, fulfillment_verified: true, shipping_verified: true, currency: 'cad' })),
  AedCatalog,
  AedInline,
  CatalogueSections,
  esc: value => String(value || ''),
  hero: () => '',
  money: cents => '$' + (Number(cents) / 100).toFixed(2)
};
vm.createContext(cartContext);
vm.runInContext(['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map(file => fs.readFileSync(file, 'utf8')).join('\n') + '\nthis.cart = QuoteCart;', cartContext);
cartContext.cart.add([
  { productId: 'sos-zoll-aed-3', quantity: 1, soteriaReady: { included: 'Bronze', upgrade: 'Silver' } },
  { productId: 'sos-zoll-aed-3-battery', quantity: 1 }
]);
const cartHtml = cartContext.cart.renderPage();
assert.match(cartHtml, /ZOLL AED 3/);
assert.match(cartHtml, /Soteria Ready: Bronze \(included\) — Upgrade requested: Silver/);
assert.match(cartHtml, /ZOLL AED 3 Battery Pack/);
assert.match(cartHtml, /cart-ready-note">Soteria Ready: Bronze \(included\) — Upgrade requested: Silver</);
assert.match(cartHtml, /data-summary="subtotal" data-cents="281900"/);
assert.doesNotMatch(cartHtml, /Upgrade requested: Silver[^<]*\$/);

console.log('AED configurator checks passed.');
