// Google Merchant Center feeds (RSS 2.0, g: namespace).
// /merchant/aeds.xml stays the live AED-only source. /merchant/products.xml
// adds eligible first aid kits beside those same AED units.
// Built from the same public catalogue as the sitemap and prerendered product pages.
// Each item carries the checkout flat shipping tier. A carrier quote needs a
// destination, so it is not written here. Prices stay before tax.

const fs = require('fs');
const path = require('path');
const CatalogueSections = require('../catalogue-sections');
const ProductSlugs = require('./product-slugs');
const StructuredData = require('./structured-data');
const { stripSupplier } = require('./email-layout');
const { publicDescription } = require('./content');
const { checkoutEnabled } = require('./env-flag');
const shippingConfig = require('../config/shipping');
const { quoteShipping } = require('./shipping');

const SITE = 'https://www.soteriaservices.net';
const FEED_PATH = '/merchant/aeds.xml';
const PRODUCTS_FEED_PATH = '/merchant/products.xml';
const GOOGLE_PRODUCT_CATEGORY = '3230';
const KIT_GOOGLE_PRODUCT_CATEGORY = '510';
const KIT_PRODUCT_TYPE = 'First Aid Kits & Refills';
const KIT_CATEGORY_ID = 'sos-first-aid-kits';
const QUOTE_SENTENCE = /\s*Contact Soteria for a quotation and configuration details\.?/gi;
const KIT_CONTENTS_HEADER = /^Qty Units Product Name:?\s*/i;
const EXCLUDED_KIT_SLUGS = new Set([
  'nylon-soft-pack-belt-large',
  'plastic-box-10-unit-8-1-2-x-5-3-8-x-3-1-8'
]);
const MIN_IMAGE_SIDE = 500;
const UNIT_CATEGORIES = new Set(['aed sales', 'aed devices', 'aeds']);
const EXCLUDED_CATEGORY_IDS = new Set([
  'aed-pads-batteries',
  'aed-accessories',
  'prestan-aed-trainers',
  'prestan-aed-trainer-parts'
]);
const GTIN_FIELDS = ['gtin', 'gtin8', 'gtin12', 'gtin13', 'gtin14', 'upc', 'ean', 'barcode', 'isbn'];

function cleanText(value) {
  let text = String(value == null ? '' : value);
  text = text.replace(/<[^>]*>/g, ' ');
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
  text = publicDescription(text);
  text = stripSupplier(text);
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return (space > max - 80 ? cut.slice(0, space) : cut).trim();
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function element(name, value) {
  if (value == null || value === '') return '';
  return '      <' + name + '>' + xmlEscape(value) + '</' + name + '>\n';
}

function absoluteUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('//')) return 'https:' + raw;
  if (raw.startsWith('/')) return SITE + raw;
  return '';
}

function pointsAtSupplier(value) {
  return /(?:^|\.)sostor\.com(?:$|\/|:)/i.test(String(value || ''));
}

function isTrainer(product) {
  const blob = [product && product.name, product && product.category, product && product.category_id, product && product.product_type].join(' ');
  return /\btrainers?\b|\btraining\b|\bultratrainer\b/i.test(blob);
}

function isAccessoryName(product) {
  return /\b(pads?|electrodes?|batter(?:y|ies)|cabinets?|brackets?|signs?|signage|carry\s*bags?|cases?|wall\s*hangers?|decals?|prep\s*kits?)\b/i.test(String(product && product.name || ''));
}

function isLifepak1000(product) {
  const blob = [product && product.name, product && product.part_number, product && product.model, product && product.id].join(' ');
  return /\blifepak\s*1000\b|\blp\s*1000\b|\blp1000\b/i.test(blob);
}

function isAedUnit(product) {
  if (!product || product.enabled === false) return false;
  if (isTrainer(product) || isAccessoryName(product)) return false;
  if (/\b(deposit|program setup)\b/i.test(String(product.name || ''))) return false;
  const categoryId = String(product.category_id || '');
  if (EXCLUDED_CATEGORY_IDS.has(categoryId)) return false;
  const category = String(product.category || '').trim().toLowerCase();
  if (category === 'aed pads & batteries' || category === 'aed accessories' || category === 'aed cabinets & accessories' || category.startsWith('prestan') || category === 'aed trainers') return false;
  if (UNIT_CATEGORIES.has(category) || categoryId === 'aed-devices') return true;
  return isLifepak1000(product);
}

function showsBuyPrice(product) {
  if (!product || product.enabled === false || product.contact_for_pricing) return false;
  if (product.price_verified !== true) return false;
  const amount = Number(product.amount);
  if (!Number.isInteger(amount) || amount <= 0) return false;
  return String(product.currency || 'cad').toLowerCase() === 'cad';
}

function checkoutWouldSell(product) {
  if (product.mode === 'buy_now') return true;
  // Production keeps buy_now. A build without checkout keys rewrites that mode to
  // request_quote, while the page still shows the verified price and Add to Cart.
  return product.mode === 'request_quote' && !checkoutEnabled();
}

function includedInFeed(product) {
  if (CatalogueSections.isInternalNonProduct(product)) return false;
  if (!isAedUnit(product) || !showsBuyPrice(product) || !checkoutWouldSell(product)) return false;
  if (CatalogueSections.knownOutOfStock(product)) return true;
  return CatalogueSections.productActionKind(product) === 'cart';
}

function isBorderlineExclusion(product) {
  if (!product || product.enabled === false || isAedUnit(product)) return false;
  const name = String(product.name || '');
  const category = String(product.category || '');
  const categoryId = String(product.category_id || '');
  if (categoryId === 'prestan-aed-trainers' || categoryId === 'prestan-aed-trainer-parts') return true;
  if (category === 'Prestan AED Trainers' || category === 'Prestan AED Trainer Parts' || category === 'AED Trainers') return true;
  if (categoryId === 'aed-accessories' && /carry\s*bag/i.test(name)) return true;
  if (/\btrainer\b/i.test(name) && /lifepak/i.test(name) && !/manikin/i.test(name)) return true;
  if (/carry\s*bag/i.test(name) && /aed trainer|ultratrainer/i.test(name) && !/manikin/i.test(name)) return true;
  return false;
}

// Known out of stock is out_of_stock. quote_required with an "In stock" label,
// and availability_unknown, both stay in_stock: the page still sells them.
function availabilityOf(product) {
  return CatalogueSections.knownOutOfStock(product) ? 'out_of_stock' : 'in_stock';
}

function priceOf(product) {
  return (Number(product.amount) / 100).toFixed(2) + ' CAD';
}

function moneyAmount(cents) {
  const currency = String(shippingConfig.currency || 'cad').toUpperCase();
  return (Number(cents) / 100).toFixed(2) + ' ' + currency;
}

// One unit, priced the way checkout prices a shipment before a carrier
// quote. Canada Post needs a destination, so the feed uses the flat tier.
function checkoutShippingLine(product) {
  const shipping = product && product.shipping && typeof product.shipping === 'object' ? product.shipping : {};
  return {
    catalogue: product && product.catalogue ? product.catalogue : 'aed',
    shippable: !product || product.shippable !== false,
    amount: Number(product && product.amount) || 0,
    quantity: 1,
    shipping
  };
}

function flatFallbackCents(line) {
  const ship = shippingConfig.fulfilment && shippingConfig.fulfilment.ship || {};
  const flat = (shippingConfig.rules || []).find((rule) => rule.active && rule.customerPays === 'flat_per_order') || {};
  const standard = Number(flat.amountCents != null ? flat.amountCents : ship.shippingCents) || 0;
  const small = Number(flat.smallOrderCents != null ? flat.smallOrderCents : ship.smallOrderCents);
  const below = Number(flat.smallOrderBelowCents != null ? flat.smallOrderBelowCents : ship.smallOrderBelowCents);
  const subtotal = (Number(line.amount) || 0) * (Number(line.quantity) || 1);
  const tierReady = Number.isInteger(small) && small >= 0 && Number.isInteger(below) && below > 0;
  if (tierReady && subtotal > 0 && subtotal < below) return small;
  return standard;
}

function shippingOffer(product) {
  const line = checkoutShippingLine(product);
  const quoted = quoteShipping([line], { country: shippingConfig.country || 'CA' });
  const priced = quoted.status === 'priced' && Number.isInteger(quoted.amountCents);
  const cents = priced ? quoted.amountCents : flatFallbackCents(line);
  return {
    country: String(shippingConfig.country || 'CA').trim().toUpperCase(),
    service: 'Standard',
    price: moneyAmount(cents),
    amountCents: cents
  };
}

function formatWeight(value) {
  const rounded = Math.round(Number(value) * 1000) / 1000;
  if (!(rounded > 0) || !Number.isFinite(rounded)) return '';
  return String(rounded);
}

function shippingWeightOf(product) {
  const shipping = product && product.shipping;
  if (!shipping || typeof shipping !== 'object') return '';
  const kg = formatWeight(shipping.weight_kg);
  if (kg) return kg + ' kg';
  const lb = formatWeight(shipping.weight_lbs);
  if (lb) return lb + ' lb';
  return '';
}

function manufacturerPart(product) {
  const original = String(product && product.part_number || '').replace(/\s+/g, ' ').trim();
  if (!original) return '';
  const core = original.replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (!core || /\bor\b/i.test(core)) return '';
  return core;
}

function gtinOf(product) {
  for (const key of GTIN_FIELDS) {
    const digits = String(product && product[key] || '').replace(/\D/g, '');
    if (/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(digits) && !/^0+$/.test(digits)) return digits;
  }
  return '';
}

function brandOf(product) {
  const name = StructuredData.brandName(product);
  if (!name) return '';
  if (/sostor|emergency response technologies|^sos(?:\s+technologies)?$/i.test(name)) return '';
  return name;
}

function collectImages(product) {
  const values = [];
  const push = (value) => {
    if (Array.isArray(value)) {
      value.forEach(push);
      return;
    }
    if (value) values.push(value);
  };
  push(product && product.image);
  push(product && product.image_url);
  push(product && product.images);
  push(product && product.additional_images);
  push(product && product.gallery);
  const urls = [];
  for (const value of values) {
    const url = absoluteUrl(value);
    if (!url || urls.includes(url) || pointsAtSupplier(url)) continue;
    urls.push(url);
  }
  return urls;
}

function placeholderImage(product, url) {
  return !!(product && product.image_placeholder) || /\/assets\/placeholders\//.test(String(url || ''));
}

function feedItem(product) {
  const slug = ProductSlugs.publicSlug(product);
  if (!slug || String(slug).startsWith('sos-')) {
    throw new Error('AED feed slug must be a public address without a sos- prefix: ' + (product && product.id));
  }
  const images = collectImages(product);
  if (!images.length) throw new Error('AED feed item has no image: ' + product.id);
  const mpn = manufacturerPart(product);
  const gtin = gtinOf(product);
  const title = clip(cleanText(product.name), 150);
  const description = clip(cleanText(product.description) || title, 5000);
  if (!title || !description) throw new Error('AED feed item needs a title and description: ' + product.id);
  return {
    id: slug,
    title,
    description,
    link: SITE + '/products/' + encodeURIComponent(slug),
    image_link: images[0],
    additional_image_link: images.slice(1),
    price: priceOf(product),
    availability: availabilityOf(product),
    condition: 'new',
    brand: brandOf(product),
    mpn,
    gtin,
    identifier_exists: !mpn && !gtin ? 'no' : '',
    google_product_category: GOOGLE_PRODUCT_CATEGORY,
    product_type: String(product.category || '').replace(/\s+/g, ' ').trim(),
    productId: String(product.id),
    part_number: String(product.part_number || '').replace(/\s+/g, ' ').trim(),
    placeholderImage: placeholderImage(product, images[0]),
    shipping: shippingOffer(product),
    shipping_weight: shippingWeightOf(product)
  };
}

function classifyAeds(products) {
  ProductSlugs.use(products);
  const included = [];
  const requestQuote = [];
  const noPrice = [];
  const borderline = [];
  for (const product of Array.isArray(products) ? products : []) {
    if (isAedUnit(product)) {
      if (includedInFeed(product)) included.push(product);
      else if (Number(product.amount) > 0) requestQuote.push(product);
      else noPrice.push(product);
    } else if (isBorderlineExclusion(product)) {
      borderline.push(product);
    }
  }
  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'en') || String(a.id).localeCompare(String(b.id));
  included.sort(byName);
  requestQuote.sort(byName);
  noPrice.sort(byName);
  borderline.sort(byName);
  return { included, requestQuote, noPrice, borderline };
}

function itemXml(item) {
  const lines = ['    <item>', element('title', item.title).trimEnd(), element('link', item.link).trimEnd(), element('description', item.description).trimEnd()];
  const fields = ['id', 'title', 'description', 'link', 'image_link', 'price', 'availability', 'condition', 'brand', 'mpn', 'gtin', 'identifier_exists', 'google_product_category', 'product_type'];
  for (const field of fields) {
    const tag = element('g:' + field, item[field]);
    if (tag) lines.push(tag.trimEnd());
  }
  for (const extra of item.additional_image_link) {
    lines.push(element('g:additional_image_link', extra).trimEnd());
  }
  if (item.shipping) {
    lines.push('      <g:shipping>');
    lines.push('        <g:country>' + xmlEscape(item.shipping.country) + '</g:country>');
    lines.push('        <g:service>' + xmlEscape(item.shipping.service) + '</g:service>');
    lines.push('        <g:price>' + xmlEscape(item.shipping.price) + '</g:price>');
    lines.push('      </g:shipping>');
  }
  if (item.shipping_weight) lines.push(element('g:shipping_weight', item.shipping_weight).trimEnd());
  lines.push('    </item>');
  return lines.join('\n');
}

function buildMerchantFeed(products) {
  const groups = classifyAeds(products);
  const items = groups.included.map(feedItem);
  const warnings = [];
  for (const item of items) {
    if (item.placeholderImage) {
      warnings.push(item.id + ' uses a placeholder image, not a product photo.');
    }
    if (item.identifier_exists === 'no' && /\bor\b/i.test(item.part_number)) {
      warnings.push(item.id + ' part number "' + item.part_number + '" is more than one part, so mpn was omitted and identifier_exists is no.');
    }
  }
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>Soteria Services AED units</title>',
    '    <link>' + SITE + '/</link>',
    '    <description>Automated external defibrillators sold by Soteria Services. Prices are in Canadian dollars before HST.</description>',
    items.map(itemXml).join('\n'),
    '  </channel>',
    '</rss>',
    ''
  ].filter((part) => part !== '').join('\n');
  return { xml, items, warnings, ...groups };
}

function writeMerchantFeed(file, products) {
  const feed = buildMerchantFeed(products);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, feed.xml);
  return feed;
}

function isKitCategory(product) {
  if (!product) return false;
  const category = String(product.category || '').replace(/\s+/g, ' ').trim();
  if (category === 'Burn First Aid & Accessories' || category === 'Burn Products & Accessories') return false;
  return category === KIT_PRODUCT_TYPE || String(product.category_id || '') === KIT_CATEGORY_ID;
}

function excludedKitItem(product, slug) {
  const name = String(product && product.name || '');
  const id = String(product && product.id || '');
  if (EXCLUDED_KIT_SLUGS.has(String(slug || '')) || EXCLUDED_KIT_SLUGS.has(id)) return true;
  if (/refill|replacement pack|empty|insert|container/i.test(name)) return true;
  if (/\bsign\b/i.test(name) || /inspection tags/i.test(name) || /security seals/i.test(name)) return true;
  if (/\bcpr\b/i.test(name) && /\bmask\b/i.test(name)) return true;
  return false;
}

function eligibleKit(product) {
  if (!product || product.enabled === false) return false;
  if (CatalogueSections.isInternalNonProduct(product)) return false;
  if (!isKitCategory(product) || !showsBuyPrice(product) || !checkoutWouldSell(product)) return false;
  if (CatalogueSections.knownOutOfStock(product)) return true;
  return CatalogueSections.productActionKind(product) === 'cart';
}

function kitImageSkipReason(product, url) {
  const image = String(url || product && (product.image || product.image_url) || '');
  if (!image) return 'has no image';
  if (placeholderImage(product, image) || /\/assets\/placeholders\//.test(image)) return 'uses a placeholder image';
  if (/\/logos\//i.test(image)) return 'uses a logo image';
  if (/\.svg(?:$|\?)/i.test(image)) return 'uses an SVG image';
  const width = Number(product && product.image_width);
  const height = Number(product && product.image_height);
  if (!(width >= MIN_IMAGE_SIDE) || !(height >= MIN_IMAGE_SIDE)) {
    return 'image is ' + (Number.isFinite(width) ? width : '?') + 'x' + (Number.isFinite(height) ? height : '?') + ', under ' + MIN_IMAGE_SIDE + 'px';
  }
  return '';
}

function stripQuoteSentence(text) {
  return String(text || '').replace(QUOTE_SENTENCE, ' ').replace(/\s+/g, ' ').trim();
}

function kitDescription(product, title) {
  let description = cleanText(product && product.description) || title;
  if (KIT_CONTENTS_HEADER.test(description)) {
    const contents = description.replace(KIT_CONTENTS_HEADER, '').trim();
    description = contents ? title + '. Contents: ' + contents : title;
  }
  return clip(description, 5000);
}

function productsAedItem(product) {
  const item = feedItem(product);
  item.description = clip(stripQuoteSentence(item.description) || item.title, 5000);
  return item;
}

function kitFeedItem(product) {
  const slug = ProductSlugs.publicSlug(product);
  if (!slug || String(slug).startsWith('sos-')) {
    throw new Error('Kit feed slug must be a public address without a sos- prefix: ' + (product && product.id));
  }
  const images = collectImages(product);
  if (!images.length) throw new Error('Kit feed item has no image: ' + product.id);
  const title = clip(cleanText(product.name), 150);
  const description = kitDescription(product, title);
  if (!title || !description) throw new Error('Kit feed item needs a title and description: ' + product.id);
  const brand = brandOf(product);
  const gtin = gtinOf(product);
  // Supplier catalogue numbers are not manufacturer part numbers.
  const mpn = '';
  return {
    id: slug,
    title,
    description,
    link: SITE + '/products/' + encodeURIComponent(slug),
    image_link: images[0],
    additional_image_link: images.slice(1),
    price: priceOf(product),
    availability: availabilityOf(product),
    condition: 'new',
    brand,
    mpn,
    gtin,
    identifier_exists: !brand && !gtin ? 'no' : '',
    google_product_category: KIT_GOOGLE_PRODUCT_CATEGORY,
    product_type: KIT_PRODUCT_TYPE,
    productId: String(product.id),
    part_number: String(product.part_number || '').replace(/\s+/g, ' ').trim(),
    placeholderImage: placeholderImage(product, images[0]),
    shipping: shippingOffer(product),
    shipping_weight: shippingWeightOf(product)
  };
}

function classifyKits(products) {
  ProductSlugs.use(products);
  const included = [];
  const skipped = [];
  const excluded = [];
  for (const product of Array.isArray(products) ? products : []) {
    if (!eligibleKit(product)) continue;
    const slug = ProductSlugs.publicSlug(product);
    if (excludedKitItem(product, slug)) {
      excluded.push(product);
      continue;
    }
    const images = collectImages(product);
    const reason = kitImageSkipReason(product, images[0]);
    if (reason) {
      skipped.push({ product, slug, reason });
      continue;
    }
    included.push(product);
  }
  const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'en') || String(a.id).localeCompare(String(b.id));
  included.sort(byName);
  excluded.sort(byName);
  skipped.sort((a, b) => String(a.slug || '').localeCompare(String(b.slug || ''), 'en'));
  return { included, skipped, excluded };
}

function buildProductsFeed(products) {
  const aedGroups = classifyAeds(products);
  const kitGroups = classifyKits(products);
  const aedItems = aedGroups.included.map(productsAedItem);
  const kitItems = kitGroups.included.map(kitFeedItem);
  const items = aedItems.concat(kitItems);
  const warnings = [];
  for (const item of aedItems) {
    if (item.placeholderImage) {
      warnings.push(item.id + ' uses a placeholder image, not a product photo.');
    }
    if (item.identifier_exists === 'no' && /\bor\b/i.test(item.part_number)) {
      warnings.push(item.id + ' part number "' + item.part_number + '" is more than one part, so mpn was omitted and identifier_exists is no.');
    }
  }
  for (const skip of kitGroups.skipped) {
    warnings.push((skip.slug || skip.product.id) + ' skipped: ' + skip.reason + '.');
  }
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>Soteria Services products</title>',
    '    <link>' + SITE + '/</link>',
    '    <description>Products sold by Soteria Services, including AED units and first aid kits. Prices are in Canadian dollars before HST.</description>',
    items.map(itemXml).join('\n'),
    '  </channel>',
    '</rss>',
    ''
  ].filter((part) => part !== '').join('\n');
  return {
    xml,
    items,
    warnings,
    aeds: aedGroups.included,
    kits: kitGroups.included,
    skippedKits: kitGroups.skipped,
    excludedKits: kitGroups.excluded,
    included: aedGroups.included.concat(kitGroups.included)
  };
}

function writeProductsFeed(file, products) {
  const feed = buildProductsFeed(products);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, feed.xml);
  for (const warning of feed.warnings) console.warn(warning);
  return feed;
}

module.exports = {
  SITE,
  FEED_PATH,
  PRODUCTS_FEED_PATH,
  GOOGLE_PRODUCT_CATEGORY,
  KIT_GOOGLE_PRODUCT_CATEGORY,
  cleanText,
  isAedUnit,
  showsBuyPrice,
  includedInFeed,
  availabilityOf,
  manufacturerPart,
  priceOf,
  shippingOffer,
  shippingWeightOf,
  classifyAeds,
  classifyKits,
  buildMerchantFeed,
  writeMerchantFeed,
  buildProductsFeed,
  writeProductsFeed
};
