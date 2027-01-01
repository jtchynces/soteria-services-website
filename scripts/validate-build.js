const fs = require('fs');
const vm = require('vm');
const required = [
  'index.html',
  'styles.css',
  'app.js',
  'catalogue-sections.js',
  'aed-variants.js',
  'expansion.js',
  'supplier-admin.js',
  'aed-catalog.js',
  'aed-inline.js',
  'quote-cart.js',
  'server.js',
  'robots.txt',
  'sitemap.xml',
  '.env.example',
  'assets/soteria-logo.svg',
  'assets/soteria-logo.png',
  'assets/soteria-logo-email.png',
  'assets/favicon.svg',
  'config/aed-configurator.json',
  'lib/products.js',
  'lib/sos-quote-catalog.js',
  'lib/sos-first-aid-catalog.js',
  'lib/supplier-import.js',
  'lib/pulse.js',
  'lib/commerce.js',
  'lib/auth.js',
  'lib/content.js',
  'api/index.js',
  'supabase/migrations/001_auth_profiles_roles.sql',
  'supabase/migrations/002_prelaunch_content_storage.sql',
  'supabase/migrations/003_storage_image_uploads.sql'
];
for (const file of required) {
  if (!fs.existsSync(file)) throw new Error('Missing required launch file: ' + file);
}
for (const file of ['app.js','nav.js','catalogue-sections.js','aed-variants.js','expansion.js','supplier-admin.js','aed-catalog.js','aed-inline.js','quote-cart.js','installation-eligibility.js','server.js','lib/products.js','lib/sos-quote-catalog.js','lib/sos-first-aid-catalog.js','lib/pulse.js','lib/commerce.js','lib/installation.js','lib/order-notification.js','lib/customer-confirmation.js','lib/email-layout.js','lib/quote-confirmation.js','lib/order-chat.js','lib/supplier.js','lib/supplier-import.js','api/index.js','lib/auth.js','lib/content.js','lib/merchant-feed.js','first-aid-training-copy.js','local-seo-pages.js','course-sheets.js','lib/first-aid-training-page.js','lib/product-page-html.js','lib/indexing.js','lib/product-slugs.js','lib/legacy-product-redirect.js','lib/structured-data.js','lib/business-profile.js','config/business.js','lib/red-cross-online-courses.js','lib/catalogue-categories.js','lib/aed-included.js','lib/soteria-ready-order.js','lib/soteria-training.js','lib/env-flag.js','lib/hst.js','lib/quote-notification.js','lib/quote-guard.js','lib/checkout-summary.js','lib/canada-post.js','address-complete.js','checkout-totals.js','analytics.js','lib/public-analytics.js','config/shipping.js','config/trust-strip.js']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}
const apiSource = fs.readFileSync('api/index.js', 'utf8');
for (const route of ['/api/auth-config','/api/invite-user','/api/site-settings','/api/content','/api/products','/api/admin/products','/api/admin/products/archive','/api/admin/content','/api/admin/site-settings','/api/admin/orders','/api/admin/supplier-import','/api/create-checkout-session','/api/stripe-webhook','/api/quote-request','/api/checkout-session','/api/installation-preview','/api/shipping-rates','/api/legacy-product']) {
  if (!apiSource.includes(route)) throw new Error(`API dispatcher missing route ${route}.`);
}
const appSource = fs.readFileSync('app.js', 'utf8');
if (appSource.includes('action="/admin/products"')) {
  throw new Error('Admin products page route must not be used as a product save endpoint.');
}
if (!appSource.includes("fetch('/api/admin/products'")) {
  throw new Error('Product saves must use the /api/admin/products endpoint.');
}
if (!appSource.includes("'Authorization':'Bearer '+activeSession.access_token")) {
  throw new Error('Product admin requests must include the active Supabase access token.');
}
if (!appSource.includes('async function requireAdminSession()')) {
  throw new Error('Admin product UI must validate the current Supabase session before saving.');
}
if (!appSource.includes("'/admin/products':adminProducts")) {
  throw new Error('/admin/products must render the admin products page.');
}
if (!appSource.includes("'/admin/content':adminContent")) {
  throw new Error('/admin/content must render the admin content page.');
}
if (!appSource.includes("'/aed-configurator':aedConfigurator")) {
  throw new Error('/aed-configurator must render the AED configurator.');
}
if (!appSource.includes('ProductProvider')) {
  throw new Error('AED configurator must use a product provider abstraction.');
}
const vercelConfig = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const rewrites = Array.isArray(vercelConfig.rewrites) ? vercelConfig.rewrites : [];
if (!rewrites.some((rewrite) => rewrite.source === '/api/(.*)' && rewrite.destination === '/api?path=$1')) {
  throw new Error('Vercel API rewrite must route all API paths through api/index.js.');
}
const spaShell = (destination) => destination === '/index' || destination === '/';
const catchesAdminRoute = (route) => rewrites.some((rewrite) =>
  spaShell(rewrite.destination) &&
  (rewrite.source === route || rewrite.source === '/admin/(.*)' || rewrite.source === '/admin/:path*')
);
for (const route of ['/admin/products', '/admin/settings', '/admin/orders']) {
  if (!catchesAdminRoute(route)) {
    throw new Error(`Vercel rewrite fallback missing for ${route}.`);
  }
}
if (rewrites[0]?.source !== '/api/(.*)' || rewrites[0]?.destination !== '/api?path=$1') {
  throw new Error('The /api rewrite must stay first so the SPA fallback cannot capture /api/*.');
}
if (vercelConfig.cleanUrls === true && rewrites.some((rewrite) => String(rewrite.destination || '').endsWith('.html'))) {
  throw new Error('cleanUrls removes .html from the filesystem, so a rewrite to /index.html returns NOT_FOUND. Use /index.');
}
if (rewrites.some((rewrite) => rewrite.source === '/products/(.*)' || rewrite.source === '/products/:path*')) {
  throw new Error('Unknown /products/<slug> requests must not rewrite to the homepage. A missing product file should return 404.html.');
}
const legacyProduct = rewrites.find((rewrite) => rewrite.source === '/products/:slug(sos-.*)');
if (!legacyProduct || legacyProduct.destination !== '/api?path=legacy-product&slug=:slug') {
  throw new Error('Retired sos- product addresses must keep their redirect rewrite.');
}
const { APP_ROUTES, hasSoft404Rewrite } = require('../lib/site-routes');
const { PUBLIC_PAGES } = require('./generate-sitemap');
if (hasSoft404Rewrite(rewrites)) {
  throw new Error('A catch-all rewrite serves unknown URLs as the homepage with HTTP 200. Remove it so 404.html can return 404.');
}
if (!fs.existsSync('404.html')) throw new Error('Missing 404.html. Unknown URLs need a branded 404 page.');
const notFoundHtml = fs.readFileSync('404.html', 'utf8');
for (const href of ['href="/"', 'href="/shop"', 'href="/courses"']) {
  if (!notFoundHtml.includes(href)) throw new Error('404 page is missing a link: ' + href);
}
if (/src="\/app\.js"|data-link/.test(notFoundHtml)) {
  throw new Error('404.html must stay static. The SPA router would replace it with the homepage.');
}
for (const page of PUBLIC_PAGES) {
  if (page === '/') continue;
  if (!APP_ROUTES.includes(page.slice(1))) throw new Error('Public page missing a static shell route: ' + page);
}
for (const route of ['admin', 'admin/products', 'admin/content', 'admin/orders', 'admin/settings', 'admin/invite', 'admin/supplier', 'cart', 'quote-cart', 'checkout/success', 'checkout/cancel', 'aed-configurator', 'products']) {
  if (!APP_ROUTES.includes(route)) throw new Error('Route missing a static shell: /' + route);
}
require('./deploy-assets').assertPlannedAssets(process.cwd());
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
if (!pkg.dependencies || !pkg.dependencies.stripe) throw new Error('Stripe package dependency is missing');
if (!pkg.dependencies['@supabase/supabase-js']) throw new Error('Supabase package dependency is missing');
console.log('Launch build validation passed.');

