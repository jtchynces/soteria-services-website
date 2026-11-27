// Public category names.
// AED and Prestan labels are the `categories` labels in config/sos-catalogue.json,
// assigned by scripts/import-sos-catalogue.js from the SOS AED sheet and the Prestan
// 2025 sheet (prestanCategory). Supply names are the sostor.com Shopify product_type
// values stored on those rows, which match the store collection titles
// (First Aid Supplies, First Aid Kits & Refills, Gloves, PPE, and the other types below).
// "All Prestan" and "Prestan Equipment" are not collection titles. They are folded into
// the specific Prestan label using the same description rules as prestanCategory.

const SUPPLY_PRODUCT_TYPES = new Set([
  'Miscellaneous',
  'First Aid Supplies',
  'First Aid Kits & Refills',
  'Bandages & Tape',
  'Burn Products & Accessories',
  'CPR',
  'Gloves',
  'CPR Prompt',
  'Manikins & Supplies',
  'Dental Office Supplies',
  'Compress Bandages',
  'Physio AED',
  'Wheelchairs & Evacuation Chairs',
  'Stryker',
  'PPE'
]);

const CANONICAL_CASE = {
  'aed devices': 'AED Devices',
  'aed pads & batteries': 'AED Pads & Batteries',
  'aed accessories': 'AED Accessories',
  'prestan face shields & masks': 'Prestan Face Shields & Masks',
  'prestan parts & replacements': 'Prestan Parts & Replacements',
  'prestan bags & cases': 'Prestan Bags & Cases',
  'prestan aed trainer parts': 'Prestan AED Trainer Parts',
  'prestan aed trainers': 'Prestan AED Trainers',
  'prestan manikins': 'Prestan Manikins',
  'prestan lungs & face shields': 'Prestan Lungs & Face Shields',
  'prestan training kits': 'Prestan Training Kits',
  'supplier training courses (sos)': 'Supplier training courses (SOS)',
  'first aid training': 'First Aid Training',
  'online courses': 'Online Courses',
  'aed sales': 'AED Sales',
  'mask fit testing': 'Mask Fit Testing'
};

const PASSTHROUGH = new Set([
  'first aid training',
  'online courses',
  'aed sales',
  'aed devices',
  'aed pads & batteries',
  'aed accessories',
  'mask fit testing',
  'training materials',
  'event medical deposit',
  'consulting / readiness assessment deposit',
  'soteria pulse inquiry',
  'supplier training courses (sos)'
]);

const ALIASES = {
  'workplace safety': 'First Aid Supplies',
  'workplace safety equipment': 'First Aid Supplies',
  'workplace first aid supplies': 'First Aid Supplies',
  'workplace first aid supply': 'First Aid Supplies',
  'first aid supplies': 'First Aid Supplies',
  'first aid kits': 'First Aid Kits & Refills',
  'first aid kit': 'First Aid Kits & Refills',
  'first aid kits & refills': 'First Aid Kits & Refills',
  'first aid kits and refills': 'First Aid Kits & Refills',
  ppe: 'PPE',
  'personal protective equipment': 'PPE',
  'personal protective equipment (ppe)': 'PPE'
};

const PRESTAN_ALIASES = new Set(['all prestan', 'prestan equipment', 'prestan']);

const SUPPLIER_TRAINING_IDS = new Set([
  'sos-web-ert',
  'sos-web-whmis',
  'sos-web-sfarec',
  'sos-web-on-line',
  'sos-web-fr',
  'sos-web-fire',
  'sos-web-emr',
  'sos-web-efa',
  'sos-web-cpr',
  'sos-web-280-sv-s21bls'
]);

function norm(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function nameKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAthleticUtilityBox(name) {
  const key = nameKey(name);
  return key.startsWith('athletic standard') && key.includes('utility box');
}

function prestanCategory(name, description) {
  const head = String(name || description || '').split(';')[0];
  const h = head.toLowerCase();
  if (h.includes('carry bag')) return 'Prestan Bags & Cases';
  if (/\btake2\b|family pack/.test(h)) return 'Prestan Training Kits';
  if (/aed trainer|ultratrainer/.test(h) && !/\bremote\b|language module|dongle|cable|replacement|\bstorage\b/.test(h)) {
    return 'Prestan AED Trainers';
  }
  const part = /lung|replacement|\bassembly\b|upgrade|\bclicker\b|\bmonitor\b|\bpiston\b|\bshirt\b|\baccessory\b|\bcable\b|skin replacement|torso skin|face skin|\bfoam\b|\bplate\b|\bframe\b|diaper|ear pin|ventilation/;
  if (/\bmanikins?\b/.test(h) && !part.test(h)) return 'Prestan Manikins';
  if (/lung|face-shield|face shield/.test(h)) return 'Prestan Lungs & Face Shields';
  if (/practice shield|rescue mask|face mask|adaptor|adapter/.test(h)) return 'Prestan Face Shields & Masks';
  if (/aed trainer|ultratrainer|training pad/.test(h)) return 'Prestan AED Trainer Parts';
  return 'Prestan Parts & Replacements';
}

function isSupplyBucket(key) {
  return PRESTAN_ALIASES.has(key) || Object.prototype.hasOwnProperty.call(ALIASES, key) || key === 'ppe';
}

function canonicalCategory(product) {
  if (isAthleticUtilityBox(product && product.name)) return 'First Aid Kits & Refills';
  const id = String(product && product.id || '');
  const raw = String(product && product.category || '').trim();
  const key = norm(raw);
  if (SUPPLIER_TRAINING_IDS.has(id) || key === 'supplier training courses (sos)') return 'Supplier training courses (SOS)';
  if (PASSTHROUGH.has(key)) return CANONICAL_CASE[key] || raw;
  if (CANONICAL_CASE[key] && key.startsWith('prestan')) return CANONICAL_CASE[key];
  const type = String(product && product.product_type || '').trim();
  if (SUPPLY_PRODUCT_TYPES.has(type) && (isSupplyBucket(key) || !key || SUPPLY_PRODUCT_TYPES.has(raw))) return type;
  if (PRESTAN_ALIASES.has(key)) return prestanCategory(product && product.name, product && product.description);
  if (ALIASES[key]) return ALIASES[key];
  if (CANONICAL_CASE[key]) return CANONICAL_CASE[key];
  if (SUPPLY_PRODUCT_TYPES.has(raw)) return raw;
  return raw;
}

function categoryForMerge(existing, priced) {
  const pricedCategory = canonicalCategory(priced || {});
  const withType = { ...(existing || {}), product_type: (existing && existing.product_type) || (priced && priced.product_type) || '' };
  const existingCategory = canonicalCategory(withType);
  const key = norm(existing && existing.category);
  if (!key) return pricedCategory || existingCategory;
  if (PRESTAN_ALIASES.has(key) || ALIASES[key] || (key === 'ppe' && pricedCategory && pricedCategory !== 'PPE')) {
    return pricedCategory || existingCategory;
  }
  return existingCategory;
}

module.exports = {
  SUPPLY_PRODUCT_TYPES,
  SUPPLIER_TRAINING_IDS,
  canonicalCategory,
  categoryForMerge,
  prestanCategory,
  isAthleticUtilityBox
};
