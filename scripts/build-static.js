const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { rootFiles, assertOutputAssets } = require('./deploy-assets');
const { writeSitemap, publicProducts, copyProductShells } = require('./generate-sitemap');
const { applyFirstAidTrainingHtml } = require('../lib/first-aid-training-page');
const { applyPublicAnalyticsHtml } = require('../lib/public-analytics');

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

const shell = applyPublicAnalyticsHtml(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
fs.writeFileSync(path.join(dist, 'index.html'), shell);
for (const route of appRoutes) {
  const target = path.join(dist, route);
  fs.mkdirSync(target, { recursive: true });
  // cleanUrls serves route/index.html before the SPA rewrite, same as products/<id>/index.html.
  // /courses keeps the First Aid and CPR title, canonical, and visible service-area card.
  const html = route === 'courses' ? applyFirstAidTrainingHtml(shell) : shell;
  fs.writeFileSync(path.join(target, 'index.html'), html);
}

// cleanUrls serves /products/<id> from these shells. Each file has that product's title,
// description, and canonical URL so the first HTML response is not the homepage shell.
const products = await publicProducts();
copyProductShells(dist, path.join(dist, 'index.html'), products);

assertOutputAssets(dist);
console.log('Static site built to dist.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
