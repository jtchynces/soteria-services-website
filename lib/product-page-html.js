const ProductSlugs = require('./product-slugs');

const SITE = 'https://www.soteriaservices.net';

function collapse(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function clipDescription(text) {
  const value = collapse(text);
  if (value.length <= 160) return value;
  const cut = value.slice(0, 157);
  const space = cut.lastIndexOf(' ');
  return (space > 100 ? cut.slice(0, space) : cut).replace(/[\s,.;:!-]+$/, '') + '…';
}

function productTitle(product) {
  const name = collapse(product && product.name) || 'Product';
  return name + ' | Soteria Services';
}

function productMetaDescription(product) {
  const text = clipDescription(product && product.description);
  if (text) return text;
  return (collapse(product && product.name) || 'Product') + ' from Soteria Services.';
}

function productCanonical(productOrId) {
  return SITE + '/products/' + encodeURIComponent(ProductSlugs.publicSlug(productOrId));
}

function attr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function replaceAttr(html, pattern, value) {
  if (!pattern.test(html)) throw new Error('Product HTML is missing a required tag.');
  return html.replace(pattern, '$1' + attr(value) + '$2');
}

function applyProductHtml(html, product) {
  const title = productTitle(product);
  const description = productMetaDescription(product);
  const canonical = productCanonical(product && product.id);
  const { productGraph, embedJsonLd, shareImage } = require('./structured-data');
  let next = String(html);
  next = replaceAttr(next, /(<title>)[\s\S]*?(<\/title>)/, title);
  next = replaceAttr(next, /(<meta name="description" content=")[^"]*(")/, description);
  next = replaceAttr(next, /(<meta property="og:title" content=")[^"]*(")/, title);
  next = replaceAttr(next, /(<meta property="og:description" content=")[^"]*(")/, description);
  next = replaceAttr(next, /(<meta property="og:url" content=")[^"]*(")/, canonical);
  next = replaceAttr(next, /(<meta property="og:image" content=")[^"]*(")/, shareImage(product));
  next = replaceAttr(next, /(<link rel="canonical" href=")[^"]*(")/, canonical);
  const { applyIndexingHtml } = require('./indexing');
  next = applyIndexingHtml(next, '/products/' + ProductSlugs.publicSlug(product));
  return embedJsonLd(next, productGraph(product));
}

function fillProductMain(html, inner) {
  const body = String(inner || '');
  if (!body.trim()) throw new Error('Product HTML is missing its rendered body.');
  const page = String(html || '');
  const filled = '<main id="app">' + body + '</main>';
  if (page.includes(filled)) return page;
  if (!page.includes('<main id="app"></main>')) throw new Error('Product HTML is missing an empty <main id="app">.');
  return page.replace('<main id="app"></main>', filled);
}

function productMainInner(captured) {
  if (!captured || typeof captured.main !== 'string' || !captured.main.trim() || !captured.route) {
    throw new Error('Product shell is missing a rendered body.');
  }
  if (String(captured.route).indexOf('/products/sos-') === 0) throw new Error('Product shells must use the public slug.');
  return '<div id="prerender-route" hidden data-prerender="' + attr(captured.route) + '"></div>' + captured.main;
}

module.exports = {
  SITE,
  productTitle,
  productMetaDescription,
  productCanonical,
  applyProductHtml,
  fillProductMain,
  productMainInner
};
