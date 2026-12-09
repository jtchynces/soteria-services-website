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
  return embedJsonLd(next, productGraph(product));
}

module.exports = {
  SITE,
  productTitle,
  productMetaDescription,
  productCanonical,
  applyProductHtml
};
