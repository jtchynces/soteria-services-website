const ProductSlugs = require('./product-slugs');

const PLACEHOLDERS = {
  training: '/assets/placeholders/training.svg',
  aed: '/assets/placeholders/aed.svg',
  prestan: '/assets/placeholders/prestan.svg',
  supplies: '/assets/placeholders/supplies.svg',
  default: '/assets/placeholders/default.svg'
};

// A local photo replaces a missing or placeholder image.
// replaceCatalogue also replaces a stored catalogue photo that is below
// Google's 500px minimum. Those entries are official device photos.
const LOCAL_PRODUCT_PHOTOS = [
  {
    image: '/assets/products/cardiac-science-powerheart-g5.jpg',
    slugs: ['cardiac-science-g5-semi-or-automatic'],
    parts: ['G5S-90C', 'G5A-90C']
  },
  {
    // https://www.defibtech.com/products/lifeline-aed/ gallery, device only, padded square on white.
    image: '/assets/products/defibtech-lifeline-aed.jpg',
    slugs: ['defibtech-lifeline', 'defibtech-lifeline-package'],
    parts: ['DCF-100', 'DCF-E100'],
    replaceCatalogue: true
  },
  {
    // https://www.defibtech.com/products/lifeline-view-aed/ gallery, device only, padded square on white.
    image: '/assets/products/defibtech-lifeline-view-aed.jpg',
    slugs: ['lifeline-view', 'defibtech-view-package'],
    parts: ['DCF-E2310CA', 'DCF-E2310PCA'],
    replaceCatalogue: true
  },
  {
    // https://www.usa.philips.com/healthcare/product/HC861304/heartstart-frx-automated-external-defibrillator device photo, padded square on white.
    image: '/assets/products/philips-heartstart-frx.jpg',
    slugs: ['philips-frx'],
    parts: ['861304'],
    replaceCatalogue: true
  }
];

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
  if (name.includes('stryker') && name.includes('cr2')) return 'stryker-cr2';
  if (name.includes('philips') && name.includes('onsite')) return 'philips-onsite';
  return '';
}

function isPlaceholderImage(product) {
  const url = imageOf(product);
  if (!url) return true;
  if (/\/assets\/placeholders\/|\/assets\/product-placeholder\.svg(?:$|\?)/i.test(url)) return true;
  return !!(product && product.image_placeholder) && !/^https?:\/\//i.test(url);
}

function partKeys(value) {
  const text = String(value || '').toUpperCase();
  const keys = new Set();
  for (const piece of text.split(/\bOR\b|[,/]/)) {
    const key = piece.replace(/\([^)]*\)/g, '').replace(/[^A-Z0-9]/g, '');
    if (key) keys.add(key);
  }
  return keys;
}

function partMatches(product, item) {
  const want = String(item || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  if (want.length < 5) return false;
  const parts = partKeys(product && product.part_number);
  if (parts.has(want)) return true;
  for (const key of parts) {
    if (key.startsWith(want)) return true;
  }
  return false;
}

function matchingLocalPhoto(product) {
  let slug = '';
  try { slug = ProductSlugs.publicSlug(product); } catch (error) { slug = ''; }
  const slugs = new Set([slug, String(product && product.id || '')].filter(Boolean));
  const parts = partKeys(product && product.part_number);
  for (const photo of LOCAL_PRODUCT_PHOTOS) {
    if (photo.slugs.some((item) => slugs.has(item))) return photo;
    if (photo.parts.some((item) => parts.has(item.replace(/[^A-Z0-9]/gi, '').toUpperCase()) || partMatches(product, item))) return photo;
  }
  return null;
}

function localProductPhoto(product) {
  const photo = matchingLocalPhoto(product);
  return photo ? photo.image : '';
}

function placeholderKind(product) {
  const category = String(product && product.category || '').toLowerCase();
  const tag = String(product && product.tag || '').toLowerCase();
  const id = String(product && product.id || '');
  if (product && product.training_source || category === 'first aid training' || category === 'online courses' || category.includes('training') || tag === 'canadian red cross' || tag === 'sos' || id.startsWith('crc-online-') || id.startsWith('soteria-training-')) return 'training';
  if (category.startsWith('aed')) return 'aed';
  if (category === 'cpr manikins' || category === 'aed trainers' || category === 'training supplies') return 'training';
  if (category.startsWith('prestan') || category === 'replacement parts') return 'prestan';
  if (/first aid|glove|ppe|cpr|bandage|miscellaneous|kit|supply|dental|burn|compress|wheelchair|stryker|physio|safety|fire|clinic|emergency|biohazard|rescue/.test(category)) return 'supplies';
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
    const photo = matchingLocalPhoto(product);
    if (photo && (photo.replaceCatalogue || isPlaceholderImage(product))) {
      product.image = photo.image;
      product.image_url = photo.image;
      product.image_placeholder = '';
      product.image_source = 'local-photo';
      product.image_alt = String(product.name || 'Product').replace(/\s+/g, ' ').trim();
      continue;
    }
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

module.exports = { applyProductImages, placeholderKind, localProductPhoto, PLACEHOLDERS, LOCAL_PRODUCT_PHOTOS, DESCRIPTION_NOTE: 'Images are filled from another catalogue row with the same name, the same skin-tone part, or the same AED device family. A local photo replaces a missing or placeholder image. A photo marked replaceCatalogue also replaces a stored catalogue image that is below 500 pixels.' };
