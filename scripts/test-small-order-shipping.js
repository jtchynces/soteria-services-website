const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Hst = require('../lib/hst');
const { summarizeCheckout } = require('../checkout-totals');
const { quoteShipping } = require('../lib/shipping');
const { shippingCharge, clearRateCache } = require('../lib/canada-post');
const shipping = require('../config/shipping');

const standard = shipping.fulfilment.ship.shippingCents;
const small = shipping.fulfilment.ship.smallOrderCents;
const below = shipping.fulfilment.ship.smallOrderBelowCents;
const smallNote = 'Orders under $20 ship at the $5.99 small-parcel rate.';
const smallWeightNote = smallNote + ' Items without weights use this rate.';
const standardNote = 'Orders of $20 or more ship at the standard $19.99 rate.';
const standardWeightNote = standardNote + ' Items without weights use this rate.';
const runtime = ['lib/hst.js', 'config/shipping.js', 'lib/shipping.js', 'checkout-totals.js', 'quote-cart.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n');

assert.equal(standard, 1999);
assert.equal(small, 599);
assert.equal(below, 2000);
assert.equal(Hst.on(small), 78);
assert.equal(Hst.on(standard), 260);
assert.equal(Math.round(599 * 13 / 100), 78);
assert.equal(Math.round(1999 * 13 / 100), 260);
assert.ok(smallWeightNote.length <= 100);
assert.ok(standardWeightNote.length <= 100);
assert.equal(fs.readFileSync('config/shipping.js', 'utf8').split('1999').length - 1, 1);

function line(id, amount, extra) {
  return Object.assign({
    id: id,
    name: id,
    currency: 'cad',
    enabled: true,
    mode: 'buy_now',
    checkout_verified: true,
    price_verified: true,
    fulfillment_verified: true,
    shipping_verified: true,
    inventory_status: 'in_stock',
    tax_behavior: 'taxable',
    catalogue: 'sos',
    shippable: true,
    quantity: 1,
    amount: amount
  }, extra);
}

function cents(html, key) {
  const match = String(html).match(new RegExp('data-summary="' + key + '" data-cents="(-?\\d+)"'));
  assert.ok(match, 'missing ' + key);
  return Number(match[1]);
}

function boot(catalog) {
  const storage = new Map();
  const document = {
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; }
  };
  const context = {
    document,
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    products: () => catalog,
    AedCatalog: require('../aed-catalog'),
    esc: (value) => String(value || ''),
    hero: () => '',
    money: (value) => '$' + (Number(value) / 100).toFixed(2),
    render() {},
    go() {},
    setMessage() {}
  };
  vm.createContext(context);
  vm.runInContext(runtime + '\nthis.cart = QuoteCart;', context);
  return context.cart;
}

function cartPage(items) {
  const cart = boot(items);
  cart.add(items.map((item) => ({ productId: item.id, quantity: item.quantity })));
  return cart.renderPage();
}

async function flatCharge(items) {
  let calls = 0;
  const rated = await shippingCharge('ship', items, '', {
    fetchImpl() { calls += 1; throw new Error('Canada Post must not be called'); }
  });
  assert.equal(calls, 0);
  const summary = summarizeCheckout(items, {
    fulfilment: 'ship',
    shippingCents: rated.amountCents,
    shippingLabel: rated.serviceName,
    shippingSource: rated.source === 'flat' ? 'flat' : 'selected'
  });
  const quoted = quoteShipping(items, { country: 'CA' });
  const hst = Hst.summarize(items.map((item) => ({ amountCents: item.amount, quantity: item.quantity, taxable: Hst.taxable(item) })), rated.amountCents, 0);
  assert.equal(summary.itemSubtotal, items.reduce((sum, item) => sum + item.amount * item.quantity, 0));
  assert.equal(quoted.amountCents, rated.amountCents);
  assert.equal(summary.shippingCents, rated.amountCents);
  assert.equal(summary.itemTax, hst.itemTax);
  assert.equal(summary.shippingTax, hst.shippingTax);
  assert.equal(summary.taxCents, hst.itemTax + hst.shippingTax);
  assert.equal(summary.total, summary.itemSubtotal + summary.shippingCents + summary.taxCents);
  assert.equal(rated.serviceName, quoted.label);
  assert.equal(summary.shippingNote, quoted.note);
  assert.ok(rated.serviceName.length <= 100);
  const page = cartPage(items);
  assert.equal(cents(page, 'subtotal'), summary.itemSubtotal);
  assert.equal(cents(page, 'shipping'), summary.shippingCents);
  assert.equal(cents(page, 'total'), summary.total);
  if (summary.itemTax > 0) assert.equal(cents(page, 'item-hst'), summary.itemTax);
  if (summary.shippingTax > 0) assert.equal(cents(page, 'shipping-hst'), summary.shippingTax);
  if (summary.shippingNote) assert.match(page, new RegExp('data-shipping-note>' + summary.shippingNote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  return { summary, rated, quoted, page };
}

(async () => {
  for (const key of ['CANADA_POST_API_USERNAME', 'CANADA_POST_API_PASSWORD', 'CANADA_POST_CUSTOMER_NUMBER', 'CANADA_POST_ORIGIN_POSTAL_CODE', 'CANADA_POST_ENV', 'CANADA_POST_CONTRACT_ID', 'STRIPE_SECRET_KEY', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) delete process.env[key];
  clearRateCache();

  const glove = await flatCharge([line('glove', 50)]);
  assert.equal(glove.summary.itemSubtotal, 50);
  assert.equal(glove.summary.shippingCents, small);
  assert.equal(glove.summary.itemTax, 7);
  assert.equal(glove.summary.shippingTax, 78);
  assert.equal(glove.summary.total, 734);
  assert.equal(glove.summary.shippingNote, smallWeightNote);
  assert.match(glove.page, /\$5\.99/);
  assert.match(glove.page, /\$0\.78/);
  assert.match(glove.page, /\$7\.34/);
  assert.doesNotMatch(glove.page, /\$19\.99/);

  const justUnder = await flatCharge([line('bandage', 1999)]);
  assert.equal(justUnder.summary.itemSubtotal, 1999);
  assert.equal(justUnder.summary.shippingCents, small);
  assert.equal(justUnder.summary.shippingTax, Hst.on(small));
  assert.equal(justUnder.summary.itemTax, Hst.on(1999));

  const exact = await flatCharge([line('kit', 2000)]);
  assert.equal(exact.summary.shippingCents, standard);
  assert.equal(exact.summary.shippingTax, Hst.on(standard));
  assert.equal(exact.summary.itemTax, Hst.on(2000));
  assert.equal(exact.summary.shippingNote, standardWeightNote);
  assert.equal(exact.summary.shippingNote.indexOf('Orders of $20 or more'), 0);
  assert.ok(exact.summary.shippingNote.indexOf('without weights') > exact.summary.shippingNote.indexOf('$20 or more'));
  assert.match(exact.rated.serviceName, /^Orders of \$20 or more/);

  const larger = await flatCharge([line('aed', 10000)]);
  assert.equal(larger.summary.shippingCents, standard);
  assert.equal(larger.summary.total, 10000 + standard + Hst.on(10000) + Hst.on(standard));

  const weighedSmall = line('shield', 1630, { shipping: { weight_kg: 0.454, length_cm: 40.64, width_cm: 12.7, height_cm: 2.54 } });
  const weighed = await flatCharge([weighedSmall]);
  assert.equal(weighed.summary.shippingCents, small);
  assert.equal(weighed.summary.shippingNote, smallNote);
  assert.doesNotMatch(weighed.summary.shippingNote, /weight/);

  const weighedLarge = await flatCharge([line('case', 2500, { shipping: { weight_kg: 1.2, length_cm: 30, width_cm: 20, height_cm: 10 } })]);
  assert.equal(weighedLarge.summary.shippingCents, standard);
  assert.equal(weighedLarge.summary.shippingNote, standardNote);
  assert.equal(weighedLarge.summary.shippingNote.indexOf('Orders of $20 or more'), 0);
  assert.doesNotMatch(weighedLarge.summary.shippingNote, /weight/);

  const pair = await flatCharge([line('wipe', 800, { quantity: 2 })]);
  assert.equal(pair.summary.itemSubtotal, 1600);
  assert.equal(pair.summary.shippingCents, small);
  const triple = await flatCharge([line('wipe', 800, { quantity: 3 })]);
  assert.equal(triple.summary.itemSubtotal, 2400);
  assert.equal(triple.summary.shippingCents, standard);
  assert.match(triple.summary.shippingNote, /^Orders of \$20 or more/);

  const stillSmall = await flatCharge([line('gauze', 700), line('tape', 800)]);
  assert.equal(stillSmall.summary.itemSubtotal, 1500);
  assert.equal(stillSmall.summary.shippingCents, small);
  const crosses = await flatCharge([line('gauze', 1200), line('tape', 900)]);
  assert.equal(crosses.summary.itemSubtotal, 2100);
  assert.equal(crosses.summary.shippingCents, standard);
  assert.equal(crosses.summary.itemTax, Hst.on(1200) + Hst.on(900));
  assert.equal(crosses.summary.shippingTax, Hst.on(standard));

  const withCourse = await flatCharge([
    line('glove', 500),
    line('course', 1000, { shippable: false, catalogue: '', category: 'Online Courses' })
  ]);
  assert.equal(withCourse.summary.itemSubtotal, 1500);
  assert.equal(withCourse.summary.shippingCents, small);
  const coursePushesOver = await flatCharge([
    line('glove', 500),
    line('course', 2000, { shippable: false, catalogue: '', category: 'Online Courses' })
  ]);
  assert.equal(coursePushesOver.summary.itemSubtotal, 2500);
  assert.equal(coursePushesOver.summary.shippingCents, standard);
  assert.match(coursePushesOver.summary.shippingNote, /^Orders of \$20 or more ship at the standard \$19\.99 rate\./);

  const courseOnly = summarizeCheckout([line('course', 3000, { shippable: false, catalogue: '' })]);
  assert.equal(courseOnly.shippingCents, 0);
  assert.equal(courseOnly.shippingTax, 0);
  assert.equal(courseOnly.shippingNote, '');

  const splitLines = await flatCharge([line('one', 333), line('two', 333)]);
  assert.equal(splitLines.summary.itemSubtotal, 666);
  assert.equal(splitLines.summary.shippingCents, small);
  assert.equal(Hst.on(333), 43);
  assert.equal(splitLines.summary.itemTax, 86);
  assert.notEqual(splitLines.summary.itemTax, Hst.on(666));
  assert.equal(splitLines.summary.shippingTax, 78);
  assert.equal(splitLines.summary.total, 666 + 599 + 86 + 78);

  const untaxed = await flatCharge([line('plain', 1500, { tax_behavior: 'non_taxable' })]);
  assert.equal(untaxed.summary.shippingCents, small);
  assert.equal(untaxed.summary.itemTax, 0);
  assert.equal(untaxed.summary.shippingTax, 0);
  assert.equal(untaxed.summary.total, 1500 + small);
  assert.doesNotMatch(untaxed.page, /data-summary="item-hst"|data-summary="shipping-hst"/);

  const mixedTax = await flatCharge([
    line('taxed', 400),
    line('untaxed', 400, { tax_behavior: 'non_taxable' })
  ]);
  assert.equal(mixedTax.summary.itemSubtotal, 800);
  assert.equal(mixedTax.summary.shippingCents, small);
  assert.equal(mixedTax.summary.itemTax, Hst.on(400));
  assert.equal(Hst.on(400), 52);
  assert.equal(mixedTax.summary.shippingTax, 78);
  assert.equal(mixedTax.summary.total, 800 + 599 + 52 + 78);

  const mixedTaxLarge = await flatCharge([
    line('taxed', 1500),
    line('untaxed', 1000, { tax_behavior: 'non_taxable' })
  ]);
  assert.equal(mixedTaxLarge.summary.shippingCents, standard);
  assert.equal(mixedTaxLarge.summary.itemTax, Hst.on(1500));
  assert.equal(mixedTaxLarge.summary.shippingTax, Hst.on(standard));
  assert.equal(mixedTaxLarge.summary.total, 2500 + standard + Hst.on(1500) + Hst.on(standard));
  assert.match(mixedTaxLarge.summary.shippingNote, /^Orders of \$20 or more/);

  const installed = summarizeCheckout([line('mini-aed', 500, { installation_group: 'aed' })], { fulfilment: 'install' });
  assert.equal(installed.shippingCents, 0);
  assert.equal(installed.shippingTax, 0);
  assert.equal(installed.shippingNote, '');
  assert.equal(installed.itemTax, Hst.on(500));

  const unpriced = quoteShipping([{ catalogue: 'aed', shippable: true, quantity: 1, shipping: {} }], { country: 'CA' });
  assert.equal(unpriced.amountCents, standard);
  assert.equal(unpriced.label, 'Canada shipping (placeholder flat rate)');
  assert.equal(unpriced.note, 'Standard shipping is $' + (standard / 100).toFixed(2) + '.');
  assert.doesNotMatch(unpriced.note + shipping.rules.map((rule) => rule.description).join(' '), /SOS|sostor|supplier/i);

  process.env.CANADA_POST_API_USERNAME = 'user';
  process.env.CANADA_POST_API_PASSWORD = 'secret';
  process.env.CANADA_POST_CUSTOMER_NUMBER = '000111';
  process.env.CANADA_POST_ORIGIN_POSTAL_CODE = 'N7L3Y5';
  clearRateCache();
  let liveCalls = 0;
  const live = await shippingCharge('ship', [weighedSmall], 'N6A1A1', {
    fetchImpl: async () => { liveCalls += 1; return { ok: true, text: async () => '<price-quote><service-code>DOM.EP</service-code><service-name>Expedited Parcel</service-name><base>8.50</base></price-quote>' }; }
  });
  assert.equal(liveCalls, 1);
  assert.equal(live.source, 'canada-post');
  assert.equal(live.amountCents, 850);
  const liveSummary = summarizeCheckout([weighedSmall], { fulfilment: 'ship', shippingCents: live.amountCents, shippingLabel: live.serviceName, shippingSource: 'selected' });
  assert.equal(liveSummary.shippingCents, 850);
  assert.equal(liveSummary.shippingTax, Hst.on(850));
  assert.equal(liveSummary.shippingNote, '');
  assert.notEqual(liveSummary.total, weighed.summary.total);

  clearRateCache();
  const down = await shippingCharge('ship', [weighedSmall], 'N6A1A1', { fetchImpl: async () => ({ ok: false, text: async () => '' }) });
  assert.equal(down.source, 'flat');
  assert.equal(down.amountCents, small);
  assert.match(down.serviceName, /^Orders under \$20/);

  const commerce = fs.readFileSync('lib/commerce.js', 'utf8');
  assert.match(commerce, /const shipCents = rated\.amountCents/);
  assert.match(commerce, /summarizeCheckout\(goods, \{ fulfilment: fulfilment\.choice, shippingCents: shipCents/);
  assert.match(commerce, /shippingSource: rated\.source === 'flat' \? 'flat' : 'selected'/);
  assert.match(commerce, /unit_amount: summary\.taxCents/);
  assert.match(commerce, /fixed_amount: \{ amount: shipCents, currency: 'cad' \}/);
  assert.match(commerce, /display_name: String\(rated\.serviceName/);
  assert.doesNotMatch(commerce, /body\.shippingCents|sk_live_|supabase\.co/);
  const session = {
    hstLineCents: glove.summary.taxCents,
    shippingOptionCents: glove.rated.amountCents,
    displayName: glove.rated.serviceName.slice(0, 100)
  };
  assert.equal(session.hstLineCents, 7 + 78);
  assert.equal(session.shippingOptionCents, small);
  assert.equal(session.displayName, smallWeightNote);
  const largeSessionName = exact.rated.serviceName.slice(0, 100);
  assert.equal(largeSessionName.indexOf('Orders of $20 or more'), 0);
  assert.ok(largeSessionName.indexOf('without weights') > 0);

  console.log('Small-order shipping tier matches the cart and Stripe totals.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
