const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_local';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local';

const CatalogueSections = require('../catalogue-sections');
const ProductSlugs = require('../lib/product-slugs');
const {
  FEED_PATH,
  PRODUCTS_FEED_PATH,
  GOOGLE_PRODUCT_CATEGORY,
  KIT_GOOGLE_PRODUCT_CATEGORY,
  cleanText,
  includedInFeed,
  availabilityOf,
  manufacturerPart,
  buildMerchantFeed,
  buildProductsFeed,
  shippingOffer,
  writeMerchantFeed,
  writeProductsFeed
} = require('../lib/merchant-feed');
const shippingConfig = require('../config/shipping');
const { quoteShipping } = require('../lib/shipping');
const { publicProducts, buildSitemapXml } = require('./generate-sitemap');

const SUPPLIER = /sostor\.com|SOS Emergency Response Technologies|SOS Technologies|\bSOSTOR\b|\bsostor\b|supplied through/i;
const INCLUDED_SLUGS = [
  'cardiac-science-g5-semi-or-automatic',
  'defibtech-lifeline',
  'defibtech-lifeline-package',
  'defibtech-view-package',
  'lifeline-view',
  'mediana-hearton-a16',
  'philips-frx',
  'philips-onsite',
  'stryker-cr2-auto-eng-french-wifi',
  'zoll-aed-3',
  'zoll-aed-plus'
];
const INCLUDED_KIT_SLUGS = [
  'biohazard-spill-clean-up-kit',
  'burn-electrical',
  'bus-csa-d250-d409-02-36-unit-metal-box',
  'bus-csa-d250-d409-02-36-unit-plastic-box',
  'emergency-kit',
  'federal-marine-type-c-36-unit-plastic-box',
  'manitoba-25-workers-plastic-box',
  'marine-recreational-boating-deluxe',
  'office-kit-deluxe',
  'ont-regulation-2-nylon-1st-aid-kit',
  'ont-sec-10-6-first-aid-kit-16-200-metal',
  'ontario-pool-spa-kit',
  'ontario-restaurant-food-processing-standard',
  'restaurant-deluxe-1st-aid-kit',
  'sports-deluxe-16-unit-plastic-box',
  'water-jel-emergency-burn-kit-iv',
  'water-sports-i-plastic-waterproof-case'
];
const EXCLUDED_KIT_SLUGS = [
  'nylon-soft-pack-belt-large',
  'plastic-box-10-unit-8-1-2-x-5-3-8-x-3-1-8',
  'first-aid-kit-inspection-tags-5-package',
  'sign-first-aid-kit',
  'security-seals-25-pack',
  'cpr-barrierpocket-mask-in-hard-case',
  'athletic-standard-kit-refill',
  'bleeding-shock-birth-replacement-pack',
  'hikers-pouch-empty',
  'trauma-bag-insert-red-bleeding',
  '1st-aid-container',
  'athletic-standard-utility-box-plastic-medium',
  'trauma-crisis-standard-nylon-small'
];
const QUOTE_SENTENCE = /Contact Soteria for a quotation and configuration details/i;
const AEDS_XML_SHA256 = 'a9ebe09cb32a80bd4fd2059ac69748335b1003d995c7cba1ff672a376cb7a588';

function unescapeXml(value) {
  return String(value)
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function assertWellFormed(xml) {
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  const withoutDecl = xml.replace(/<\?xml[^?]*\?>/, '');
  assert.equal((withoutDecl.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i) || []).length, 0);
  const tokens = withoutDecl.match(/<\/?[^>]+>/g) || [];
  const stack = [];
  for (const token of tokens) {
    if (token.startsWith('<?') || token.startsWith('<!')) continue;
    if (token.endsWith('/>')) continue;
    const name = token.slice(1).replace(/^\//, '').replace(/[\s/>].*$/, '');
    assert.match(name, /^[A-Za-z0-9:._-]+$/);
    if (token.startsWith('</')) {
      assert.equal(stack.pop(), name);
    } else {
      stack.push(name);
    }
  }
  assert.deepEqual(stack, []);
}

function fieldMap(block) {
  const fields = {};
  const extras = [];
  for (const match of block.matchAll(/<(g:[a-z_]+|[a-z_]+)>([\s\S]*?)<\/\1>/g)) {
    const name = match[1].replace(/^g:/, '');
    const value = unescapeXml(match[2]);
    if (name === 'additional_image_link') extras.push(value);
    else if (name === 'shipping') fields.shipping_xml = value;
    else if (fields[name] === undefined) fields[name] = value;
    else assert.equal(fields[name], value, name);
  }
  fields.additional_image_link = extras;
  return fields;
}

function shippingFrom(block) {
  const blocks = [...block.matchAll(/<g:shipping>([\s\S]*?)<\/g:shipping>/g)];
  assert.equal(blocks.length, 1);
  const inner = blocks[0][1];
  const read = (name) => {
    const match = inner.match(new RegExp('<g:' + name + '>([\\s\\S]*?)</g:' + name + '>'));
    assert.ok(match, 'g:' + name);
    return unescapeXml(match[1].trim());
  };
  return { country: read('country'), service: read('service'), price: read('price') };
}

function feedItems(xml) {
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
  return blocks.map((block) => {
    const fields = fieldMap(block);
    fields.shipping = shippingFrom(block);
    return fields;
  });
}

function expectedShipping(product) {
  const line = {
    catalogue: product.catalogue || 'aed',
    shippable: product.shippable !== false,
    amount: Number(product.amount) || 0,
    quantity: 1,
    shipping: product.shipping || {}
  };
  const quoted = quoteShipping([line], { country: shippingConfig.country });
  assert.equal(quoted.status, 'priced');
  const price = (quoted.amountCents / 100).toFixed(2) + ' ' + String(shippingConfig.currency || 'cad').toUpperCase();
  const offer = shippingOffer(product);
  assert.equal(offer.country, String(shippingConfig.country).toUpperCase());
  assert.equal(offer.service, 'Standard');
  assert.equal(offer.price, price);
  assert.equal(offer.amountCents, quoted.amountCents);
  return offer;
}

function pageSource() {
  const lines = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8').split(/\r?\n/);
  return ['function productPriceMarkup(', 'function onlineUnknown(', 'function availabilityMarkup(', 'function stockPill('].map((prefix) => {
    const line = lines.find((entry) => entry.startsWith(prefix));
    assert.ok(line, prefix);
    return line;
  }).join('\n');
}

function renderPageBits(product) {
  const context = {
    CatalogueSections,
    product,
    esc: (value) => String(value || ''),
    money: (cents) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format((Number(cents) || 0) / 100)
  };
  vm.createContext(context);
  vm.runInContext(pageSource() + '\nthis.priceHtml = productPriceMarkup(product); this.stock = stockPill(product); this.note = availabilityMarkup(product);', context);
  return context;
}

function shownDollars(priceHtml) {
  const match = String(priceHtml).match(/<strong>([^<]+)<\/strong>/);
  assert.ok(match, priceHtml);
  const number = match[1].replace(/[^\d.]/g, '');
  assert.match(number, /^\d+\.\d{2}$/);
  return number;
}

function unit(overrides) {
  return {
    id: 'fixture-aed',
    name: 'Philips HeartStart Fixture',
    category: 'AED Devices',
    category_id: 'aed-devices',
    description: 'An AED unit.',
    amount: 10000,
    currency: 'cad',
    price_verified: true,
    mode: 'buy_now',
    inventory_status: 'in_stock',
    stock_label: 'In stock',
    image: 'https://cdn.shopify.com/s/files/1/example/aed.jpg',
    part_number: 'FIXTURE-1',
    brand: 'Philips',
    enabled: true,
    ...overrides
  };
}

(async () => {
  assert.equal(FEED_PATH, '/merchant/aeds.xml');
  assert.equal(PRODUCTS_FEED_PATH, '/merchant/products.xml');
  assert.equal(GOOGLE_PRODUCT_CATEGORY, '3230');
  assert.equal(KIT_GOOGLE_PRODUCT_CATEGORY, '510');
  assert.equal(cleanText('<p>AED from SOS Emergency Response Technologies at https://www.sostor.com/aed. SOSTOR supplied through SOS Technologies.</p>'), 'AED from at.');
  assert.doesNotMatch(cleanText('See sostor and sostor.com'), SUPPLIER);
  assert.equal(cleanText('<b>HeartStart</b> &amp; pads'), 'HeartStart & pads');
  assert.equal(manufacturerPart({ part_number: 'G5S-90C or G5A-90C' }), '');
  assert.equal(manufacturerPart({ part_number: '861304 R01 (w/case & 2 sets of pads)' }), '861304 R01');
  assert.equal(manufacturerPart({ part_number: 'ZOLL AED PLUS' }), 'ZOLL AED PLUS');

  const quotedStock = unit({
    id: 'fixture-quote-required',
    inventory_status: 'quote_required',
    stock_label: 'In stock',
    part_number: 'QUOTE-REQ'
  });
  assert.equal(CatalogueSections.productActionKind(quotedStock), 'cart');
  assert.equal(availabilityOf(quotedStock), 'in_stock');
  const quotedPage = renderPageBits(quotedStock);
  assert.match(quotedPage.priceHtml, /<strong>/);
  assert.match(quotedPage.stock, /In stock/);
  assert.equal(quotedPage.note, '');

  const unknown = unit({
    id: 'fixture-unknown',
    inventory_status: 'availability_unknown',
    stock_label: "Availability confirmed after order; we'll contact you if there's a delay.",
    part_number: 'UNKNOWN-1'
  });
  assert.equal(CatalogueSections.productActionKind(unknown), 'cart');
  assert.equal(availabilityOf(unknown), 'in_stock');
  assert.match(renderPageBits(unknown).note, /Availability confirmed after order/);

  const outOfStock = unit({
    id: 'fixture-out',
    inventory_status: 'out_of_stock',
    stock_label: 'Out of stock',
    part_number: 'OUT-1'
  });
  assert.equal(CatalogueSections.knownOutOfStock(outOfStock), true);
  assert.equal(CatalogueSections.productActionKind(outOfStock), 'quote');
  assert.equal(includedInFeed(outOfStock), true);
  assert.equal(availabilityOf(outOfStock), 'out_of_stock');
  const outFeed = buildMerchantFeed([outOfStock]);
  assert.equal(outFeed.items.length, 1);
  assert.equal(outFeed.items[0].availability, 'out_of_stock');
  assert.equal(outFeed.items[0].price, '100.00 CAD');

  const hiddenPrice = unit({
    id: 'sos-aed-99512-000730',
    name: 'Stryker CR2, Semi-Auto, Eng/French WIFI',
    part_number: '99512-000730',
    amount: 239500,
    price_verified: false,
    mode: 'request_quote',
    inventory_status: 'availability_unknown'
  });
  assert.equal(includedInFeed(hiddenPrice), false);
  assert.equal(CatalogueSections.productActionKind(hiddenPrice), 'quote');
  assert.match(renderPageBits(hiddenPrice).priceHtml, /Price on request/);

  const carryBag = unit({
    id: 'sos-aed-a0565',
    name: 'Mediana Carry Bag',
    category: 'AED Accessories',
    category_id: 'aed-accessories',
    part_number: 'A0565',
    amount: 8950
  });
  const trainer = unit({
    id: 'sos-web-11250-000075',
    name: 'Lifepak CR+ Trainer',
    category: 'Physio AED',
    part_number: '11250-000075',
    amount: 0,
    price_verified: false,
    mode: 'request_quote'
  });
  assert.equal(includedInFeed(carryBag), false);
  assert.equal(includedInFeed(trainer), false);

  const compound = unit({
    id: 'fixture-g5',
    name: 'Cardiac Science G5 Semi or Automatic',
    brand: 'Cardiac Science',
    part_number: 'G5S-90C or G5A-90C',
    amount: 228000,
    image: '/assets/placeholders/aed.svg',
    image_placeholder: 'aed'
  });
  const compoundFeed = buildMerchantFeed([compound]);
  assert.equal(compoundFeed.items[0].mpn, '');
  assert.equal(compoundFeed.items[0].identifier_exists, 'no');
  assert.equal(compoundFeed.items[0].brand, 'Cardiac Science');
  assert.equal(compoundFeed.items[0].gtin, '');
  assert.doesNotMatch(compoundFeed.xml, /<g:mpn>/);
  assert.match(compoundFeed.xml, /<g:identifier_exists>no<\/g:identifier_exists>/);
  assert.match(compoundFeed.xml, /<g:brand>Cardiac Science<\/g:brand>/);

  const products = await publicProducts();
  ProductSlugs.use(products);
  const live = buildMerchantFeed(products);
  assertWellFormed(live.xml);
  assert.match(live.xml, /<rss version="2\.0" xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0">/);
  assert.doesNotMatch(live.xml, SUPPLIER);
  assert.doesNotMatch(unescapeXml(live.xml), SUPPLIER);

  const items = feedItems(live.xml);
  assert.equal(items.length, INCLUDED_SLUGS.length);
  assert.deepEqual(items.map((item) => item.id).sort(), INCLUDED_SLUGS.slice().sort());
  assert.equal(live.included.length, 11);
  const bySlug = new Map(items.map((item) => [item.id, item]));
  const byId = new Map(products.map((product) => [product.id, product]));

  for (const product of live.included) {
    const slug = ProductSlugs.publicSlug(product);
    const item = bySlug.get(slug);
    assert.ok(item, slug);
    const page = renderPageBits(product);
    const dollars = shownDollars(page.priceHtml);
    assert.equal(item.price, dollars + ' CAD');
    assert.equal(item.price, (product.amount / 100).toFixed(2) + ' CAD');
    const withTax = ((product.amount + Math.round(product.amount * 13 / 100)) / 100).toFixed(2);
    assert.notEqual(item.price, withTax + ' CAD');
    const shipping = expectedShipping(product);
    assert.deepEqual(item.shipping, { country: String(shippingConfig.country).toUpperCase(), service: 'Standard', price: shipping.price });
    assert.equal(item.shipping.country, String(shippingConfig.country).toUpperCase());
    assert.equal(shipping.amountCents, shippingConfig.fulfilment.ship.shippingCents);
    assert.equal(item.shipping.price, (shippingConfig.fulfilment.ship.shippingCents / 100).toFixed(2) + ' CAD');
    const taxedShipping = ((shipping.amountCents + Math.round(shipping.amountCents * 13 / 100)) / 100).toFixed(2);
    assert.notEqual(item.shipping.price, taxedShipping + ' CAD');
    const kg = Number(product.shipping && product.shipping.weight_kg);
    const lb = Number(product.shipping && product.shipping.weight_lbs);
    if (kg > 0 || lb > 0) assert.match(item.shipping_weight, /^(?:\d+(?:\.\d+)?) (?:kg|lb)$/);
    else assert.equal(item.shipping_weight, undefined);
    assert.equal(item.title, cleanText(product.name));
    assert.equal(item.description.length > 0, true);
    assert.doesNotMatch(item.title + ' ' + item.description, /<[^>]+>/);
    assert.equal(item.link, 'https://www.soteriaservices.net/products/' + slug);
    assert.doesNotMatch(item.link, /sos-/);
    assert.doesNotMatch(item.id, /^sos-/);
    assert.match(item.image_link, /^https:\/\//);
    assert.equal(item.additional_image_link.every((url) => /^https:\/\//.test(url) && url !== item.image_link), true);
    assert.equal(item.availability, availabilityOf(product));
    assert.equal(item.condition, 'new');
    assert.equal(item.google_product_category, '3230');
    assert.equal(item.product_type, product.category);
    assert.ok(item.product_type === 'AED Sales' || item.product_type === 'AED Devices');
    assert.equal(CatalogueSections.productActionKind(product), 'cart');
    assert.equal(product.mode, 'buy_now');
    assert.equal(product.price_verified, true);
    assert.ok(product.amount > 0);
    if (product.inventory_status === 'quote_required') {
      assert.equal(item.availability, 'in_stock');
      assert.match(page.stock, /In stock/);
    }
    if (String(product.inventory_status) === 'availability_unknown') {
      assert.equal(item.availability, 'in_stock');
      assert.match(page.note, /Availability confirmed after order/);
    }
    const button = CatalogueSections.productAction(product, (value) => String(value || ''), () => '/request-quote');
    assert.match(button, /Add to Cart/);
  }

  const g5 = bySlug.get('cardiac-science-g5-semi-or-automatic');
  assert.equal(g5.mpn, undefined);
  assert.equal(g5.identifier_exists, 'no');
  assert.equal(g5.brand, 'Cardiac Science');
  assert.equal(g5.image_link, 'https://www.soteriaservices.net/assets/products/cardiac-science-powerheart-g5.jpg');
  assert.equal(g5.price, '2280.00 CAD');
  assert.equal(g5.shipping.price, '19.99 CAD');
  assert.equal(g5.shipping_weight, undefined);
  assert.ok(live.warnings.some((warning) => /cardiac-science-g5/.test(warning) && /part number/.test(warning)));
  assert.equal(live.warnings.some((warning) => /cardiac-science-g5/.test(warning) && /placeholder/.test(warning)), false);

  const zoll = bySlug.get('zoll-aed-plus');
  const zollProduct = byId.get('sos-zoll-aed-plus');
  assert.equal(zoll.price, '2265.00 CAD');
  assert.equal(zoll.mpn, 'ZOLL AED PLUS');
  assert.equal(zoll.brand, 'ZOLL');
  assert.equal(zoll.availability, 'in_stock');
  assert.equal(zoll.product_type, 'AED Sales');
  assert.equal(zollProduct.inventory_status, 'quote_required');
  assert.equal(zoll.identifier_exists, undefined);
  assert.match(zoll.image_link, /^https:\/\/cdn\.shopify\.com\//);

  assert.equal(bySlug.get('philips-frx').mpn, '861304 R01');
  assert.equal(bySlug.get('philips-onsite').mpn, 'M5066A C01');
  assert.equal(bySlug.get('defibtech-lifeline').brand, 'Defibtech');
  assert.equal(bySlug.get('defibtech-lifeline').image_link, 'https://www.soteriaservices.net/assets/products/defibtech-lifeline-aed.jpg');
  assert.equal(bySlug.get('defibtech-lifeline-package').image_link, 'https://www.soteriaservices.net/assets/products/defibtech-lifeline-aed.jpg');
  assert.equal(bySlug.get('lifeline-view').image_link, 'https://www.soteriaservices.net/assets/products/defibtech-lifeline-view-aed.jpg');
  assert.equal(bySlug.get('defibtech-view-package').image_link, 'https://www.soteriaservices.net/assets/products/defibtech-lifeline-view-aed.jpg');
  assert.equal(bySlug.get('philips-frx').image_link, 'https://www.soteriaservices.net/assets/products/philips-heartstart-frx.jpg');
  assert.doesNotMatch(live.xml, /\/products\/deposit|\/products\/travel-expense|\/products\/discount-of-5|861304_1\.jpg|products\/Lifeline\.jpg|products\/view\.jpg/);
  assert.equal(bySlug.get('mediana-hearton-a16').price, '1779.99 CAD');

  const requestParts = live.requestQuote.map((product) => String(product.part_number).replace(/\s*\(.*$/, '').trim()).sort();
  assert.deepEqual(requestParts, ['99512-000730', 'M5066A R01']);
  for (const product of live.requestQuote) {
    assert.equal(product.mode, 'request_quote');
    assert.equal(product.price_verified, false);
    assert.match(renderPageBits(product).priceHtml, /Price on request/);
    assert.match(CatalogueSections.productAction(product, (value) => String(value || '')), /Request a Quote/);
    assert.equal(bySlug.has(ProductSlugs.publicSlug(product)), false);
  }
  const noPriceParts = live.noPrice.map((product) => product.part_number).sort();
  assert.deepEqual(noPriceParts, ['99425-000025', 'LP1000']);
  assert.ok(live.noPrice.every((product) => product.mode === 'request_quote' && !(Number(product.amount) > 0)));
  const borderlineParts = live.borderline.map((product) => product.part_number);
  assert.ok(borderlineParts.includes('A0565'));
  assert.ok(borderlineParts.includes('11250-000075'));
  assert.equal(live.borderline.some((product) => product.category_id === 'prestan-aed-trainers'), true);
  assert.equal(items.some((item) => /carry bag|trainer|pads|battery/i.test(item.title)), false);

  const robots = fs.readFileSync(path.join(__dirname, '..', 'robots.txt'), 'utf8');
  assert.doesNotMatch(robots, /^Disallow:\s*\/merchant/m);
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m);
  const sitemap = buildSitemapXml(products, '2026-12-09');
  assert.doesNotMatch(sitemap, /\/merchant\//);
  const buildSource = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build-static.js'), 'utf8');
  assert.match(buildSource, /writeMerchantFeed/);
  assert.match(buildSource, /writeProductsFeed/);
  assert.match(buildSource, /merchant['",\s/\\]+aeds\.xml/);
  assert.match(buildSource, /merchant['",\s/\\]+products\.xml/);

  const small = unit({
    id: 'fixture-small-aed',
    name: 'Small AED',
    part_number: 'SMALL-1',
    amount: 1500,
    catalogue: 'aed',
    shippable: true,
    shipping: {}
  });
  const smallFeed = buildMerchantFeed([small]);
  const smallItem = feedItems(smallFeed.xml)[0];
  assert.equal(smallItem.shipping.price, '5.99 CAD');
  assert.equal(smallItem.shipping.price, expectedShipping(small).price);
  assert.equal(smallItem.shipping_weight, undefined);
  assert.doesNotMatch(smallFeed.xml, /<g:shipping_weight>/);

  const weighed = unit({
    id: 'fixture-weighed-aed',
    name: 'Weighed AED',
    part_number: 'WEIGH-1',
    amount: 10000,
    catalogue: 'aed',
    shippable: true,
    shipping: { weight_kg: 2.6, weight_lbs: 5.7 }
  });
  const weighedFeed = buildMerchantFeed([weighed]);
  const weighedItem = feedItems(weighedFeed.xml)[0];
  assert.equal(weighedItem.shipping.price, '19.99 CAD');
  assert.equal(weighedItem.shipping_weight, '2.6 kg');
  assert.match(weighedFeed.xml, /<g:shipping_weight>2\.6 kg<\/g:shipping_weight>/);
  const poundsOnly = unit({
    id: 'fixture-pounds-aed',
    name: 'Pounds AED',
    part_number: 'LB-1',
    amount: 10000,
    catalogue: 'aed',
    shippable: true,
    shipping: { weight_lbs: 5 }
  });
  assert.equal(feedItems(buildMerchantFeed([poundsOnly]).xml)[0].shipping_weight, '5 lb');
  const zeroWeight = unit({
    id: 'fixture-zero-weight',
    name: 'Zero Weight AED',
    part_number: 'ZERO-1',
    amount: 10000,
    catalogue: 'aed',
    shippable: true,
    shipping: { weight_kg: 0, weight_lbs: 0 }
  });
  assert.equal(feedItems(buildMerchantFeed([zeroWeight]).xml)[0].shipping_weight, undefined);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'aed-feed-'));
  const written = writeMerchantFeed(path.join(directory, 'merchant', 'aeds.xml'), products);
  assert.equal(fs.readFileSync(path.join(directory, 'merchant', 'aeds.xml'), 'utf8'), written.xml);
  assert.equal(written.xml, live.xml);
  assert.equal(require('node:crypto').createHash('sha256').update(live.xml).digest('hex'), AEDS_XML_SHA256);

  const productsFeed = buildProductsFeed(products);
  assertWellFormed(productsFeed.xml);
  assert.match(productsFeed.xml, /<rss version="2\.0" xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0">/);
  assert.match(productsFeed.xml, /<title>Soteria Services products<\/title>/);
  assert.match(productsFeed.xml, /Prices are in Canadian dollars before HST/);
  assert.doesNotMatch(productsFeed.xml, /sostor|SOS Emergency|Emergency Response Technologies/i);
  assert.doesNotMatch(unescapeXml(productsFeed.xml), /sostor|SOS Emergency|Emergency Response Technologies/i);
  assert.doesNotMatch(productsFeed.xml, QUOTE_SENTENCE);
  const productItems = feedItems(productsFeed.xml);
  const productBySlug = new Map(productItems.map((item) => [item.id, item]));
  assert.equal(productsFeed.aeds.length, 11);
  assert.equal(productsFeed.kits.length, INCLUDED_KIT_SLUGS.length);
  assert.equal(productItems.length, INCLUDED_SLUGS.length + INCLUDED_KIT_SLUGS.length);
  assert.deepEqual(productItems.map((item) => item.id).sort(), INCLUDED_SLUGS.concat(INCLUDED_KIT_SLUGS).slice().sort());
  for (const slug of INCLUDED_SLUGS) {
    const item = productBySlug.get(slug);
    const aedItem = bySlug.get(slug);
    assert.ok(item, slug);
    assert.equal(item.google_product_category, '3230');
    assert.equal(item.price, aedItem.price);
    assert.equal(item.link, aedItem.link);
    assert.equal(item.image_link, aedItem.image_link);
    assert.doesNotMatch(item.description, QUOTE_SENTENCE);
  }
  assert.match(bySlug.get('zoll-aed-plus').description, QUOTE_SENTENCE);
  assert.equal(productBySlug.get('zoll-aed-plus').description, "An AED from ZOLL. What's included: 1 AED, 1 set of pads, a battery, a prep kit, and the manufacturer warranty.");
  assert.equal(productBySlug.get('defibtech-lifeline').description.includes("What's included:"), true);
  for (const slug of EXCLUDED_KIT_SLUGS) assert.equal(productBySlug.has(slug), false, slug);
  assert.equal(productItems.some((item) => /refill|replacement pack|empty|insert|container|inspection tags|security seals|cpr.+mask|sign,/i.test(item.title)), false);
  assert.equal(productItems.some((item) => /\/assets\/placeholders\/|\/logos\/|\.svg(?:$|\?)/i.test(item.image_link)), false);
  for (const product of productsFeed.kits) {
    const slug = ProductSlugs.publicSlug(product);
    const item = productBySlug.get(slug);
    assert.ok(item, slug);
    assert.equal(product.category, 'First Aid Kits & Refills');
    assert.equal(item.link, 'https://www.soteriaservices.net/products/' + slug);
    assert.equal(item.google_product_category, '510');
    assert.equal(item.product_type, 'First Aid Kits & Refills');
    assert.equal(item.condition, 'new');
    assert.equal(item.price, (product.amount / 100).toFixed(2) + ' CAD');
    assert.equal(item.availability, availabilityOf(product));
    assert.equal(item.mpn, undefined);
    if (!item.brand && !item.gtin) assert.equal(item.identifier_exists, 'no');
    else assert.equal(item.identifier_exists, undefined);
    assert.equal(product.image_placeholder || '', '');
    assert.ok(Number(product.image_width) >= 500 && Number(product.image_height) >= 500, slug);
    assert.doesNotMatch(item.image_link, /\/assets\/placeholders\/|\/logos\/|\.svg(?:$|\?)/i);
    const shipping = expectedShipping(product);
    assert.deepEqual(item.shipping, { country: 'CA', service: 'Standard', price: shipping.price });
    if (product.amount < 2000) assert.equal(item.shipping.price, '5.99 CAD');
    else assert.equal(item.shipping.price, '19.99 CAD');
    const cleaned = cleanText(product.description);
    if (/^Qty Units Product Name:?\s*/i.test(cleaned)) {
      assert.match(item.description, new RegExp('^' + item.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\. Contents: '));
      assert.doesNotMatch(item.description, /^Qty Units Product Name/i);
    }
  }
  assert.equal(productBySlug.get('biohazard-spill-clean-up-kit').shipping.price, '5.99 CAD');
  assert.equal(productBySlug.get('burn-electrical').shipping.price, '5.99 CAD');
  assert.equal(productBySlug.get('office-kit-deluxe').shipping.price, '19.99 CAD');
  assert.equal(productBySlug.get('water-jel-emergency-burn-kit-iv').brand, 'WATER-JEL');
  assert.equal(productBySlug.get('water-jel-emergency-burn-kit-iv').identifier_exists, undefined);
  assert.match(productBySlug.get('sports-deluxe-16-unit-plastic-box').description, /^Sports Deluxe, 16 Unit, Plastic Box\. Contents: /);
  assert.ok(productsFeed.warnings.some((warning) => /athletic-standard-utility-box-plastic-medium/.test(warning) && /placeholder/.test(warning)));
  assert.ok(productsFeed.warnings.some((warning) => /office-1st-aid-kit/.test(warning) && /under 500px/.test(warning)));
  assert.equal(productsFeed.skippedKits.every((entry) => entry.reason), true);

  const writtenProducts = writeProductsFeed(path.join(directory, 'merchant', 'products.xml'), products);
  assert.equal(fs.readFileSync(path.join(directory, 'merchant', 'products.xml'), 'utf8'), writtenProducts.xml);
  assert.equal(writtenProducts.xml, productsFeed.xml);
  const rewrittenAeds = writeMerchantFeed(path.join(directory, 'merchant', 'aeds.xml'), products);
  assert.equal(rewrittenAeds.xml, live.xml);
  assert.equal(fs.readFileSync(path.join(directory, 'merchant', 'aeds.xml'), 'utf8'), live.xml);

  delete process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT;
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.VITE_STRIPE_PUBLISHABLE_KEY;
  const withoutCheckoutProducts = await publicProducts();
  const withoutCheckout = buildMerchantFeed(withoutCheckoutProducts);
  assert.deepEqual(withoutCheckout.items.map((item) => item.id).sort(), INCLUDED_SLUGS.slice().sort());
  assert.ok(withoutCheckout.included.every((product) => product.mode === 'request_quote' && CatalogueSections.productActionKind(product) === 'cart'));
  assert.equal(withoutCheckout.xml, live.xml);
  const withoutCheckoutFeed = buildProductsFeed(withoutCheckoutProducts);
  assert.deepEqual(withoutCheckoutFeed.items.map((item) => item.id).sort(), INCLUDED_SLUGS.concat(INCLUDED_KIT_SLUGS).slice().sort());
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
