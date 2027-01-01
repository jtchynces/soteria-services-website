// Static shells for these paths are written to dist/<route>/index.html.
// Vercel serves that file before rewrites, so these URLs stay HTTP 200
// without a catch-all rewrite to the homepage.
const APP_ROUTES = [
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
  'aed-sales-chatham-kent',
  'first-aid-training-wallaceburg',
  'first-aid-training-chatham-kent',
  'first-aid-training-sarnia',
  'first-aid-training-windsor',
  'first-aid-training-london',
  'aed-configurator',
  'cart',
  'quote-cart',
  'event-medical-services',
  'soteria-pulse',
  'soteria-ready',
  'why-soteria',
  'contact',
  'privacy-policy',
  'terms-of-use',
  'accessibility-statement'
];

const SPA_PATHS = new Set(['/', ...APP_ROUTES.map((route) => '/' + route)]);

// A catch-all rewrite answers missing URLs with the homepage and HTTP 200.
const SOFT_404_REWRITES = new Set([
  '/(.*)',
  '/:path*',
  '/((?!api/)(?!.*\\.).*)',
  '/((?!api/).*)',
  '/admin/(.*)',
  '/admin/:path*',
  '/checkout/(.*)'
]);

function normalizePathname(pathname) {
  let value = String(pathname || '/');
  try {
    value = decodeURIComponent(value);
  } catch {
    return '';
  }
  if (value.includes('\0') || value.includes('\\')) return '';
  if (!value.startsWith('/')) value = '/' + value;
  value = value.replace(/\/+$/, '') || '/';
  return value;
}

function isNormalizedSpaPath(pathname) {
  if (!pathname || pathname.split('/').includes('..')) return false;
  if (SPA_PATHS.has(pathname)) return true;
  // Product-shaped URLs are handled by the product renderer. A slug with a
  // static shell returns HTTP 200. An unknown slug returns the branded 404.
  return pathname.startsWith('/products/');
}

function isSpaPath(pathname) {
  return isNormalizedSpaPath(normalizePathname(pathname));
}

function hasSoft404Rewrite(rewrites) {
  return (Array.isArray(rewrites) ? rewrites : []).some((rewrite) => SOFT_404_REWRITES.has(rewrite && rewrite.source));
}

module.exports = {
  APP_ROUTES,
  SPA_PATHS,
  SOFT_404_REWRITES,
  normalizePathname,
  isNormalizedSpaPath,
  isSpaPath,
  hasSoft404Rewrite
};
