const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
const definitions = ['function productImage(', 'function productDescription(', 'function productAction(', 'function productPriceMarkup(', 'function onlineUnknown(', 'function availabilityMarkup(', 'function stockPill(', 'function productCard(', 'function productDetail('].map(prefix => {
  const line = source.find(item => item.startsWith(prefix));
  assert.ok(line, `Missing ${prefix}`);
  return line;
}).join('\n');
const quoteProduct = { id: 'aed-1', name: 'AED', category: 'AED Sales', description: 'An AED', amount: 0, mode: 'request_quote' };
const context = {
  esc: value => String(value || '').replace(/[&<>"']/g, ''),
  money: cents => '$' + (cents / 100).toFixed(2),
  brandLogo: () => '',
  productPath: product => '/products/' + product.id,
  quoteUrl: product => '/request-quote?product=' + product.id,
  route: () => '/products/aed-1',
  products: () => [quoteProduct],
  hero: (name, description) => '<h1>' + name + '</h1><p>' + description + '</p>'
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8') + '\n' + definitions + '\nthis.renderCard = productCard; this.renderDetail = productDetail;', context);
for (const html of [context.renderCard(quoteProduct), context.renderDetail()]) {
  assert.match(html, /Price on request/);
  assert.match(html, /Request a Quote/);
  assert.doesNotMatch(html, /data-quote-add|Add to Cart|Book a Discovery Call/);
  assert.match(html, /data-image-placeholder="default"/);
  assert.doesNotMatch(html, /Image unavailable/);
  assert.doesNotMatch(html, /\$0\.00|data-cart-add|data-checkout/);
}
const unverified = context.renderCard({ ...quoteProduct, amount: 200000, mode: 'buy_now' });
assert.match(unverified, /Price on request/);
assert.match(unverified, /Request a Quote/);
assert.doesNotMatch(unverified, /data-quote-add|Add to Cart/);
assert.doesNotMatch(unverified, /data-cart-add|data-checkout|\$2000\.00/);
const buyHtml = context.renderCard({ ...quoteProduct, amount: 200000, mode: 'buy_now', price_verified:true, checkout_verified:false });
assert.match(buyHtml, /\$2000\.00/);
assert.match(buyHtml, /data-quote-add/);
assert.doesNotMatch(buyHtml, /Request a Quote|Book a Discovery Call/);
context.products = () => [{ ...quoteProduct, amount: 200000, mode: 'buy_now', price_verified: true }];
assert.match(context.renderDetail(), /data-quote-add/);
assert.doesNotMatch(context.renderDetail(), /Request a Quote|Book a Discovery Call/);
for (const mode of ['inquiry_only', 'discovery_call']) {
  const html = context.renderCard({ ...quoteProduct, mode, amount: 0 });
  assert.match(html, /Book a Discovery Call/);
  assert.doesNotMatch(html, /data-quote-add|Request a Quote/);
}
const ready = context.renderCard({ id: 'ready-silver', name: 'Silver', category: 'Soteria Ready', description: 'Inspection', amount: 0, mode: 'request_quote' });
assert.match(ready, /Request a Quote/);
assert.doesNotMatch(ready, /data-quote-add|Book a Discovery Call/);
assert.match(context.renderCard({ ...quoteProduct, image:'https://valid.test/image.png' }), /https:\/\/valid\.test\/image\.png/);
console.log('Quote catalog rendering checks passed.');
