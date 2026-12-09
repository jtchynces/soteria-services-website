const fs = require('fs');
const path = require('path');
const structured = require('../lib/structured-data');
const ProductSlugs = require('../lib/product-slugs');

function walkProductFiles(dist) {
  const root = path.join(dist, 'products');
  if (!fs.existsSync(root)) return [];
  const files = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(root, entry.name, 'index.html');
    if (fs.existsSync(file)) files.push({ id: entry.name, file });
  }
  return files;
}

function validateDist(dist, products) {
  ProductSlugs.use(products || []);
  const home = structured.readJsonLd(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'));
  structured.assertHomepage(home);
  for (const route of ['courses', 'online-courses', 'corporate-training']) {
    const schema = structured.readJsonLd(fs.readFileSync(path.join(dist, route, 'index.html'), 'utf8'));
    structured.assertNoForbidden(schema, '/' + route);
    if (schema['@type'] !== 'Course') throw new Error('/' + route + ' JSON-LD must be a Course.');
  }
  for (const route of ['about', 'contact', 'privacy-policy', 'terms-of-use', 'accessibility-statement']) {
    const schema = structured.readJsonLd(fs.readFileSync(path.join(dist, route, 'index.html'), 'utf8'));
    structured.assertNoForbidden(schema, '/' + route);
    if (schema['@type'] !== 'WebPage') throw new Error('/' + route + ' JSON-LD must be a WebPage, not Service or Course.');
  }
  const homeHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  if (!homeHtml.includes('property="og:image" content="https://www.soteriaservices.net/assets/soteria-logo.png"')) {
    throw new Error('Homepage og:image must be the PNG logo.');
  }
  const files = walkProductFiles(dist);
  if (!files.length) throw new Error('Dist has no product HTML.');
  let offers = 0;
  let courses = 0;
  for (const entry of files) {
    if (String(entry.id).startsWith('sos-')) throw new Error('Product HTML is still published at a sos- address: ' + entry.id);
    const product = ProductSlugs.findProduct(products, entry.id);
    if (!product) throw new Error('Product HTML has no catalogue row: ' + entry.id);
    const html = fs.readFileSync(entry.file, 'utf8');
    const schema = structured.readJsonLd(html);
    structured.assertProduct(schema, product);
    const image = structured.shareImage(product);
    const og = html.match(/property="og:image" content="([^"]*)"/);
    if (!og || og[1] !== image) throw new Error(entry.id + ' og:image must be the product image or the PNG logo.');
    const productNode = structured.findType(schema, 'Product');
    if (productNode && productNode.image !== image) throw new Error(entry.id + ' Product image must match og:image.');
    if (structured.findType(schema, 'Product') && structured.findType(schema, 'Product').offers) offers += 1;
    if (structured.findType(schema, 'Course')) courses += 1;
  }
  console.log('JSON-LD checked for the homepage, course pages, and ' + files.length + ' product pages (' + offers + ' priced offers, ' + courses + ' courses).');
  return { products: files.length, offers, courses };
}

module.exports = { validateDist };

if (require.main === module) {
  const { publicProducts } = require('./generate-sitemap');
  publicProducts().then((products) => {
    validateDist(path.join(__dirname, '..', 'dist'), products);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
