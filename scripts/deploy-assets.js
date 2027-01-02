const fs = require('fs');
const path = require('path');

const rootFiles = [
  'index.html',
  'styles.css',
  'app.js',
  'nav.js',
  'featured.js',
  'catalogue-sections.js',
  'aed-variants.js',
  'first-aid-training-copy.js',
  'local-seo-pages.js',
  'course-sheets.js',
  'expansion.js',
  'supplier-admin.js',
  'aed-sheet.js',
  'aed-catalog.js',
  'aed-inline.js',
  'quote-cart.js',
  'installation-eligibility.js',
  'address-complete.js',
  'checkout-totals.js',
  'analytics.js',
  'lib/hst.js',
  'lib/shipping.js',
  'lib/product-slugs.js',
  'lib/structured-data.js',
  'robots.txt',
  'sitemap.xml',
  '404.html'
];

const copiedDirectories = ['assets', 'config'];

function referencedAssetUrls(html) {
  const urls = [];
  const tags = String(html || '').match(/<(script|link)\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const isScript = /^<script\b/i.test(tag);
    const isStyle = /^<link\b/i.test(tag) && /rel=["']stylesheet["']/i.test(tag);
    if (!isScript && !isStyle) continue;
    const attr = isScript ? 'src' : 'href';
    const match = tag.match(new RegExp('\\b' + attr + '=["\']([^"\']+)["\']', 'i'));
    if (match) urls.push(match[1].trim());
  }
  return urls;
}

function publishRelative(urlPath) {
  const clean = String(urlPath || '').split('#')[0].split('?')[0].trim();
  if (!clean || /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(clean) || clean.startsWith('data:')) return '';
  const relative = clean.replace(/^\/+/, '');
  if (!relative || relative.split('/').includes('..')) return '';
  return relative;
}

function plannedCovered(relative) {
  if (rootFiles.includes(relative)) return true;
  return copiedDirectories.some((dir) => relative === dir || relative.startsWith(dir + '/'));
}

function sourceHtmlFiles(repoRoot) {
  return fs.readdirSync(repoRoot)
    .filter((name) => name.endsWith('.html'))
    .map((name) => path.join(repoRoot, name));
}

function assertPlannedAssets(repoRoot) {
  const missing = [];
  for (const htmlFile of sourceHtmlFiles(repoRoot)) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    for (const url of referencedAssetUrls(html)) {
      const relative = publishRelative(url);
      if (!relative) continue;
      const source = path.join(repoRoot, relative);
      const exists = fs.existsSync(source) && fs.statSync(source).isFile();
      if (!plannedCovered(relative) || !exists) {
        missing.push(url + ' from ' + path.basename(htmlFile));
      }
    }
  }
  if (missing.length) {
    throw new Error('A script or stylesheet referenced by HTML is not copied into the deploy output. A missing file returns 404: ' + missing.join('; '));
  }
}

function htmlFilesUnder(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...htmlFilesUnder(full));
    else if (entry.name.endsWith('.html')) found.push(full);
  }
  return found;
}

function assertOutputAssets(outputRoot) {
  const missing = [];
  for (const htmlFile of htmlFilesUnder(outputRoot)) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    for (const url of referencedAssetUrls(html)) {
      const relative = publishRelative(url);
      if (!relative) continue;
      const file = path.join(outputRoot, relative);
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) missing.push(url);
    }
  }
  if (missing.length) {
    throw new Error('Deploy output is missing a script or stylesheet referenced by HTML. A rewrite to index.html does not serve the file: ' + [...new Set(missing)].join('; '));
  }
}

module.exports = {
  rootFiles,
  copiedDirectories,
  referencedAssetUrls,
  publishRelative,
  plannedCovered,
  assertPlannedAssets,
  assertOutputAssets
};
