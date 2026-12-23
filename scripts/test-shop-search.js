const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const listeners = {};
const elements = { 'shop-search':{ value:'' }, 'shop-category':{ value:'' }, 'shop-results':{ innerHTML:'' } };
const catalog = [
  { name:'Lifeline AED', category:'AED Sales', description:'Defibrillator' },
  { name:'BZK Antiseptic', category:'First aid kits', description:'Towelette' },
  { name:'PRESTAN Adult', category:'PRESTAN Equipment', description:'Manikin' },
  { name:'Adult Pads', category:'AED Pads & Batteries', description:'Replacement pads' },
  { name:'AED Wall Cabinet', category:'AED Accessories', description:'Cabinet' },
  { name:'ZOLL AED 3', category:'AED Devices', description:'Defibrillator' },
  { name:'Nitrile Gloves', category:'Gloves', description:'Exam gloves' },
  { name:'Training Program', category:'First Aid Supplies', description:'Training Program' },
  { name:'Little Anne Lungs', category:'Manikins & Supplies', description:'For use with a CPR training manikin' },
  { name:'Deluxe Skeleton', category:'Manikins & Supplies', description:'Deluxe Skeleton Reproduction' },
  { name:'CPR Prompt Heads', category:'CPR Prompt', description:'Extra head pack' }
];
const canonical = { href: 'https://www.soteriaservices.net/shop' };
const ogUrl = { content: 'https://www.soteriaservices.net/shop' };
const context = { document:{ title:'', addEventListener(name, cb){ listeners[name] = cb; }, getElementById(id){ return elements[id]; }, querySelector(selector){ if (selector === 'link[rel="canonical"]') return { setAttribute(name, value){ if (name === 'href') canonical.href = value; } }; if (selector === 'meta[property="og:url"]') return { setAttribute(name, value){ if (name === 'content') ogUrl.content = value; } }; return null; } }, products:() => catalog, productCard:p => `<article>${p.name}</article>`, location:{search:''}, URLSearchParams, esc:String, hero:(title, summary) => `<h1>${title}</h1><p>${summary}</p>` };
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8'), context);
elements['shop-search'].value = 'antiseptic';
listeners.input({ target:{ id:'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /BZK Antiseptic/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Lifeline AED/);
elements['shop-search'].value = '';
elements['shop-category'].value = 'PRESTAN Equipment';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /PRESTAN Adult/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /BZK Antiseptic/);

context.location.search = '?group=aed-accessories';
elements['shop-search'].value = '';
elements['shop-category'].value = '';
listeners.input({ target:{ id:'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /Adult Pads/);
assert.match(elements['shop-results'].innerHTML, /AED Wall Cabinet/);
assert.match(elements['shop-results'].innerHTML, /AED Pads &amp; Batteries|AED Pads & Batteries/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /ZOLL AED 3/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Lifeline AED/);
elements['shop-category'].value = 'AED Accessories';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /AED Wall Cabinet/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Adult Pads/);
elements['shop-category'].value = 'AED Devices';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /ZOLL AED 3/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Adult Pads/);
assert.equal(context.document.title, 'Shop AEDs and First Aid Equipment | Soteria Services');

context.location.search = '?category=AED%20Accessories';
const singleCategory = context.shopEquipment();
assert.match(singleCategory, /<h1>Shop Equipment<\/h1>/);
assert.match(singleCategory, /<option value="AED Accessories" selected>/);
assert.match(singleCategory, /<option value="AED Pads & Batteries"/);
assert.match(singleCategory, /AED Wall Cabinet/);
assert.doesNotMatch(singleCategory, /Adult Pads/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop');

context.location.search = '?group=aed-accessories';
const grouped = context.shopEquipment();
assert.match(grouped, /<h1>AED Accessories<\/h1>/);
assert.match(grouped, /AED pads, batteries, and accessories\./);
assert.match(grouped, /<option value="">All categories<\/option>/);
assert.match(grouped, /<option value="AED Devices"/);
assert.match(grouped, /<option value="AED Pads & Batteries"/);
assert.match(grouped, /<option value="AED Accessories"/);
assert.match(grouped, /Adult Pads/);
assert.match(grouped, /AED Wall Cabinet/);
assert.doesNotMatch(grouped, /ZOLL AED 3/);
assert.doesNotMatch(grouped, /All courses|aed-configurator/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?group=aed-accessories');
assert.equal(ogUrl.content, 'https://www.soteriaservices.net/shop?group=aed-accessories');
assert.equal(context.document.title, 'AED Accessories | Soteria Services');

context.location.search = '';
const allProducts = context.shopEquipment();
assert.match(allProducts, /<h1>Shop Equipment<\/h1>/);
assert.match(allProducts, /ZOLL AED 3/);
assert.match(allProducts, /Adult Pads/);
assert.doesNotMatch(allProducts, /shop-pager/);
assert.match(allProducts, /<div class="actions"><a class="btn" href="\/shop\?group=aeds" data-link>Shop AEDs<\/a><\/div>/);
assert.match(allProducts, /id="wsib-aed-reimbursement"/);
assert.match(allProducts, /\$2,500 per AED/);
assert.doesNotMatch(allProducts, /class="wsib-aed-wrap" hidden/);
assert.doesNotMatch(allProducts, /All courses|aed-configurator|Build an AED Package/);

assert.equal(context.isTrainingManikinProduct({ category:'CPR Prompt', name:'CPR Prompt Heads', description:'Extra head pack' }), true);
assert.equal(context.isTrainingManikinProduct({ category:'Manikins & Supplies', name:'Little Anne Lungs', description:'For use with a CPR training manikin' }), true);
assert.equal(context.isTrainingManikinProduct({ category:'Manikins & Supplies', name:'Deluxe Skeleton', description:'Deluxe Skeleton Reproduction' }), false);
assert.equal(context.isCourseOrService({ category:'CPR', name:'Standard First Aid Training', description:'Standard First Aid Training' }), true);
assert.equal(context.isCourseOrService({ category:'First Aid Supplies', name:'Training Program', description:'Training Program' }), true);
assert.equal(context.isOtherSupply({ name:'Nitrile Gloves', category:'Gloves', description:'Exam gloves', enabled:true }), true);
assert.equal(context.isOtherSupply({ name:'Deluxe Skeleton', category:'Manikins & Supplies', description:'Deluxe Skeleton Reproduction', enabled:true }), true);
assert.equal(context.isOtherSupply({ name:'ZOLL AED 3', category:'AED Devices', description:'Defibrillator', enabled:true }), false);
assert.equal(context.isMenuAedProduct({ name:'ZOLL AED 3', category:'AED Devices' }), true);
assert.equal(context.isMenuAedProduct({ name:'Lifeline AED', category:'AED Sales' }), true);
assert.equal(context.isMenuAedProduct({ name:'LP1000', category:'Stryker', mode:'request_quote', amount:0 }), true);
assert.equal(context.isMenuAedProduct({ name:'Adult Pads', category:'AED Pads & Batteries' }), false);

canonical.href = 'https://www.soteriaservices.net/shop';
ogUrl.content = canonical.href;
context.location.search = '?category=AED%20Devices';
const devicesOnly = context.shopEquipment();
assert.match(devicesOnly, /<h1>Shop Equipment<\/h1>/);
assert.match(devicesOnly, /<option value="AED Devices" selected>/);
assert.match(devicesOnly, /ZOLL AED 3/);
assert.doesNotMatch(devicesOnly, /Lifeline AED/);
assert.doesNotMatch(devicesOnly, /Adult Pads/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop');

context.location.search = '?group=aeds';
const aeds = context.shopEquipment();
assert.match(aeds, /<h1>AEDs<\/h1>/);
assert.match(aeds, /AED devices and packages\./);
assert.match(aeds, /ZOLL AED 3/);
assert.match(aeds, /Lifeline AED/);
assert.doesNotMatch(aeds, /Adult Pads/);
assert.doesNotMatch(aeds, /AED Wall Cabinet/);
assert.doesNotMatch(aeds, /PRESTAN Adult/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?group=aeds');
assert.equal(ogUrl.content, 'https://www.soteriaservices.net/shop?group=aeds');
assert.equal(context.document.title, 'AEDs | Soteria Services');
assert.match(aeds, /<p class="aed-package-link">Choose an AED to configure compatible add-ons and Soteria Ready on its product page\.<\/p>/);
assert.match(aeds, /id="wsib-aed-reimbursement"/);
assert.match(aeds, /href="https:\/\/www\.wsib\.ca\/en\/AED" target="_blank" rel="noopener noreferrer"/);
assert.doesNotMatch(aeds, /class="wsib-aed-wrap" hidden/);
assert.doesNotMatch(aeds, /class="btn"[^>]*>Build an AED Package|aed-configurator/);
assert.doesNotMatch(aeds, /All courses/);
assert.equal(context.isOtherSupply({ name:'Training Program', category:'First Aid Supplies', description:'Training Program', enabled:true }), false);
assert.equal(context.isPrestanTrainingProduct({ name:'Little Anne Lungs', category:'Manikins & Supplies', description:'For use with a CPR training manikin' }), true);
assert.equal(context.isPrestanTrainingProduct({ name:'PRESTAN Adult', category:'PRESTAN Equipment', description:'Manikin' }), true);

context.location.search = '?group=prestan';
const prestan = context.shopEquipment();
assert.match(prestan, /<h1>Prestan Training<\/h1>/);
assert.match(prestan, /PRESTAN Adult/);
assert.match(prestan, /Little Anne Lungs/);
assert.match(prestan, /CPR Prompt Heads/);
assert.doesNotMatch(prestan, /Deluxe Skeleton/);
assert.doesNotMatch(prestan, /ZOLL AED 3/);
assert.doesNotMatch(prestan, /Nitrile Gloves/);
assert.doesNotMatch(prestan, /All courses|aed-configurator/);
assert.match(prestan, /class="wsib-aed-wrap" hidden/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?group=prestan');
assert.equal(context.document.title, 'Prestan Training | Soteria Services');

context.location.search = '?group=supplies';
const suppliesPage = context.shopEquipment();
assert.match(suppliesPage, /<h1>Other Supplies<\/h1>/);
assert.match(suppliesPage, /First aid and workplace safety supplies\./);
assert.match(suppliesPage, /Nitrile Gloves/);
assert.match(suppliesPage, /Deluxe Skeleton/);
assert.doesNotMatch(suppliesPage, /Training Program/);
assert.doesNotMatch(suppliesPage, /Little Anne Lungs/);
assert.doesNotMatch(suppliesPage, /BZK Antiseptic/);
assert.doesNotMatch(suppliesPage, /Adult Pads/);
assert.doesNotMatch(suppliesPage, /All courses|aed-configurator/);
assert.match(suppliesPage, /class="wsib-aed-wrap" hidden/);
assert.match(suppliesPage, /<option value="Gloves"/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?group=supplies');
assert.equal(ogUrl.content, 'https://www.soteriaservices.net/shop?group=supplies');

const many = Array.from({ length: 49 }, (_, index) => ({ name: 'Glove ' + index, category: 'Gloves', description: 'Nitrile', enabled: true }));
const suppliesGroup = context.shopGroup('?group=supplies');
const firstPage = context.shopResultsMarkup(many, '', '', suppliesGroup, 1);
const secondPage = context.shopResultsMarkup(many, '', '', suppliesGroup, 2);
assert.match(firstPage, /Showing 1–48 of 49/);
assert.match(firstPage, /Glove 0/);
assert.doesNotMatch(firstPage, /Glove 48/);
assert.match(secondPage, /Showing 49–49 of 49/);
assert.match(secondPage, /Glove 48/);
assert.equal((firstPage.match(/<article>/g) || []).length + (secondPage.match(/<article>/g) || []).length, 49);

context.location.search = '';
const unpaged = context.shopResultsMarkup(many, '', '', null, 1);
assert.equal((unpaged.match(/<article>/g) || []).length, 49);
assert.doesNotMatch(unpaged, /shop-pager/);

for (const file of ['index.html', '404.html']) {
  const html = fs.readFileSync(file, 'utf8');
  const menu = html.match(/id="nav-shop"[\s\S]*?<\/div>/);
  assert.ok(menu, file);
  assert.match(menu[0], /href="\/shop"(?: data-link)?>All Products<\/a><a href="\/shop\?group=aeds"(?: data-link)?>AEDs<\/a><a href="\/shop\?group=aed-accessories"(?: data-link)?>AED Accessories<\/a><a href="\/shop\?category=First%20Aid%20Kits%20%26%20Refills"(?: data-link)?>First Aid Kits<\/a><a href="\/shop\?group=prestan"(?: data-link)?>Prestan Training<\/a><a href="\/shop\?group=supplies"(?: data-link)?>Other Supplies<\/a>/);
  assert.doesNotMatch(menu[0], /aed-sales-programs|AED Programs|aed-configurator|AED Configurator/);
}
const appSource = fs.readFileSync('app.js', 'utf8');
assert.match(appSource, /'\/aed-sales-programs':\(\)=>servicePage\('aed-sales-programs'\)/);
assert.match(appSource, /href="\/shop\?group=aeds" data-link>Shop AEDs<\/a>/);
assert.doesNotMatch(appSource, /Open AED Configurator|Build an AED Package/);
assert.match(fs.readFileSync('sitemap.xml', 'utf8'), /<loc>https:\/\/www\.soteriaservices\.net\/aed-configurator<\/loc>/);
const productDetail = appSource.split(/\r?\n/).find((line) => line.startsWith('function productDetail('));
const detailContext = {
  isMenuAedProduct: context.isMenuAedProduct,
  CatalogueSections: { productBreadcrumbMarkup: () => '', productSpecsMarkup: () => '', productActionKind: () => 'cart' },
  route: () => '/products/zoll',
  products: () => [{ id: 'zoll', name: 'ZOLL AED 3', category: 'AED Devices', description: 'Defibrillator', tag: '' }],
  hero: (title) => '<h1>' + title + '</h1>',
  esc: String,
  money: (cents) => '$' + (Number(cents) / 100).toFixed(2),
  productImage: () => '',
  stockPill: () => '',
  productPriceMarkup: () => '',
  availabilityMarkup: () => '',
  productAction: () => '<button class="btn" data-quote-add="zoll">Add to Cart</button>',
  productDescription: () => '<p>Defibrillator</p>'
};
vm.createContext(detailContext);
vm.runInContext(['aed-sheet.js', 'aed-catalog.js', 'aed-inline.js'].map((file) => fs.readFileSync(file, 'utf8')).join('\n') + '\n' + productDetail + '\nthis.html = productDetail();', detailContext);
assert.doesNotMatch(detailContext.html, /Build an AED Package|aed-configurator|aed-package-link/);
assert.match(detailContext.html, /Includes Soteria Ready Bronze/);
detailContext.products = () => [{ id: 'pads', name: 'Adult Pads', category: 'AED Pads & Batteries', description: 'Pads', tag: '' }];
detailContext.route = () => '/products/pads';
vm.runInContext('this.pads = productDetail();', detailContext);
assert.doesNotMatch(detailContext.pads, /aed-configurator|Soteria Ready/);
detailContext.products = () => [{ id: 'zoll', name: 'ZOLL AED 3', category: 'AED Devices', description: 'Defibrillator', tag: '', amount: 255500, price_verified: true }];
detailContext.route = () => '/products/zoll';
detailContext.CatalogueSections = Object.assign({}, detailContext.CatalogueSections, { productActionKind: () => 'cart' });
vm.runInContext('this.configured = productDetail();', detailContext);
assert.match(detailContext.configured, /id="aed-inline-config"/);
assert.match(detailContext.configured, /Soteria Ready/);
assert.match(detailContext.configured, /Compare Soteria Ready tiers/);
assert.match(detailContext.configured, /No upgrade — Bronze \(included\)/);
assert.doesNotMatch(detailContext.configured, /Build an AED Package|aed-configurator/);
assert.equal((detailContext.configured.match(/Add to Cart/g) || []).length, 1);
detailContext.products = () => [{ id: 'sos-zoll-aed-3', name: 'ZOLL AED 3', category: 'AED Sales', description: 'Defibrillator', tag: '', mode: 'request_quote', amount: 0, enabled: true }];
detailContext.route = () => '/products/sos-zoll-aed-3';
detailContext.CatalogueSections = Object.assign({}, detailContext.CatalogueSections, { productActionKind: () => 'quote' });
detailContext.productPriceMarkup = () => '<p><strong>Price on request</strong></p>';
detailContext.productAction = () => '<a class="btn" href="/request-quote">Request a Quote</a>';
vm.runInContext('this.preview = productDetail();', detailContext);
assert.match(detailContext.preview, /id="aed-inline-config"/);
assert.match(detailContext.preview, /data-aed-inline-quote="sos-zoll-aed-3"/);
assert.match(detailContext.preview, /Request a Quote/);
assert.match(detailContext.preview, /Soteria Ready/);
assert.doesNotMatch(detailContext.preview, /data-aed-inline-add=/);
console.log('Equipment search and filter checks passed.');
