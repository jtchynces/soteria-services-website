const fs = require('fs');
const path = require('path');

const SITE = 'https://www.soteriaservices.net';

const PUBLIC_PAGES = [
  '/',
  '/first-aid-training',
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
  '/aed-configurator',
  '/mask-fit-testing',
  '/soteria-pulse',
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

async function publicProductIds() {
  const previous = process.env.SOS_PRICED_CATALOGUE;
  process.env.SOS_PRICED_CATALOGUE = 'true';
  try {
    const { getProductList } = require('../lib/content');
    const products = await getProductList(null);
    const ids = [];
    const seen = new Set();
    for (const product of products) {
      if (!product || product.enabled === false) continue;
      const id = safeProductId(product.id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
    ids.sort();
    return ids;
  } finally {
    if (previous === undefined) delete process.env.SOS_PRICED_CATALOGUE;
    else process.env.SOS_PRICED_CATALOGUE = previous;
  }
}

function buildSitemapXml(productIds, lastmod) {
  const urls = PUBLIC_PAGES.map(pageLoc);
  for (const id of productIds) {
    const safe = safeProductId(id);
    if (safe) urls.push(pageLoc('/products/' + encodeURIComponent(safe)));
  }
  const blocked = /\/checkout(?:\/|$)|\/cart(?:\/|$)|\/shop-equipment(?:\/|$)/;
  const body = urls.filter((loc) => !blocked.test(new URL(loc).pathname)).map((loc) => {
    return `  <url><loc>${xmlEscape(loc)}</loc><lastmod>${lastmod}</lastmod></url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function sitemapXml(lastmod = new Date().toISOString().slice(0, 10)) {
  return buildSitemapXml(await publicProductIds(), lastmod);
}

async function writeSitemap(file, lastmod) {
  const xml = await sitemapXml(lastmod);
  fs.writeFileSync(file, xml);
  return xml;
}

function copyProductShells(distDir, indexFile, ids) {
  for (const id of ids) {
    const safe = safeProductId(id);
    if (!safe) continue;
    const target = path.join(distDir, 'products', safe);
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(indexFile, path.join(target, 'index.html'));
  }
}

module.exports = {
  SITE,
  PUBLIC_PAGES,
  safeProductId,
  publicProductIds,
  buildSitemapXml,
  sitemapXml,
  writeSitemap,
  copyProductShells
};

if (require.main === module) {
  const target = path.join(__dirname, '..', 'sitemap.xml');
  writeSitemap(target).then(() => {
    console.log('Wrote ' + target);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
