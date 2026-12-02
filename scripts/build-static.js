const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { rootFiles, assertOutputAssets } = require('./deploy-assets');
const { writeSitemap, publicProductIds, copyProductShells } = require('./generate-sitemap');

const root = process.cwd();
const dist = path.join(root, 'dist');

async function main() {
execFileSync(process.execPath, [path.join(root, 'scripts', 'validate-build.js')], {
  stdio: 'inherit'
});

await writeSitemap(path.join(root, 'sitemap.xml'));

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const files = rootFiles;

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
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
copyDir(path.join(root, 'config'), path.join(dist, 'config'));

const appRoutes = [
  'admin',
  'admin/products',
  'admin/content',
  'admin/orders',
  'admin/settings',
  'admin/invite',
  'admin/supplier',
  'products',
  'checkout/success',
  'checkout/cancel',
  'request-quote',
  'first-aid-training',
  'corporate-training',
  'courses',
  'online-courses',
  'shop',
  'shop-equipment',
  'remote-medical-services',
  'medical-services',
  'medical-coverage-request',
  'emergency-management',
  'health-safety',
  'about',
  'aed-sales-programs',
  'aed-configurator',
  'cart',
  'quote-cart',
  'event-medical-services',
  'mask-fit-testing',
  'soteria-pulse',
  'soteria-ready',
  'why-soteria',
  'contact',
  'privacy-policy',
  'terms-of-use',
  'accessibility-statement'
];

for (const route of appRoutes) {
  const target = path.join(dist, route);
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync(path.join(root, 'index.html'), path.join(target, 'index.html'));
}

// Directory index shells, same file as /shop. cleanUrls serves /products/<id> from these.
// Not prerendered product HTML: the browser still renders the product view.
copyProductShells(dist, path.join(root, 'index.html'), await publicProductIds());

assertOutputAssets(dist);
console.log('Static site built to dist.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
