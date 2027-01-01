const fs = require('fs');
const path = require('path');
const ProductSlugs = require('../lib/product-slugs');
const CatalogueSections = require('../catalogue-sections');
const { INTERNAL_PRODUCT_SLUGS } = require('../lib/indexing');

const SITE = 'https://www.soteriaservices.net';

const PUBLIC_PAGES = [
  '/',
  '/corporate-training',
  '/courses',
  '/online-courses',
  '/shop',
  '/medical-services',
  '/medical-coverage-request',
  '/emergency-management',
  '/health-safety',
  '/about',
  '/aed-sales-programs',
  '/aed-sales-chatham-kent',
  '/first-aid-training-wallaceburg',
  '/first-aid-training-chatham-kent',
  '/first-aid-training-sarnia',
  '/first-aid-training-windsor',
  '/first-aid-training-london',
  '/aed-configurator',
  '/soteria-ready',
  '/why-soteria',
  '/contact',
  '/request-quote',
  '/privacy-policy',
  '/terms-of-use',
  '/accessibility-statement'
];

function safeProductId(id) {
  const value = String(id || '');
  if (!/^[A-Za-z0-9._~-]+$/.test(value)) return '';
  return value;
}

function xmlEscape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function pageLoc(pathname) {
  return pathname === '/' ? SITE + '/' : SITE + pathname;
}

function indexableProduct(product) {
  if (!product || product.enabled === false || product.training_suppressed) return false;
  if (require('../catalogue-sections').isSupplierTrainingCourse(product)) return false;
  // Keep Soteria Pulse inquiry rows out of the public sitemap. Pulse oximeters stay.
  if (/soteria[-\s]?pulse/i.test([product.id, product.name, product.category].join(' '))) return false;
  if (/mask[\s-]*fit|respirator fit|\bfit testing\b/i.test([product.id, product.name, product.category, product.description].join(' '))) return false;
  return !!safeProductId(product.id);
}

function publishedDatabaseRows() {
  const quote = require('../lib/sos-quote-catalog');
  const extras = require('../config/published-database-products.json');
  return [...quote, ...extras];
}

async function databaseRows() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (url && key) {
    try {
      const { createClient } = require('@supabase/supabase-js');
      const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
      const { data, error } = await supabase
        .from('products')
        .select('id,category,name,description,amount,currency,tax_behavior,inventory_status,image_url,mode,enabled')
        .order('updated_at', { ascending: false });
      if (!error && Array.isArray(data)) return data;
      console.warn('Sitemap could not read published products from Supabase; using the checked-in catalogue.');
    } catch (error) {
      console.warn('Sitemap could not read published products from Supabase; using the checked-in catalogue.');
    }
  }
  return publishedDatabaseRows();
}

async function withPricedCatalogue(run) {
  const previous = process.env.SOS_PRICED_CATALOGUE;
  process.env.SOS_PRICED_CATALOGUE = 'true';
  try {
    return await run();
  } finally {
    if (previous === undefined) delete process.env.SOS_PRICED_CATALOGUE;
    else process.env.SOS_PRICED_CATALOGUE = previous;
  }
}

async function publicProducts() {
  return withPricedCatalogue(async () => {
    const { getProductList } = require('../lib/content');
    const rows = await databaseRows();
    const db = { from: () => ({ select: () => ({ order: async () => ({ data: rows, error: null }) }) }) };
    const products = await getProductList(db);
    const list = [];
    const seen = new Set();
    for (const product of products) {
      if (!indexableProduct(product)) continue;
      const id = safeProductId(product.id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      list.push({ ...product, id });
    }
    list.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    ProductSlugs.use(list);
    return list;
  });
}

async function publicProductIds() {
  return (await publicProducts()).map((product) => product.id);
}

function entrySlug(entry) {
  if (entry && typeof entry === 'object') return ProductSlugs.publicSlug(entry);
  return ProductSlugs.publicSlug({ id: entry });
}

function buildSitemapXml(productIds, lastmod) {
  const list = Array.isArray(productIds) ? productIds : [];
  const objects = list.filter((entry) => entry && typeof entry === 'object' && entry.id);
  if (objects.length) ProductSlugs.use(objects);
  const urls = PUBLIC_PAGES.map(pageLoc);
  for (const entry of list) {
    if (entry && typeof entry === 'object' && CatalogueSections.isInternalNonProduct(entry)) continue;
    const rawId = typeof entry === 'object' ? entry.id : entry;
    if (CatalogueSections.isInternalNonProduct({ id: rawId })) continue;
    const safe = safeProductId(entrySlug(entry));
    if (safe && !INTERNAL_PRODUCT_SLUGS.has(safe)) urls.push(pageLoc('/products/' + encodeURIComponent(safe)));
  }
  const blocked = /\/checkout(?:\/|$)|\/cart(?:\/|$)|\/shop-equipment(?:\/|$)/;
  const body = urls.filter((loc) => !blocked.test(new URL(loc).pathname)).map((loc) => {
    return `  <url><loc>${xmlEscape(loc)}</loc><lastmod>${lastmod}</lastmod></url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function sitemapXml(lastmod = new Date().toISOString().slice(0, 10)) {
  return buildSitemapXml(await publicProducts(), lastmod);
}

async function writeSitemap(file, lastmod) {
  const xml = await sitemapXml(lastmod);
  fs.writeFileSync(file, xml);
  return xml;
}

const LEGACY_REDIRECTS = path.join(__dirname, '..', 'data', 'legacy-product-redirects.json');

function writeLegacyRedirects(file, products) {
  ProductSlugs.use(products);
  const map = ProductSlugs.legacyMap();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n');
  return map;
}

function copyProductShells(distDir, indexFile, products) {
  const { applyProductHtml, fillProductMain, productMainInner } = require('../lib/product-page-html');
  const { captureProductPages } = require('../lib/prerender');
  const records = (Array.isArray(products) ? products : []).filter((entry) => entry && typeof entry === 'object' && entry.id);
  if (records.length) ProductSlugs.use(records);
  const shell = fs.readFileSync(indexFile, 'utf8');
  const pages = captureProductPages(records);
  for (const entry of products) {
    const product = entry && typeof entry === 'object' ? entry : { id: entry, name: entry, description: '' };
    const safe = safeProductId(ProductSlugs.publicSlug(product));
    if (!safe || safe.startsWith('sos-')) continue;
    const captured = pages.get(product.id);
    if (!captured || captured.slug !== safe) throw new Error('Product shell slug does not match the public address for ' + product.id);
    const target = path.join(distDir, 'products', safe);
    fs.mkdirSync(target, { recursive: true });
    const stamped = fillProductMain(applyProductHtml(shell, product), productMainInner(captured));
    fs.writeFileSync(path.join(target, 'index.html'), stamped);
  }
}

module.exports = {
  SITE,
  PUBLIC_PAGES,
  safeProductId,
  indexableProduct,
  publicProducts,
  publicProductIds,
  buildSitemapXml,
  sitemapXml,
  writeSitemap,
  copyProductShells,
  writeLegacyRedirects,
  LEGACY_REDIRECTS
};

if (require.main === module) {
  const target = path.join(__dirname, '..', 'sitemap.xml');
  publicProducts().then((products) => {
    writeLegacyRedirects(LEGACY_REDIRECTS, products);
    return writeSitemap(target);
  }).then(() => {
    console.log('Wrote ' + target);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
