const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { publicProducts, copyProductShells, buildSitemapXml } = require('./generate-sitemap');
const ProductSlugs = require('../lib/product-slugs');
const CatalogueSections = require('../catalogue-sections');

const SUPPLIER = /sostor\.com|SOS Emergency Response Technologies|SOS Technologies|\bSOSTOR\b|supplied through/i;

function esc(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function money(cents) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format((Number(cents) || 0) / 100);
}

function showsPrice(product) {
  return !!(product && !product.contact_for_pricing && product.price_verified === true && Number(product.amount) > 0);
}

function mainOf(html) {
  const match = String(html).match(/<main id="app">([\s\S]*?)<\/main>/);
  assert.ok(match, 'product shell is missing <main>');
  return match[1];
}

(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.VITE_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_ANON_KEY;
  delete process.env.VITE_SUPABASE_ANON_KEY;

  const products = await publicProducts();
  assert.ok(products.length > 1500, 'catalogue should cover the full store');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'soteria-product-html-'));
  fs.writeFileSync(path.join(root, 'index.html'), fs.readFileSync('index.html'));
  copyProductShells(root, path.join(root, 'index.html'), products);

  const productDir = path.join(root, 'products');
  const slugs = fs.readdirSync(productDir).filter((name) => fs.existsSync(path.join(productDir, name, 'index.html')));
  assert.equal(slugs.length, products.length, 'one static page per catalogue product');
  assert.equal(slugs.some((slug) => slug.startsWith('sos-')), false, 'retired sos- addresses are redirects, not files');
  assert.equal(new Set(slugs).size, slugs.length);

  const xml = buildSitemapXml(products, '2026-12-09');
  const locs = new Set([...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]));
  const priced = [];
  const quote = [];
  const outOfStock = [];
  const withSpecs = [];

  for (const product of products) {
    const slug = ProductSlugs.publicSlug(product);
    assert.equal(slug.startsWith('sos-'), false, product.id);
    const file = path.join(productDir, slug, 'index.html');
    assert.equal(fs.existsSync(file), true, slug);
    const html = fs.readFileSync(file, 'utf8');
    const main = mainOf(html);
    const canonical = 'https://www.soteriaservices.net/products/' + encodeURIComponent(slug);
    assert.match(html, new RegExp('<link rel="canonical" href="' + canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
    assert.match(html, new RegExp('property="og:url" content="' + canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
    assert.match(html, /property="og:image" content="https:\/\/[^"]+"/);
    assert.match(html, new RegExp('data-prerender="' + ('/products/' + slug).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
    assert.doesNotMatch(html, /href="\/products\/sos-/);
    assert.doesNotMatch(html, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/sos-/);
    if (CatalogueSections.isInternalNonProduct(product)) {
      assert.equal(locs.has(canonical), false, canonical);
      assert.match(html, /name="robots" content="noindex"/, slug);
    } else {
      assert.ok(locs.has(canonical), canonical);
      assert.doesNotMatch(html, /name="robots" content="noindex"/, slug);
    }
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json" id="schema-json">([\s\S]*?)<\/script>/)[1]);
    const graph = JSON.stringify(schema);
    assert.match(graph, new RegExp(canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.doesNotMatch(graph, /\/products\/sos-/);
    assert.doesNotMatch(main, SUPPLIER);
    assert.doesNotMatch(graph, SUPPLIER);
    assert.ok(main.includes(esc(product.name)), product.id + ' name');
    if (CatalogueSections.isTrainingProduct(product) || CatalogueSections.isRedCrossCourse(product)) {
      assert.doesNotMatch(main, /data-image-placeholder=/);
      assert.doesNotMatch(main, /placeholder/i);
    } else {
      assert.match(main, /<img\b[^>]*\balt="[^"]+"[^>]*\bwidth="\d+"[^>]*\bheight="\d+"/);
    }
    const description = String(product.description || '').trim();
    if (description.length >= 12) assert.ok(main.includes(esc(description.slice(0, 40))), product.id + ' description');
    if (showsPrice(product)) {
      assert.ok(main.includes('<strong>' + money(product.amount) + '</strong>'), product.id + ' price');
      priced.push(product);
    } else {
      assert.match(main, /<strong>Price on request<\/strong>/);
      assert.doesNotMatch(main, new RegExp('<strong>' + money(product.amount).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</strong>'));
      quote.push(product);
    }
    if (CatalogueSections.knownOutOfStock(product)) {
      assert.match(main, /Request a Quote/);
      assert.doesNotMatch(main, /data-quote-add=/);
      outOfStock.push(product);
    }
    if (Array.isArray(product.specs) && product.specs.length) {
      assert.match(main, /<h2>Specifications<\/h2>/);
      const spec = String(product.specs[0]).replace(/\s+/g, ' ').trim();
      assert.ok(spec && main.includes(esc(spec)), product.id + ' spec');
      withSpecs.push(product);
    }
    if (product.category) assert.ok(main.includes(esc(product.category)), product.id + ' category');
  }

  assert.ok(priced.length > 1000, 'verified prices are in the static HTML');
  assert.ok(quote.length > 0, 'quote-only products are in the static HTML');
  assert.ok(outOfStock.length > 0, 'out-of-stock products stay quote-only');
  assert.ok(withSpecs.length > 1000, 'specs are in the static HTML');
  const sample = [priced[0], priced[Math.floor(priced.length / 2)], quote[0], outOfStock[0], withSpecs[0]];
  for (const product of sample) {
    const html = fs.readFileSync(path.join(productDir, ProductSlugs.publicSlug(product), 'index.html'), 'utf8');
    assert.ok(mainOf(html).includes(esc(product.name)));
  }

  console.log(JSON.stringify({
    productPages: slugs.length,
    priced: priced.length,
    quote: quote.length,
    outOfStock: outOfStock.length,
    withSpecs: withSpecs.length
  }));
  for (const id of ['sos-web-deposit', 'sos-web-travel', 'sos-web-discount', 'sos-web-commission']) {
    assert.equal(CatalogueSections.isInternalNonProduct(products.find((product) => product.id === id)), true, id);
  }
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /CatalogueSections\.isInternalNonProduct\(product\)/);
  console.log('Product HTML checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
