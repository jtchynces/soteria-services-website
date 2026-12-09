const assert = require('node:assert/strict');
const fs = require('node:fs');
const { publicProducts, buildSitemapXml, LEGACY_REDIRECTS } = require('./generate-sitemap');
const ProductSlugs = require('../lib/product-slugs');
const { legacyDestination, legacyProductRedirect } = require('../lib/legacy-product-redirect');

(async () => {
  const products = await publicProducts();
  ProductSlugs.use(products);
  const map = ProductSlugs.legacyMap();
  const onDisk = JSON.parse(fs.readFileSync(LEGACY_REDIRECTS, 'utf8'));
  assert.deepEqual(onDisk, map);
  const collisions = ProductSlugs.collisions();
  const existing = collisions.filter((entry) => entry.against === 'existing');
  assert.deepEqual(existing, []);
  const slugs = new Set();
  const nonSos = new Set(products.filter((product) => !String(product.id).startsWith('sos-')).map((product) => product.id));
  let changed = 0;
  for (const product of products) {
    const slug = ProductSlugs.publicSlug(product);
    assert.equal(slugs.has(slug), false, slug);
    slugs.add(slug);
    assert.equal(slug.startsWith('sos-'), false, product.id + ' -> ' + slug);
    assert.match(slug, /^[a-z0-9-]+$/);
    if (String(product.id).startsWith('sos-')) {
      changed += 1;
      assert.notEqual(slug, product.id);
      assert.equal(map[product.id], slug);
      assert.equal(legacyDestination(product.id, ''), '/products/' + slug);
      assert.equal(legacyDestination(product.id, '?source=check'), '/products/' + slug + '?source=check');
      assert.equal(ProductSlugs.findProduct(products, product.id).id, product.id);
    } else {
      assert.equal(slug, product.id);
      assert.equal(map[product.id], undefined);
      assert.equal(legacyDestination(product.id, ''), '');
    }
    assert.equal(ProductSlugs.findProduct(products, slug).id, product.id);
    assert.equal(nonSos.has(slug) && slug !== product.id, false, slug);
  }
  assert.equal(legacyDestination('zoll-aed-plus', ''), '');
  assert.equal(legacyDestination('not-a-real-product', ''), '');
  assert.equal(map['sos-zoll-aed-plus'], 'zoll-aed-plus');
  assert.equal(map['sos-zoll-aed-3'], 'zoll-aed-3');
  assert.equal(map['sos-zoll-aed-3-battery'], 'zoll-aed-3-battery');
  assert.equal(map['sos-prestan-adult-2000'], 'prestan-adult-2000');
  assert.equal(map['sos-defibtech-lifeline'], 'defibtech-lifeline');
  const take2 = products.find((product) => product.id === 'sos-prestan-pp-fm-601m-ms');
  assert.equal(take2.name, 'PRESTAN TAKE2 Kit with CPR Feedback');
  assert.equal(take2.inventory_status, 'unavailable');
  assert.equal(take2.mode, 'request_quote');
  assert.equal(take2.checkout_verified, false);
  assert.equal(map['sos-prestan-pp-fm-601m-ms'], 'prestan-take2-kit-with-cpr-feedback');
  assert.equal(legacyDestination('sos-prestan-pp-fm-601m-ms', '?source=check'), '/products/prestan-take2-kit-with-cpr-feedback?source=check');
  const bag = products.find((product) => product.id === 'sos-web-s01759');
  assert.equal(bag.name, 'Red SOS Bag');
  assert.equal(map['sos-web-s01759'], 'red-sos-bag');
  const xml = buildSitemapXml(products, '2026-12-09');
  assert.equal(/\/products\/sos-/.test(xml), false);
  assert.match(xml, /\/products\/zoll-aed-plus/);
  assert.match(xml, /\/products\/red-sos-bag/);
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const rewrite = vercel.rewrites.find((entry) => entry.source === '/products/:slug(sos-.*)');
  assert.ok(rewrite);
  assert.equal(rewrite.destination, '/api?path=legacy-product&slug=:slug');
  assert.ok(vercel.rewrites.findIndex((entry) => entry.source === '/products/:slug(sos-.*)') < vercel.rewrites.findIndex((entry) => entry.source === '/products/(.*)'));

  const res = {
    status: 0,
    headers: {},
    writeHead(status, headers) { this.status = status; this.headers = headers; },
    end() {}
  };
  legacyProductRedirect({ url: '/api?path=legacy-product&slug=sos-web-s01759&source=check' }, res);
  assert.equal(res.status, 308);
  assert.equal(res.headers.Location, '/products/red-sos-bag?source=check');

  console.log('Public slug checks passed for ' + products.length + ' products, ' + changed + ' redirected addresses, ' + collisions.length + ' catalogue-name collisions, ' + existing.length + ' collisions with an existing non-sos slug.');
  if (collisions.length) {
    console.log(collisions.map((entry) => entry.id + ' -> ' + entry.slug + ' (' + entry.against + ')').join('\n'));
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
