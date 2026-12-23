const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { rootFiles, assertOutputAssets } = require('./deploy-assets');
const { writeSitemap, publicProducts, copyProductShells, writeLegacyRedirects, LEGACY_REDIRECTS } = require('./generate-sitemap');
const { writeMerchantFeed, writeProductsFeed } = require('../lib/merchant-feed');
const { applyFirstAidTrainingHtml } = require('../lib/first-aid-training-page');
const { applyPublicAnalyticsHtml } = require('../lib/public-analytics');
const { prerenderPublicHtml } = require('../lib/prerender');
const { APP_ROUTES } = require('../lib/site-routes');
const { applyIndexingHtml } = require('../lib/indexing');

const root = process.cwd();
const dist = path.join(root, 'dist');

async function main() {
execFileSync(process.execPath, [path.join(root, 'scripts', 'validate-build.js')], {
  stdio: 'inherit'
});

const catalogue = await publicProducts();
await writeSitemap(path.join(root, 'sitemap.xml'));
const legacyMap = writeLegacyRedirects(LEGACY_REDIRECTS, catalogue);
console.log('Legacy product redirects: ' + Object.keys(legacyMap).length + '.');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const files = rootFiles;

for (const file of files) {
  const target = path.join(dist, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(root, file), target);
}

function copyDir(source, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);
    if (entry.isDirectory()) copyDir(sourcePath, targetPath);
    else fs.copyFileSync(sourcePath, targetPath);
  }
}

copyDir(path.join(root, 'assets'), path.join(dist, 'assets'));
// The browser loads these three files. Catalogue, price, and other config
// files stay on the server so they are not published as site URLs.
const publicConfigFiles = ['business.js', 'shipping.js', 'trust-strip.js'];
fs.mkdirSync(path.join(dist, 'config'), { recursive: true });
for (const file of publicConfigFiles) {
  fs.copyFileSync(path.join(root, 'config', file), path.join(dist, 'config', file));
}

const shell = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const route of APP_ROUTES) {
  const target = path.join(dist, route);
  fs.mkdirSync(target, { recursive: true });
  // cleanUrls serves route/index.html before rewrites. Unknown paths have no file
  // and no catch-all rewrite, so Vercel serves dist/404.html with HTTP 404.
  // /courses keeps the First Aid and CPR title, canonical, and visible service-area card.
  const prepared = route === 'courses' ? applyFirstAidTrainingHtml(shell) : shell;
  const html = applyIndexingHtml(await prerenderPublicHtml(prepared, '/' + route), '/' + route);
  fs.writeFileSync(path.join(target, 'index.html'), html);
}

fs.writeFileSync(path.join(dist, 'index.html'), await prerenderPublicHtml(shell, '/'));

// cleanUrls serves /products/<slug> from these shells. Each file uses the public slug
// and includes that product's title, canonical URL, JSON-LD, and visible body.
// Retired sos- addresses stay redirects and are not written as files.
const products = await publicProducts();
copyProductShells(dist, path.join(root, 'index.html'), products);
const merchantFeed = writeMerchantFeed(path.join(dist, 'merchant', 'aeds.xml'), products);
console.log('Merchant feed: ' + merchantFeed.included.length + ' AED units at /merchant/aeds.xml.');
const productsFeed = writeProductsFeed(path.join(dist, 'merchant', 'products.xml'), products);
console.log('Merchant feed: ' + productsFeed.items.length + ' products (' + productsFeed.aeds.length + ' AED units, ' + productsFeed.kits.length + ' first aid kits) at /merchant/products.xml.');

function stampAnalytics(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) stampAnalytics(full);
    else if (entry.name.endsWith('.html')) {
      fs.writeFileSync(full, applyPublicAnalyticsHtml(fs.readFileSync(full, 'utf8')));
    }
  }
}
stampAnalytics(dist);

require('./validate-structured-data').validateDist(dist, products);
assertOutputAssets(dist);
console.log('Static site built to dist.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
