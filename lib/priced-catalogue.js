const fs = require('fs');
const path = require('path');
const { compatibleModels, exclusiveGroup, partsOf } = require('./aed-sheet-compatibility');
const { canonicalCategory, categoryForMerge } = require('./catalogue-categories');
const { knownOutOfStock } = require('../catalogue-sections');
const { checkoutEnabled, isTrainingOrCourse } = require('./env-flag');

const SELLABLE_INVENTORY = ['in_stock', 'available', 'availability_unknown'];
const AVAILABILITY_NOTE = "Availability confirmed after order; we'll contact you if there's a delay.";

function quoteOnlyCatalogueItem(product) {
  const label = String(product && product.category || '') + ' ' + String(product && product.name || '');
  if (/soteria ready/i.test(label)) return true;
  if (isTrainingOrCourse(product)) return true;
  if (product && product.contact_for_pricing) return true;
  return false;
}

function presentStockLabel(product) {
  if (!product || typeof product !== 'object') return product;
  const status = String(product.inventory_status || '').toLowerCase();
  const online = product.mode === 'buy_now' || product.mode === 'deposit_only';
  if (online && status === 'availability_unknown' && product.stock_label !== AVAILABILITY_NOTE && !knownOutOfStock(product)) {
    return { ...product, stock_label: AVAILABILITY_NOTE };
  }
  return product;
}

let cached;
let confirmedParts;
function priceConfirmed(product) {
  if (!confirmedParts) {
    try {
      confirmedParts = new Set(require('../config/price-confirmed.json').part_numbers || []);
    } catch (error) {
      confirmedParts = new Set();
    }
  }
  const part = String(product && product.part_number || '').trim();
  return !!part && confirmedParts.has(part);
}
function load() {
  if (cached) return cached;
  const file = path.join(__dirname, '../config/sos-catalogue.json');
  cached = JSON.parse(fs.readFileSync(file, 'utf8'));
  return cached;
}

function publicPriced(product, id) {
  const confirmed = priceConfirmed(product);
  const status = String(product.inventory_status || 'availability_unknown').toLowerCase();
  const purchasable = checkoutEnabled() && confirmed && SELLABLE_INVENTORY.includes(status) && !quoteOnlyCatalogueItem(product) && Number(product.amount) >= 50;
  const part = partsOf({ ...product, id: id || product.id })[0] || product.part_number || '';
  return {
    id: id || product.id,
    category: canonicalCategory(product),
    name: product.name,
    description: product.description || '',
    amount: Number(product.amount) || 0,
    currency: 'cad',
    tax_behavior: 'confirm_manually',
    inventory_status: product.inventory_status || 'availability_unknown',
    image: product.image || '',
    image_url: product.image || '',
    mode: purchasable ? 'buy_now' : 'request_quote',
    enabled: product.enabled !== false,
    price_verified: confirmed && Number(product.amount) > 0,
    checkout_verified: purchasable,
    fulfillment_verified: purchasable,
    shipping_verified: purchasable,
    checkout_before_tax_confirmation: false,
    brand: product.brand || '',
    model: product.model || '',
    part_number: product.part_number || part,
    public_slug: product.public_slug || '',
    stock_label: product.stock_label || '',
    catalogue: product.catalogue || '',
    family: product.family || '',
    category_id: product.category_id || '',
    product_type: product.product_type || '',
    tag: product.category_id === 'sos-training-courses' ? 'SOS' : (product.tag || undefined),
    shippable: product.shippable !== false,
    installation_group: product.installation_group || '',
    shipping: product.shipping || {},
    specs: product.specs || [],
    compatible_models: compatibleModels(product),
    exclusive_group: exclusiveGroup(product)
  };
}

const aliasByPart = {
  'ZOLL AED 3': 'sos-zoll-aed-3',
  'ZOLL AED PLUS': 'sos-zoll-aed-plus',
  'DCF-100': 'sos-defibtech-lifeline',
  'DCF-E2310CA': 'sos-lifeline-view',
  'DDP-2001': 'sos-lifeline-view-adult-pads',
  '8000-000696': 'sos-zoll-aed-3-battery'
};

function pricedProducts() {
  return load().products.map((product) => {
    const key = String(product.part_number || '').toUpperCase().replace(/\s+/g, ' ').trim().split('(')[0].trim();
    return publicPriced(product, aliasByPart[key] || product.id);
  });
}

const costKeys = ['cost', 'cost_cents', 'cost_basis', 'distributor_cost', 'owner_cost', 'internal_cost', 'margin'];

function withoutCosts(product) {
  const copy = { ...product };
  for (const key of costKeys) delete copy[key];
  return copy;
}

function mergeDatabaseCatalogue(dbProducts) {
  const merged = (Array.isArray(dbProducts) ? dbProducts : []).map((product) => withoutCosts({ ...product }));
  const index = new Map(merged.map((product) => [product.id, product]));
  for (const priced of pricedProducts()) {
    const file = withoutCosts(priced);
    const existing = index.get(file.id);
    if (!existing) {
      merged.push(file);
      index.set(file.id, file);
      continue;
    }
    if (!(Number(existing.amount) > 0)) {
      existing.amount = file.amount;
      existing.price_verified = file.price_verified;
    }
    if (!String(existing.name || '').trim()) existing.name = file.name;
    const image = file.image || file.image_url || '';
    if (image) {
      existing.image = image;
      existing.image_url = image;
    }
    if (file.part_number) existing.part_number = file.part_number;
    if (file.public_slug) existing.public_slug = file.public_slug;
    if ((!existing.compatible_models || !existing.compatible_models.length) && Array.isArray(file.compatible_models) && file.compatible_models.length) existing.compatible_models = file.compatible_models;
    if (file.stock_label) existing.stock_label = file.stock_label;
    if (file.product_type) existing.product_type = file.product_type;
    existing.category = categoryForMerge(existing, file);
    if (file.tag === 'SOS') existing.tag = 'SOS';
    if (!existing.catalogue && file.catalogue) existing.catalogue = file.catalogue;
    if (existing.shippable == null && file.shippable != null) existing.shippable = file.shippable;
    if ((!existing.shipping || !Object.keys(existing.shipping).length) && file.shipping) existing.shipping = file.shipping;
    if (!existing.installation_group && file.installation_group) existing.installation_group = file.installation_group;
    if (!existing.category_id && file.category_id) existing.category_id = file.category_id;
    if (!existing.family && file.family) existing.family = file.family;
    if (file.mode === 'buy_now') {
      existing.mode = 'buy_now';
      existing.checkout_verified = true;
      existing.fulfillment_verified = true;
      existing.shipping_verified = true;
      existing.price_verified = file.price_verified === true;
      existing.checkout_before_tax_confirmation = false;
    }
  }
  return merged.map((product) => ({ ...product, category: canonicalCategory(product) }));
}

function mergePreview(baseProducts) {
  const merged = baseProducts.map((product) => ({ ...product }));
  const index = new Map(merged.map((product) => [product.id, product]));
  for (const priced of pricedProducts()) {
    const existing = index.get(priced.id);
    if (!existing) {
      merged.push(priced);
      index.set(priced.id, priced);
      continue;
    }
    existing.amount = priced.amount;
    existing.price_verified = priced.price_verified;
    existing.image = priced.image || existing.image;
    existing.image_url = priced.image || existing.image_url || '';
    existing.part_number = priced.part_number;
    if (priced.public_slug) existing.public_slug = priced.public_slug;
    existing.stock_label = priced.stock_label;
    existing.brand = priced.brand;
    existing.shipping = priced.shipping;
    existing.compatible_models = priced.compatible_models;
    existing.exclusive_group = priced.exclusive_group;
    existing.installation_group = priced.installation_group;
    existing.shippable = priced.shippable;
    existing.description = existing.description || priced.description;
    if (priced.product_type) existing.product_type = priced.product_type;
    existing.category = categoryForMerge(existing, priced);
    if (priced.tag === 'SOS') existing.tag = 'SOS';
    if (priced.mode === 'buy_now') {
      existing.mode = 'buy_now';
      existing.checkout_verified = true;
      existing.fulfillment_verified = true;
      existing.shipping_verified = true;
      existing.checkout_before_tax_confirmation = false;
    }
  }
  return merged.map((product) => ({ ...product, category: canonicalCategory(product) }));
}

module.exports = { pricedProducts, mergePreview, mergeDatabaseCatalogue, load, SELLABLE_INVENTORY, AVAILABILITY_NOTE, quoteOnlyCatalogueItem, presentStockLabel };
