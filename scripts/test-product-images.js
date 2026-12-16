const assert = require('node:assert/strict');
const fs = require('node:fs');
const { applyProductImages } = require('../lib/product-images');
const { sizeFromBuffer } = require('../lib/image-dimensions');
const sections = require('../catalogue-sections');
const catalogue = require('../config/sos-catalogue.json');

const filled = applyProductImages(catalogue.products.map((product) => ({ ...product, shipping: product.shipping, image: product.image })));
const dark = filled.find((product) => product.part_number === 'PP-FM-600M-DS');
const medium = filled.find((product) => product.part_number === 'PP-FM-600M-MS');
const accessory = filled.find((product) => product.part_number === 'PP-FA-4-DS');
const cr2 = filled.find((product) => product.part_number === '99512-000730');
const onsite = filled.find((product) => product.part_number === 'M5066A R01 (with case & spare pads)');
const g5 = filled.find((product) => product.part_number === 'G5S-90C or G5A-90C');
assert.equal(dark.image_source, 'sibling-name');
assert.match(dark.image, /PP-FM-600M-DS-02|cdn\.shopify\.com/);
assert.equal(medium.image_source, 'sibling-name');
assert.equal(accessory.image_source, 'sibling-skin');
assert.match(accessory.image, /cdn\.shopify\.com/);
assert.equal(cr2.image_source, 'sibling-model');
assert.match(cr2.image, /LIFEPAKCR2|cdn\.shopify\.com/);
assert.equal(onsite.image_source, 'sibling-model');
assert.match(onsite.image, /^https?:\/\//);
assert.equal(g5.image_source, 'local-photo');
assert.equal(g5.image_placeholder, '');
assert.equal(g5.image, '/assets/products/cardiac-science-powerheart-g5.jpg');
assert.equal(g5.image_url, g5.image);
assert.equal(g5.image_alt, g5.name);
const g5File = fs.readFileSync('assets/products/cardiac-science-powerheart-g5.jpg');
const g5Size = sizeFromBuffer(g5File);
assert.equal(g5File[0], 0xff);
assert.equal(g5File[1], 0xd8);
assert.ok(g5Size && Math.max(g5Size.width, g5Size.height) >= 800);
assert.equal(g5.image_width, g5Size.width);
assert.equal(g5.image_height, g5Size.height);
const kept = applyProductImages([{
  id: 'sos-aed-g5s-90c-or-g5a-90c',
  name: 'Cardiac Science G5 Semi or Automatic',
  part_number: 'G5S-90C or G5A-90C',
  category: 'AED Devices',
  image: 'https://cdn.shopify.com/s/files/1/example/g5.jpg'
}])[0];
assert.equal(kept.image, 'https://cdn.shopify.com/s/files/1/example/g5.jpg');
assert.notEqual(kept.image_source, 'local-photo');
const replaced = applyProductImages([{
  id: 'cardiac-science-g5-semi-or-automatic',
  name: 'Cardiac Science G5 Semi or Automatic',
  part_number: 'G5A-90C',
  category: 'AED Devices',
  image: 'https://www.soteriaservices.net/assets/placeholders/aed.svg',
  image_placeholder: 'aed'
}])[0];
assert.equal(replaced.image, '/assets/products/cardiac-science-powerheart-g5.jpg');
assert.equal(replaced.image_placeholder, '');
assert.equal(replaced.image_source, 'local-photo');
const otherPlaceholder = applyProductImages([{
  id: 'other-aed',
  name: 'Other AED',
  part_number: 'OTHER-1',
  category: 'AED Devices',
  image: '/assets/placeholders/aed.svg',
  image_placeholder: 'aed'
}])[0];
assert.equal(otherPlaceholder.image, '/assets/placeholders/aed.svg');
assert.equal(otherPlaceholder.image_placeholder, 'aed');
assert.notEqual(otherPlaceholder.image_source, 'local-photo');
const sources = {};
const placeholders = {};
for (const product of filled) {
  if (product.image_source === 'placeholder') placeholders[product.category] = (placeholders[product.category] || 0) + 1;
  else if (product.image_source && product.image_source !== 'catalogue') sources[product.image_source] = (sources[product.image_source] || 0) + 1;
}
assert.equal(sources['sibling-name'], 2);
assert.equal(sources['sibling-skin'], 1);
assert.equal(sources['sibling-model'], 2);
assert.ok(filled.every((product) => product.image));
const localPhotos = filled.filter((product) => product.image.startsWith('/assets/products/'));
assert.deepEqual(localPhotos.map((product) => product.part_number).sort(), [
  '861304 R01 (w/case & 2 sets of pads)',
  'DCF-100',
  'DCF-E100',
  'DCF-E2310CA',
  'DCF-E2310PCA',
  'G5S-90C or G5A-90C'
]);
const official = {
  'DCF-100': '/assets/products/defibtech-lifeline-aed.jpg',
  'DCF-E100': '/assets/products/defibtech-lifeline-aed.jpg',
  'DCF-E2310CA': '/assets/products/defibtech-lifeline-view-aed.jpg',
  'DCF-E2310PCA': '/assets/products/defibtech-lifeline-view-aed.jpg',
  '861304 R01 (w/case & 2 sets of pads)': '/assets/products/philips-heartstart-frx.jpg'
};
for (const [part, image] of Object.entries(official)) {
  const product = filled.find((item) => item.part_number === part);
  assert.equal(product.image_source, 'local-photo', part);
  assert.equal(product.image, image, part);
  const size = sizeFromBuffer(fs.readFileSync(image.slice(1)));
  assert.ok(size && size.width >= 500 && size.height >= 500, part + ' ' + JSON.stringify(size));
  assert.equal(product.image_width, size.width);
  assert.equal(product.image_height, size.height);
}
assert.ok(filled.filter((product) => product.image_source !== 'catalogue' && product.image_source !== 'placeholder' && product.image_source !== 'local-photo').every((product) => product.image.startsWith('https://cdn.shopify.com/')));
const markup = sections.productDescriptionMarkup({ description: 'Bandage contents '.repeat(30) }, (value) => value, true);
assert.match(markup, /What's inside/);
assert.match(markup, /product-contents compact/);
assert.equal(sections.productDescriptionMarkup({ description: 'Short kit' }, (value) => value, true).includes('details'), false);
const folded = catalogue.products.filter((product) => String(product.description || '').trim().length > sections.DESCRIPTION_FOLD).length;
assert.equal(sections.DESCRIPTION_FOLD, 240);
assert.ok(folded > 0);
console.log(JSON.stringify({ filledFromSibling: sources, placeholderCategories: placeholders, collapsedDescriptions: folded, threshold: sections.DESCRIPTION_FOLD }));
console.log('Product image and description checks passed.');
