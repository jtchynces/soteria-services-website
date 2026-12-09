const fs = require('fs');
const path = require('path');

const redirects = require('../data/legacy-product-redirects.json');

function legacyDestination(slug, search) {
  let key = String(slug || '');
  try { key = decodeURIComponent(key); } catch (error) { return ''; }
  key = key.split('/')[0];
  const dest = redirects[key];
  if (!dest || dest === key) return '';
  const params = new URLSearchParams(typeof search === 'string' ? search.replace(/^\?/, '') : (search || ''));
  params.delete('slug');
  params.delete('path');
  const query = params.toString();
  return '/products/' + dest + (query ? '?' + query : '');
}

function legacyProductRedirect(req, res) {
  const url = new URL(req.url || '/', 'https://www.soteriaservices.net');
  const location = legacyDestination(url.searchParams.get('slug') || '', url.searchParams);
  if (location) {
    res.writeHead(308, {
      Location: location,
      'Cache-Control': 'public, max-age=31536000'
    });
    res.end();
    return;
  }
  const file = path.join(__dirname, '..', 'index.html');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(file).pipe(res);
}

module.exports = { legacyDestination, legacyProductRedirect, redirects };
