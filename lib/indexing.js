const { normalizePathname } = require('./site-routes');

const SITE = 'https://www.soteriaservices.net';
const HOME_TITLE = 'First Aid & CPR Training and AED Sales | Wallaceburg & Chatham-Kent | Soteria Services';

// Checkout adjustments, not products. Their pages stay available for quote and
// checkout lookups, but they are noindex and stay out of the sitemap.
const INTERNAL_PRODUCT_SLUGS = new Set(['deposit', 'travel-expense', 'discount-of-5', 'commission-on-sale']);

const PRIVATE_TITLES = {
  '/cart': 'Cart | Soteria Services',
  '/quote-cart': 'Cart | Soteria Services',
  '/admin': 'Admin | Soteria Services',
  '/checkout/success': 'Payment received | Soteria Services',
  '/checkout/cancel': 'Checkout cancelled | Soteria Services'
};

function isNoindexPath(pathname) {
  const path = normalizePathname(pathname);
  if (!path) return false;
  if (path === '/cart' || path === '/quote-cart') return true;
  if (path === '/admin' || path.startsWith('/admin/')) return true;
  if (path === '/checkout' || path.startsWith('/checkout/')) return true;
  if (path.startsWith('/products/')) {
    const slug = path.slice('/products/'.length).split('/')[0];
    return INTERNAL_PRODUCT_SLUGS.has(slug);
  }
  return false;
}

function privateTitle(pathname) {
  const path = normalizePathname(pathname);
  if (PRIVATE_TITLES[path]) return PRIVATE_TITLES[path];
  if (path === '/admin' || path.startsWith('/admin/')) return PRIVATE_TITLES['/admin'];
  if (path === '/checkout' || path.startsWith('/checkout/')) return 'Checkout | Soteria Services';
  return '';
}

function applyIndexingHtml(html, pathname) {
  const page = String(html || '');
  if (!isNoindexPath(pathname)) return page;
  const path = normalizePathname(pathname);
  const canonical = SITE + path;
  let next = page;
  if (/<meta name="robots"/i.test(next)) {
    next = next.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, '<meta name="robots" content="noindex" />');
  } else {
    next = next.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n<meta name="robots" content="noindex" />');
  }
  next = next.replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + canonical + '$2');
  next = next.replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + canonical + '$2');
  const title = privateTitle(path);
  if (title && next.includes('<title>' + HOME_TITLE + '</title>')) {
    next = next.replace('<title>' + HOME_TITLE + '</title>', '<title>' + title + '</title>');
    next = next.replace('property="og:title" content="' + HOME_TITLE + '"', 'property="og:title" content="' + title + '"');
  }
  return next;
}

function applyNoindexHeader(res, pathname) {
  if (isNoindexPath(pathname)) res.setHeader('X-Robots-Tag', 'noindex');
}

module.exports = {
  SITE,
  INTERNAL_PRODUCT_SLUGS,
  isNoindexPath,
  applyIndexingHtml,
  applyNoindexHeader
};
