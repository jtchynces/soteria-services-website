const PLACEHOLDERS = {
  training: '/assets/placeholders/training.svg',
  aed: '/assets/placeholders/aed.svg',
  prestan: '/assets/placeholders/prestan.svg',
  supplies: '/assets/placeholders/supplies.svg',
  default: '/assets/placeholders/default.svg'
};

function imageOf(product) {
  return String(product && (product.image || product.image_url) || '').trim();
}

function partKey(part) {
  return String(part || '').toUpperCase().replace(/\s+/g, '');
}

function skinStem(part) {
  return partKey(part).replace(/-(MS|DS|LS)$/, '').replace(/(MS|DS|LS)$/, '');
}

function plainName(name) {
  return String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function skinName(name) {
  return plainName(name).replace(/\b(dark|medium|light)\s+skin\b/g, 'skin');
}

function deviceFamily(product) {
  const name = plainName(product && product.name);
  if (/\b(pad|battery|batteries)\b/.test(name)) return '';
  if (name.includes('stryker cr2')) return 'stryker-cr2';
  if (name.includes('philips onsite')) return 'philips-onsite';
  return '';
}

function placeholderKind(product) {
  const category = String(product && product.category || '').toLowerCase();
  const tag = String(product && product.tag || '').toLowerCase();
  const id = String(product && product.id || '');
  if (product && product.training_source || category === 'first aid training' || category === 'online courses' || category.includes('training') || tag === 'canadian red cross' || tag === 'sos' || id.startsWith('crc-online-') || id.startsWith('soteria-training-')) return 'training';
  if (category.startsWith('aed')) return 'aed';
  if (category.startsWith('prestan')) return 'prestan';
  if (/first aid|glove|ppe|cpr|bandage|miscellaneous|kit|supply|dental|burn|compress|wheelchair|stryker|physio/.test(category)) return 'supplies';
  return 'default';
}

function applyProductImages(products) {
  const list = Array.isArray(products) ? products : [];
  const donors = list.filter((product) => imageOf(product) && !product.image_placeholder);
  const byName = new Map();
  const bySkin = new Map();
  const byFamily = new Map();
  for (const donor of donors) {
    const name = plainName(donor.name);
    if (name && !byName.has(name)) byName.set(name, donor);
    const stem = skinStem(donor.part_number);
    const skin = skinName(donor.name);
    if (stem.length >= 6 && skin) {
      const key = stem + '|' + skin;
      if (!bySkin.has(key)) bySkin.set(key, donor);
    }
    const family = deviceFamily(donor);
    if (family && !byFamily.has(family)) byFamily.set(family, donor);
  }
  for (const product of list) {
    if (imageOf(product)) {
      product.image = imageOf(product);
      product.image_url = product.image;
      if (!product.image_placeholder) product.image_source = product.image_source || 'catalogue';
      continue;
    }
    const exact = byName.get(plainName(product.name));
    const stem = skinStem(product.part_number);
    const skin = bySkin.get(stem + '|' + skinName(product.name));
    const family = byFamily.get(deviceFamily(product));
    const donor = exact || (stem.length >= 6 ? skin : null) || family;
    if (donor) {
      product.image = imageOf(donor);
      product.image_url = product.image;
      product.image_source = exact ? 'sibling-name' : (skin && donor === skin ? 'sibling-skin' : 'sibling-model');
      product.image_placeholder = '';
      continue;
    }
    const kind = placeholderKind(product);
    product.image = PLACEHOLDERS[kind];
    product.image_url = product.image;
    product.image_placeholder = kind;
    product.image_source = 'placeholder';
    product.image_alt = 'Soteria ' + kind + ' placeholder for ' + (product.name || 'product');
  }
  const { imageSize } = require('./image-dimensions');
  for (const product of list) {
    const size = imageSize(product.image, product.image_placeholder);
    product.image_width = size.width;
    product.image_height = size.height;
  }
  return list;
}

module.exports = { applyProductImages, placeholderKind, PLACEHOLDERS, DESCRIPTION_NOTE: 'Images are filled only from another catalogue row with the same name, the same skin-tone part, or the same AED device family.' };
