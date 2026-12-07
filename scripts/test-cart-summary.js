const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Hst = require('../lib/hst');
const { summarizeCheckout } = require('../checkout-totals');
const { shippingCharge } = require('../lib/canada-post');
const { resolveFulfilment } = require('../lib/installation');
const shipping = require('../config/shipping');

const flat = shipping.fulfilment.ship.shippingCents;
const small = shipping.fulfilment.ship.smallOrderCents;
const runtime = ['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n');

function verified(extra) {
  return Object.assign({
    currency: 'cad',
    enabled: true,
    mode: 'buy_now',
    checkout_verified: true,
    price_verified: true,
    fulfillment_verified: true,
    shipping_verified: true,
    inventory_status: 'in_stock',
    tax_behavior: 'taxable'
  }, extra);
}

const supply = verified({
  id: 'sos-web-s19159',
  name: 'Forcep Splinter Economy',
  amount: 50,
  catalogue: 'sos',
  shippable: true,
  tax_behavior: 'confirm_manually'
});
const gloves = verified({
  id: 'sos-web-ctglove',
  name: 'Pair Cotton Knit Gloves w/Dots',
  amount: 50,
  catalogue: 'sos',
  shippable: true,
  tax_behavior: 'confirm_manually'
});
const course = verified({
  id: 'crc-online-dogs-cats',
  name: 'First Aid for Dogs & Cats',
  category: 'Online Courses',
  tag: 'Canadian Red Cross',
  amount: 3000,
  shippable: false,
  inventory_status: 'available'
});
const aed = verified({
  id: 'sos-zoll-aed-3',
  name: 'Zoll AED 3',
  amount: 10000,
  catalogue: 'sos',
  shippable: true,
  installation_group: 'aed'
});

function cents(html, key) {
  const match = String(html).match(new RegExp('data-summary="' + key + '" data-cents="(-?\\d+)"'));
  assert.ok(match, 'missing ' + key + ' in ' + html);
  return Number(match[1]);
}

function assertBreakdown(html, expected) {
  assert.equal(cents(html, 'subtotal'), expected.itemSubtotal, 'item subtotal');
  assert.equal(cents(html, 'shipping'), expected.shippingCents, 'shipping');
  assert.equal(cents(html, 'item-hst'), expected.itemTax, 'item HST');
  assert.equal(cents(html, 'shipping-hst'), expected.shippingTax, 'shipping HST');
  assert.equal(cents(html, 'total'), expected.total, 'total');
  assert.equal(expected.total, expected.itemSubtotal + expected.shippingCents + expected.itemTax + expected.shippingTax + (expected.installationCents || 0));
}

async function stripeBreakdown(items, input) {
  const goods = items.map((item) => Object.assign({}, item));
  const body = input || {};
  const fulfilment = resolveFulfilment(goods, body);
  assert.equal(fulfilment.rejected, false);
  const rated = await shippingCharge(fulfilment.choice, goods, body.postal || '', { serviceCode: body.shippingService, fetchImpl: body.fetchImpl });
  const summary = summarizeCheckout(goods, {
    fulfilment: fulfilment.choice,
    shippingCents: rated.amountCents,
    shippingLabel: rated.serviceName || fulfilment.label || '',
    installationCents: fulfilment.installationCents
  });
  const hst = Hst.summarize(goods.map((item) => ({ amountCents: item.amount, quantity: item.quantity, taxable: Hst.taxable(item) })), rated.amountCents, 0);
  const itemSubtotal = goods.reduce((sum, item) => sum + item.amount * item.quantity, 0);
  assert.equal(summary.itemSubtotal, itemSubtotal);
  assert.equal(summary.shippingCents, rated.amountCents);
  assert.equal(summary.itemTax, hst.itemTax);
  assert.equal(summary.shippingTax, hst.shippingTax);
  assert.equal(summary.taxCents, hst.taxCents);
  assert.equal(summary.total, itemSubtotal + rated.amountCents + fulfilment.installationCents + hst.taxCents);
  return summary;
}

function boot(catalog) {
  const listeners = {};
  const storage = new Map();
  const elements = { 'quote-cart-count': { textContent: '' }, 'cart-checkout-summary': { innerHTML: '' } };
  const queries = {};
  const document = {
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    getElementById(id) { return elements[id] || null; },
    querySelector(selector) { return Object.prototype.hasOwnProperty.call(queries, selector) ? queries[selector] : null; }
  };
  const context = {
    document,
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    products: () => catalog,
    AedCatalog: require('../aed-catalog'),
    esc: (value) => String(value || ''),
    hero: () => '',
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
    render() {},
    go() {},
    setMessage() {}
  };
  vm.createContext(context);
  vm.runInContext(runtime + '\nthis.cart = QuoteCart;', context);
  return { cart: context.cart, listeners, elements, queries };
}

(async () => {
  process.env.CANADA_POST_API_USERNAME = 'user';
  process.env.CANADA_POST_API_PASSWORD = 'secret';
  process.env.CANADA_POST_CUSTOMER_NUMBER = '000111';
  process.env.CANADA_POST_ORIGIN_POSTAL_CODE = 'N7L3Y5';
  delete process.env.CANADA_POST_CONTRACT_ID;
  const one = Object.assign({}, supply, { quantity: 1 });
  const gloveCharge = await stripeBreakdown([one], { fulfilment: 'ship', postal: '' });
  assert.equal(flat, 1999);
  assert.equal(small, 599);
  assert.equal(gloveCharge.itemSubtotal, 50);
  assert.equal(gloveCharge.shippingCents, small);
  assert.equal(gloveCharge.itemTax, 7);
  assert.equal(gloveCharge.shippingTax, Hst.on(small));
  assert.equal(gloveCharge.shippingTax, 78);
  assert.equal(gloveCharge.total, 734);

  const gloveCart = boot([supply]);
  gloveCart.cart.add([{ productId: supply.id, quantity: 1 }]);
  const glovePage = gloveCart.cart.renderPage();
  assert.match(glovePage, /Item subtotal/);
  assert.match(glovePage, /HST on items \(13%\)/);
  assert.match(glovePage, /HST on shipping \(13%\)/);
  assert.match(glovePage, />Total</);
  assertBreakdown(glovePage, gloveCharge);
  assert.match(glovePage, /\$0\.50/);
  assert.match(glovePage, /\$5\.99/);
  assert.match(glovePage, /\$0\.07/);
  assert.match(glovePage, /\$0\.78/);
  assert.match(glovePage, /\$7\.34/);
  assert.match(glovePage, /data-shipping-note>Orders under \$20 ship at the \$5\.99 small-parcel rate\./);
  assert.doesNotMatch(glovePage, /\$19\.99/);

  gloveCart.listeners.change[0]({ target: { matches: (selector) => selector === '[data-quote-quantity]', dataset: { quoteQuantity: '0' }, value: '3' } });
  assert.equal(gloveCart.cart.read().items[0].quantity, 3);
  const triple = await stripeBreakdown([Object.assign({}, supply, { quantity: 3 })], { fulfilment: 'ship' });
  assert.equal(triple.itemSubtotal, 150);
  assert.equal(triple.shippingCents, small);
  assert.equal(triple.itemTax, Hst.on(150));
  assertBreakdown(gloveCart.cart.renderPage(), triple);
  assertBreakdown(gloveCart.elements['cart-checkout-summary'].innerHTML, triple);

  const gloveChargeOnly = await stripeBreakdown([Object.assign({}, gloves, { quantity: 1 })], { fulfilment: 'ship', postal: 'N7M5J5' });
  assert.equal(gloveChargeOnly.itemSubtotal, 50);
  assert.equal(gloveChargeOnly.shippingCents, small);
  assert.equal(gloveChargeOnly.itemTax, 7);
  assert.equal(gloveChargeOnly.shippingTax, 78);
  assert.equal(gloveChargeOnly.total, 734);
  const onlyGloves = boot([gloves]);
  onlyGloves.cart.add([{ productId: gloves.id, quantity: 1 }]);
  const gloveOnlyPage = onlyGloves.cart.renderPage();
  assert.match(gloveOnlyPage, /Pair Cotton Knit Gloves w\/Dots/);
  assert.match(gloveOnlyPage, /\$0\.50/);
  assert.match(gloveOnlyPage, /\$5\.99/);
  assert.match(gloveOnlyPage, /\$0\.07/);
  assert.match(gloveOnlyPage, /\$0\.78/);
  assert.match(gloveOnlyPage, /\$7\.34/);
  assertBreakdown(gloveOnlyPage, gloveChargeOnly);

  const courseCharge = await stripeBreakdown([Object.assign({}, course, { quantity: 2 })], { fulfilment: 'ship', postal: 'N6A 1A1' });
  assert.equal(courseCharge.shippingCents, 0);
  assert.equal(courseCharge.shippingTax, 0);
  const courseCart = boot([course]);
  courseCart.cart.add([{ productId: course.id, quantity: 2 }]);
  const coursePage = courseCart.cart.renderPage();
  assertBreakdown(coursePage, courseCharge);
  assert.match(coursePage, /\$0\.00/);
  assert.equal(cents(coursePage, 'shipping'), 0);
  assert.equal(cents(coursePage, 'shipping-hst'), 0);

  const shipped = await stripeBreakdown([Object.assign({}, aed, { quantity: 1 })], { fulfilment: 'ship', postal: 'N6A 1A1' });
  const installed = await stripeBreakdown([Object.assign({}, aed, { quantity: 1 })], { fulfilment: 'install', postal: 'N6A 1A1', installationRequested: true });
  assert.equal(installed.shippingCents, 0);
  assert.equal(installed.shippingTax, 0);
  assert.equal(installed.itemTax, Hst.on(10000));
  assert.notEqual(installed.total, shipped.total);

  const aedCart = boot([aed]);
  aedCart.elements['install-choice'] = { hidden: false };
  aedCart.elements['shipping-rates'] = { innerHTML: 'rates' };
  aedCart.elements['install-postal'] = { value: 'N6A 1A1' };
  aedCart.cart.add([{ productId: aed.id, quantity: 1 }]);
  assertBreakdown(aedCart.cart.renderPage(), shipped);

  aedCart.queries['input[name="fulfilment"]:checked'] = { value: 'install' };
  aedCart.listeners.change[0]({ target: { matches: (selector) => selector === 'input[name="fulfilment"]' } });
  assert.equal(aedCart.elements['shipping-rates'].innerHTML, '');
  assertBreakdown(aedCart.elements['cart-checkout-summary'].innerHTML, installed);
  assertBreakdown(aedCart.cart.renderPage(), installed);

  aedCart.queries['input[name="fulfilment"]:checked'] = { value: 'ship' };
  const ratedXml = '<price-quote><service-code>DOM.EP</service-code><service-name>Expedited Parcel</service-name><base>12.50</base></price-quote><price-quote><service-code>DOM.XP</service-code><service-name>Xpresspost</service-name><base>20.00</base></price-quote>';
  const rated = await stripeBreakdown([Object.assign({}, aed, { quantity: 1, shipping: { weight_kg: 2, length_cm: 30, width_cm: 20, height_cm: 10 } })], {
    fulfilment: 'ship',
    postal: 'N6A1A1',
    shippingService: 'DOM.EP',
    fetchImpl: async () => ({ ok: true, text: async () => ratedXml })
  });
  assert.equal(rated.shippingCents, 1250);
  assert.equal(rated.shippingTax, Hst.on(1250));
  aedCart.queries['input[name="shipping-service"]:checked'] = { value: 'DOM.EP', dataset: { shippingCents: '1250', shippingLabel: 'Expedited Parcel' } };
  aedCart.listeners.change[0]({ target: { matches: (selector) => selector === 'input[name="shipping-service"]' } });
  const selectedPage = aedCart.elements['cart-checkout-summary'].innerHTML;
  assert.match(selectedPage, /Shipping \(Expedited Parcel\)/);
  assertBreakdown(selectedPage, rated);
  assert.equal(cents(aedCart.cart.renderPage(), 'total'), rated.total);

  const plain = verified({ id: 'plain', name: 'Untaxed supply', amount: 5000, quantity: 2, tax_behavior: 'non_taxable', shippable: true, catalogue: 'sos' });
  const plainCharge = await stripeBreakdown([plain], { fulfilment: 'ship' });
  assert.equal(plainCharge.itemTax, 0);
  assert.equal(plainCharge.shippingTax, 0);
  assert.equal(plainCharge.total, 10000 + flat);
  const plainCart = boot([plain]);
  plainCart.cart.add([{ productId: plain.id, quantity: 2 }]);
  const plainPage = plainCart.cart.renderPage();
  assert.equal(cents(plainPage, 'subtotal'), 10000);
  assert.equal(cents(plainPage, 'shipping'), flat);
  assert.equal(cents(plainPage, 'total'), plainCharge.total);
  assert.match(plainPage, /data-shipping-note>Orders of \$20 or more ship at the standard \$19\.99 rate\. Items without weights use this rate\./);
  assert.doesNotMatch(plainPage, /data-summary="item-hst"|data-summary="shipping-hst"/);

  const commerce = fs.readFileSync('lib/commerce.js', 'utf8');
  assert.match(commerce, /summarizeCheckout\(goods/);
  assert.match(commerce, /summary\.total/);
  assert.match(commerce, /summary\.taxCents/);
  assert.match(commerce, /rated\.amountCents/);
  assert.doesNotMatch(commerce, /body\.shippingCents/);
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.indexOf('/checkout-totals.js') < html.indexOf('/quote-cart.js'));
  assert.match(html, /\/lib\/hst\.js/);
  assert.match(html, /\/config\/shipping\.js/);
  assert.match(html, /\/lib\/shipping\.js/);

  const cartLine = fs.readFileSync('app.js', 'utf8').split(/\r?\n/).find((line) => line.startsWith('function cart(){'));
  const legacyContext = {
    cartItems: [{ id: supply.id, productId: supply.id, quantity: 1 }],
    loadCart() {},
    products: () => [supply],
    hero: () => '',
    esc: (value) => String(value),
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2)
  };
  vm.createContext(legacyContext);
  vm.runInContext(['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\n' + cartLine + '\nthis.html = cart();', legacyContext);
  assertBreakdown(legacyContext.html, gloveCharge);

  console.log('Cart summary matches Stripe checkout totals.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
