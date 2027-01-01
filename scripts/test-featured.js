const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.NODE_ENV = 'production';

const Featured = require('../featured');
const config = require('../config/featured.json');
const { getProductList } = require('../lib/content');

const expectedParts = ['DCF-E100', 'DCF-100', 'DCF-E2310PCA', 'DCF-E2310CA', 'A16M', 'ZOLL AED PLUS', 'ZOLL AED 3', 'S01389', 'S01377'];

(async () => {
  const list = await getProductList(null);
  const featured = Featured.resolve(list, config);
  assert.ok(featured.products.length >= 8 && featured.products.length <= 12);
  assert.deepEqual(featured.products.slice(0, expectedParts.length).map((product) => product.part_number), expectedParts);
  assert.deepEqual(featured.products.slice(expectedParts.length).map((product) => product.id), ['crc-online-whmis-2015', 'crc-online-dogs-cats', 'crc-online-medical-terminology']);
  assert.deepEqual(featured.tiles.map((tile) => tile.href), ['/soteria-ready', '/courses', '/health-safety']);
  const missing = Featured.resolve(list, { products: ['DCF-E100', 'MISSING-PART-404', 'S01377'], tiles: [{ title: 'Soteria Pulse', href: '/soteria-pulse' }, config.tiles[0]] });
  assert.deepEqual(missing.products.map((product) => product.part_number), ['DCF-E100', 'S01377']);
  assert.deepEqual(missing.tiles.map((tile) => tile.href), ['/soteria-ready']);
  assert.equal(Featured.resolve([{ id: 'soteria-pulse-discovery', name: 'Soteria Pulse Discovery Call', enabled: true }], { products: ['soteria-pulse-discovery'], tiles: [] }).products.length, 0);

  const CatalogueSections = require('../catalogue-sections');
  const context = {
    CatalogueSections,
    Featured,
    featuredConfig: config,
    products: () => list,
    content: () => ({ title: 'Home', summary: 'Summary', body: 'Body' }),
    hero: (title) => '<h1>' + title + '</h1>',
    esc: (value) => String(value || ''),
    cardGrid: (cards) => cards.map((card) => '<a href="' + card.href + '">' + card.t + '</a>').join(''),
    productCard: (product) => '<article data-product="' + product.id + '">' + product.name + '</article>',
    productPath: (product) => '/products/' + product.id,
    productImage: () => '',
    productDescription: (product) => product.description || '',
    productPriceMarkup: () => '',
    availabilityMarkup: () => '',
    productAction: () => '',
    location: { search: '', pathname: '/shop' },
    history: { replaceState() {} },
    URLSearchParams,
    document: { addEventListener() {}, querySelector() { return null; } }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('aed-variants.js', 'utf8'), context);
  const homeLine = fs.readFileSync('app.js', 'utf8').split(/\r?\n/).find((line) => line.startsWith('function home('));
  vm.runInContext(homeLine + '\nthis.homeHtml = home();', context);
  const home = context.homeHtml;
  assert.match(home, /Shop all equipment/);
  assert.match(home, /href="\/shop"/);
  assert.match(home, /All courses/);
  assert.match(home, /href="\/courses"/);
  assert.match(home, /Soteria Ready/);
  assert.match(home, /Training/);
  assert.match(home, /Consulting/);
  for (const product of featured.products) assert.match(home, new RegExp('data-product="' + product.id + '"'));
  const outsider = list.find((product) => product.part_number === 'S01380');
  assert.ok(outsider);
  assert.doesNotMatch(home, new RegExp(outsider.id));
  assert.doesNotMatch(home, /Pulse/);
  assert.ok((home.match(/data-product="/g) || []).length <= 12);

  vm.runInContext(fs.readFileSync('first-aid-training-copy.js', 'utf8') + '\n' + fs.readFileSync('expansion.js', 'utf8') + '\nthis.routes = expansionRoutes;', context);
  const shop = context.routes['/shop']();
  const equipment = context.routes['/shop-equipment']();
  assert.equal(shop, equipment);
  const categories = [...new Set(list.filter((product) => {
    if (CatalogueSections.isInternalNonProduct(product)) return false;
    if (/pulse/i.test(product.name + product.category + product.id)) return false;
    if (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product) || CatalogueSections.isTrainingProduct(product)) return false;
    return CatalogueSections.isEquipmentProduct(product) || CatalogueSections.isAedPageProduct(product);
  }).map((product) => product.category))];
  assert.ok(categories.length > 5);
  assert.equal(categories.includes('Other Safety Supplies'), false);
  for (const category of categories) {
    assert.match(shop, new RegExp(category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), category);
  }
  assert.doesNotMatch(shop, /Other Safety Supplies/);
  assert.match(shop, /id="shop-search"/);
  assert.match(shop, /id="shop-category"/);
  assert.match(shop, /id="shop-brand"/);
  assert.match(shop, /AEDs/);
  assert.match(shop, /<a class="btn" href="\/shop\?category=aeds" data-link>Shop AEDs<\/a>/);
  assert.doesNotMatch(shop, /Build an AED Package/);
  assert.doesNotMatch(shop, /All courses|href="\/courses"/);
  assert.doesNotMatch(shop, /Pulse/);
  const courses = context.routes['/courses']();
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /First aid, CPR, and Professional Responder training for individuals and organizations/);
  assert.doesNotMatch(fs.readFileSync('expansion.js', 'utf8'), /Occupational Health & Safety/);
  assert.match(courses, /Available Training/);
  assert.match(courses, /href="\/online-courses"/);
  assert.match(fs.readFileSync('index.html', 'utf8'), /href="\/shop"/);
  assert.ok(require('../lib/site-routes').APP_ROUTES.includes('shop'));
  assert.match(fs.readFileSync('scripts/build-static.js', 'utf8'), /APP_ROUTES/);
  assert.match(fs.readFileSync('scripts/deploy-assets.js', 'utf8'), /featured\.js/);
  console.log('Featured homepage checks passed.');
  for (const product of featured.products) console.log(product.id + ' | ' + product.name);
})().catch((error) => { console.error(error); process.exitCode = 1; });
