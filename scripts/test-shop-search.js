const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const listeners = {};
const elements = {
  'shop-search': { value: '' },
  'shop-category': { value: '' },
  'shop-brand': { value: '' },
  'shop-results': { innerHTML: '' }
};
const catalog = [
  { id: 'sos-defibtech-lifeline', name: 'Defibtech Lifeline AED (DCF-100)', brand: 'Defibtech', part_number: 'DCF-100', category: 'AEDs', description: 'Basic = Just AED, battery, 1 set of pads', amount: 169900, price_verified: true },
  { id: 'sos-aed-dcf-e100', name: 'Defibtech Lifeline AED Package (DCF-E100)', brand: 'Defibtech', part_number: 'DCF-E100', category: 'AEDs', description: 'Package', amount: 179900, price_verified: true },
  { id: 'bzk', name: 'BZK Antiseptic', brand: '', part_number: 'BZK-1', category: 'First Aid Supplies', description: 'Towelette' },
  { id: 'prestan', name: 'PRESTAN Adult', brand: 'Prestan', part_number: 'PP-AM-100', category: 'CPR Manikins', description: 'Manikin' },
  { id: 'pads', name: 'Philips HeartStart OnSite Adult Electrode (M5071A)', brand: 'Philips', part_number: 'M5071A', category: 'AED Pads & Batteries', description: 'Replacement pads' },
  { id: 'cabinet', name: 'AED Wall Cabinet', brand: '', part_number: 'CAB-1', category: 'AED Cabinets & Accessories', description: 'Cabinet' },
  { id: 'zoll', name: 'ZOLL AED 3', brand: 'ZOLL', part_number: 'ZOLL AED 3', category: 'AEDs', description: 'Defibrillator' },
  { id: 'gloves', name: 'Nitrile Gloves', brand: '', part_number: 'GLV-1', category: 'Gloves & PPE', description: 'Exam gloves' },
  { id: 'burn', name: 'Water-Jel Burn Dressing', brand: 'Water-Jel', part_number: 'WJ-1', category: 'Burn First Aid & Accessories', description: 'Burn dressing' },
  { id: 'course', name: 'Training Program', category: 'First Aid Supplies', description: 'Training Program' }
];
const canonical = { href: 'https://www.soteriaservices.net/shop' };
const ogUrl = { content: 'https://www.soteriaservices.net/shop' };
const context = {
  document: {
    title: '',
    addEventListener(name, cb) { listeners[name] = cb; },
    getElementById(id) { return elements[id]; },
    querySelector(selector) {
      if (selector === 'link[rel="canonical"]') return { setAttribute(name, value) { if (name === 'href') canonical.href = value; } };
      if (selector === 'meta[property="og:url"]') return { setAttribute(name, value) { if (name === 'content') ogUrl.content = value; } };
      return null;
    }
  },
  products: () => catalog,
  productCard: (p) => '<article>' + p.name + '</article>',
  productPath: (p) => '/products/' + p.id,
  productImage: () => '',
  productDescription: (p) => p.description || '',
  productPriceMarkup: (p) => String(p.amount || ''),
  availabilityMarkup: () => '',
  productAction: (p) => '<button data-quote-add="' + p.id + '">Add to Cart</button>',
  location: { search: '', pathname: '/shop' },
  history: { replaceState() {} },
  URLSearchParams,
  esc: String,
  hero: (title, summary) => '<h1>' + title + '</h1><p>' + summary + '</p>'
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('aed-variants.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8'), context);

elements['shop-search'].value = 'M5071A';
listeners.input({ target: { id: 'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /M5071A/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /ZOLL AED 3/);

elements['shop-search'].value = 'burn';
listeners.input({ target: { id: 'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /Water-Jel Burn Dressing/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Nitrile Gloves/);

elements['shop-search'].value = 'Prestan';
listeners.input({ target: { id: 'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /PRESTAN Adult/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /ZOLL AED 3/);

elements['shop-search'].value = '';
elements['shop-brand'].value = 'Philips';
listeners.input({ target: { id: 'shop-brand' } });
assert.match(elements['shop-results'].innerHTML, /M5071A/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /ZOLL AED 3/);

context.location.search = '?category=aed-pads-batteries';
elements['shop-search'].value = '';
elements['shop-brand'].value = '';
elements['shop-category'].value = '';
const padsPage = context.shopEquipment();
assert.match(padsPage, /M5071A/);
assert.match(padsPage, /AED Wall Cabinet|AED Pads/);
assert.doesNotMatch(padsPage, /ZOLL AED 3/);

context.location.search = '?category=AED%20Devices';
const devicesOnly = context.shopEquipment();
assert.match(devicesOnly, /<h1>AEDs<\/h1>/);
assert.match(devicesOnly, /ZOLL AED 3/);
assert.match(devicesOnly, /Defibtech Lifeline AED/);
assert.doesNotMatch(devicesOnly, /M5071A/);
assert.match(devicesOnly, /id="wsib-aed-reimbursement"/);

context.location.search = '?group=aeds';
const aeds = context.shopEquipment();
assert.match(aeds, /<h1>AEDs<\/h1>/);
assert.match(aeds, /ZOLL AED 3/);
assert.match(aeds, /Defibtech Lifeline AED/);
assert.doesNotMatch(aeds, /M5071A/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?category=aeds');
assert.match(aeds, /id="wsib-aed-reimbursement"/);
assert.match(aeds, /href="https:\/\/www\.wsib\.ca\/en\/AED" target="_blank" rel="noopener noreferrer"/);

context.location.search = '?category=aeds';
const aedsSlug = context.shopEquipment();
assert.match(aedsSlug, /data-aed-variant/);
assert.match(aedsSlug, /Defibtech Lifeline AED/);
assert.doesNotMatch(aedsSlug, /Defibtech Lifeline AED Package \(DCF-E100\)/);
assert.match(aedsSlug, /Pads &amp; batteries for this AED|Pads & batteries for this AED/);

context.location.search = '?group=prestan';
const prestan = context.shopEquipment();
assert.match(prestan, /PRESTAN Adult/);
assert.doesNotMatch(prestan, /ZOLL AED 3/);
assert.doesNotMatch(prestan, /Nitrile Gloves/);

context.location.search = '?group=supplies';
const suppliesPage = context.shopEquipment();
assert.match(suppliesPage, /Nitrile Gloves/);
assert.match(suppliesPage, /Water-Jel Burn Dressing/);
assert.doesNotMatch(suppliesPage, /ZOLL AED 3/);
assert.doesNotMatch(suppliesPage, /Training Program/);

context.location.search = '';
const allProducts = context.shopEquipment();
assert.match(allProducts, /<h1>Shop Equipment<\/h1>/);
assert.match(allProducts, /id="shop-search"/);
assert.match(allProducts, /id="shop-brand"/);
assert.match(allProducts, /shop-category-nav/);
assert.match(allProducts, /ZOLL AED 3/);
assert.match(allProducts, /<div class="actions"><a class="btn" href="\/shop\?category=aeds" data-link>Shop AEDs<\/a><\/div>/);
assert.match(allProducts, /id="wsib-aed-reimbursement"/);
assert.doesNotMatch(allProducts, /All courses|Build an AED Package/);
assert.doesNotMatch(allProducts, /Training Program/);

const many = Array.from({ length: 49 }, (_, index) => ({ name: 'Glove ' + index, category: 'Gloves & PPE', description: 'Nitrile', enabled: true }));
const firstPage = context.shopResultsMarkup(many, '', '', null, 1, '');
const secondPage = context.shopResultsMarkup(many, '', '', null, 2, '');
assert.match(firstPage, /Showing 1–48 of 49/);
assert.match(firstPage, /Glove 0/);
assert.doesNotMatch(firstPage, /Glove 48/);
assert.match(secondPage, /Showing 49–49 of 49/);
assert.match(secondPage, /Glove 48/);

assert.equal(context.isCourseOrService({ category: 'First Aid Supplies', name: 'Training Program', description: 'Training Program' }), true);
assert.equal(context.isOtherSupply({ name: 'Nitrile Gloves', category: 'Gloves & PPE', description: 'Exam gloves', enabled: true }), true);
assert.equal(context.isMenuAedProduct({ name: 'ZOLL AED 3', category: 'AEDs' }), true);
assert.equal(context.isMenuAedProduct({ name: 'Adult Pads', category: 'AED Pads & Batteries' }), false);

for (const file of ['index.html', '404.html']) {
  const html = fs.readFileSync(file, 'utf8');
  const menu = html.match(/id="nav-shop"[\s\S]*?<\/div>/);
  assert.ok(menu, file);
  assert.match(menu[0], /href="\/shop"[^>]*>All Products<\/a>/);
  assert.match(menu[0], /AED Configurator/);
  assert.match(menu[0], /category=aeds/);
  assert.match(menu[0], /category=first-aid-kits-refills/);
  assert.match(menu[0], /category=burn-first-aid-accessories/);
  assert.match(menu[0], /category=fire-safety/);
  assert.match(menu[0], /category=first-aid-room-clinic-supplies/);
  assert.match(menu[0], /category=emergency-preparedness-rescue/);
  assert.match(menu[0], /category=biohazard-infection-control/);
  assert.doesNotMatch(menu[0], /group=prestan|Other Supplies|Other Safety Supplies|AED Accessories/);
}
const appSource = fs.readFileSync('app.js', 'utf8');
assert.match(appSource, /href="\/shop\?category=aeds" data-link>Shop AEDs<\/a>|href="\/shop\?group=aeds" data-link>Shop AEDs<\/a>/);
assert.match(fs.readFileSync('sitemap.xml', 'utf8'), /<loc>https:\/\/www\.soteriaservices\.net\/aed-configurator<\/loc>/);
console.log('Equipment search and filter checks passed.');
