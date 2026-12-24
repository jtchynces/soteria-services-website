const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleApi } = require('./lib/commerce');
const { handleAuthApi } = require('./lib/auth');
const { handleContentApi, publicSettingsHandler, productsHandler } = require('./lib/content');
const { supplierReviewsHandler } = require('./lib/supplier');
const { supplierImportHandler } = require('./lib/supplier-import');
const { isPrerenderedPath, prerenderPublicHtml } = require('./lib/prerender');
const { normalizePathname, isNormalizedSpaPath } = require('./lib/site-routes');
const { applyProductHtml, fillProductMain, productMainInner } = require('./lib/product-page-html');
const { applyPublicAnalyticsHtml } = require('./lib/public-analytics');
const { captureProductPages } = require('./lib/prerender');
const { publicProducts } = require('./scripts/generate-sitemap');
const ProductSlugs = require('./lib/product-slugs');
const { legacyDestination } = require('./lib/legacy-product-redirect');
const { applyIndexingHtml, applyNoindexHeader, isNoindexPath } = require('./lib/indexing');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const index = trimmed.indexOf('=');
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

const port = process.env.PORT || 3000;
const localPreview = process.argv.includes('--local-preview');
const root = __dirname;

function securityHeaders() {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const headers = {};
  for (const group of config.headers || []) {
    if (group.source !== '/(.*)') continue;
    for (const header of group.headers || []) {
      if (header && header.key) headers[header.key] = String(header.value);
    }
  }
  return headers;
}

const responseSecurityHeaders = securityHeaders();

function applySecurityHeaders(res) {
  for (const [key, value] of Object.entries(responseSecurityHeaders)) res.setHeader(key, value);
}
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf'
};

let publishedProducts;
let productPages;
async function publishedProduct(id) {
  if (!publishedProducts) {
    publishedProducts = new Map();
    const list = await publicProducts();
    ProductSlugs.use(list);
    for (const product of list) {
      publishedProducts.set(product.id, product);
      publishedProducts.set(ProductSlugs.publicSlug(product), product);
    }
    productPages = captureProductPages(list);
  }
  return publishedProducts.get(id) || null;
}

const server = http.createServer(async (req, res) => {
  applySecurityHeaders(res);
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const permanentRedirects = {
    '/event-medical-services': '/medical-services',
    '/remote-medical-services': '/medical-services',
    '/first-aid-training': '/courses',
    '/soteria-pulse': '/soteria-ready',
    '/shop-equipment': '/shop',
    '/products': '/shop',
    '/products/paramedic-scissors': '/products/trauma-shears',
    '/products/scissors-universal-paramedic-s-s': '/products/universal-stainless-steel-scissors',
    '/products/paramedic-hip-holster-nylon': '/products/nylon-hip-holster'
  };
  const movedPermanently = {
    '/mask-fit-testing': '/health-safety'
  };
  const requestPath = url.pathname.replace(/\/$/, '') || '/';
  const legacyProduct = ['GET', 'HEAD'].includes(req.method) && /^\/products\/([^/]+)$/.exec(requestPath);
  if (legacyProduct) {
    let key = legacyProduct[1];
    try { key = decodeURIComponent(key); } catch (error) { key = ''; }
    const location = legacyDestination(key, url.searchParams);
    if (location) {
      res.writeHead(308, {
        Location: location,
        'Cache-Control': 'public, max-age=31536000'
      });
      res.end();
      return;
    }
  }
  if (['GET', 'HEAD'].includes(req.method) && movedPermanently[requestPath]) {
    res.writeHead(301, {
      Location: movedPermanently[requestPath] + url.search,
      'Cache-Control': 'public, max-age=31536000'
    });
    res.end();
    return;
  }
  if (['GET', 'HEAD'].includes(req.method) && permanentRedirects[requestPath]) {
    res.writeHead(308, { Location: permanentRedirects[requestPath] + url.search });
    res.end();
    return;
  }
  if (url.pathname.startsWith('/api/')) {
    if (localPreview && url.pathname === '/api/site-settings') return publicSettingsHandler(req, res, { localPreview: true });
    if (localPreview && url.pathname === '/api/products') return productsHandler(req, res, { localPreview: true });
    if (url.pathname === '/api/admin/supplier-reviews') return supplierReviewsHandler(req, res);
    if (url.pathname === '/api/admin/supplier-import') return supplierImportHandler(req, res);
    const authHandled = await handleAuthApi(req, res, url.pathname);
    if (authHandled !== false) return;
    const contentHandled = await handleContentApi(req, res, url.pathname);
    if (contentHandled !== false) return;
    const handled = await handleApi(req, res, url.pathname);
    if (handled !== false) return;
    res.writeHead(404, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0'
    });
    res.end(JSON.stringify({ error: 'API route not found', path: url.pathname }));
    return;
  }

  const pathname = normalizePathname(url.pathname);
  if (!pathname) return serveNotFound(res);

  const safeUrl = pathname === '/' ? '' : pathname.replace(/^\/+/, '');
  const publicFiles = new Set(['index.html', 'app.js', 'nav.js', 'featured.js', 'catalogue-sections.js', 'first-aid-training-copy.js', 'course-sheets.js', 'expansion.js', 'supplier-admin.js', 'aed-sheet.js', 'aed-catalog.js', 'aed-inline.js', 'quote-cart.js', 'installation-eligibility.js', 'address-complete.js', 'checkout-totals.js', 'analytics.js', 'lib/hst.js', 'lib/shipping.js', 'lib/product-slugs.js', 'lib/structured-data.js', 'styles.css', 'robots.txt', 'sitemap.xml']);
  const publicConfig = new Set(['config/business.js', 'config/shipping.js', 'config/trust-strip.js']);
  const allowedAsset = (/^assets\/[a-zA-Z0-9_./-]+$/.test(safeUrl) || publicConfig.has(safeUrl)) && !safeUrl.split('/').includes('..');
  if (safeUrl && !publicFiles.has(safeUrl) && !allowedAsset && path.extname(safeUrl)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (publicFiles.has(safeUrl) || allowedAsset) {
    const filePath = path.join(root, safeUrl);
    if (!filePath.startsWith(root + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  if (isNormalizedSpaPath(pathname)) {
    await serveSpaShell(res, pathname);
    return;
  }
  return serveNotFound(res);
});

function htmlHeaders() {
  return { 'Content-Type': mimeTypes['.html'] };
}

async function serveSpaShell(res, pathname) {
  const filePath = path.join(root, 'index.html');
  const shell = applyPublicAnalyticsHtml(fs.readFileSync(filePath, 'utf8'));
  if (pathname.startsWith('/products/')) {
    const productMatch = /^\/products\/([^/]+)$/.exec(pathname);
    const product = productMatch ? await publishedProduct(productMatch[1]) : null;
    if (!product) return serveNotFound(res);
    const html = applyIndexingHtml(applyPublicAnalyticsHtml(fillProductMain(applyProductHtml(shell, product), productMainInner(productPages.get(product.id)))), pathname);
    applyNoindexHeader(res, pathname);
    res.writeHead(200, htmlHeaders());
    res.end(html);
    return;
  }
  if (isPrerenderedPath(pathname)) {
    const html = await prerenderPublicHtml(shell, pathname);
    res.writeHead(200, htmlHeaders());
    res.end(html);
    return;
  }
  applyNoindexHeader(res, pathname);
  res.writeHead(200, htmlHeaders());
  res.end(isNoindexPath(pathname) ? applyIndexingHtml(shell, pathname) : shell);
}

function serveNotFound(res) {
  const filePath = path.join(root, '404.html');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  if (!fs.existsSync(filePath)) {
    res.end('Not found');
    return;
  }
  fs.createReadStream(filePath).pipe(res);
}

server.listen(port, localPreview ? '127.0.0.1' : undefined, () => {
  console.log(`Soteria Services site running at http://localhost:${port}${localPreview ? ' (local preview)' : ''}`);
});
