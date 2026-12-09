// Public browser config for the Node static build. This project does not run
// Vite; scripts/build-static.js and server.js read process.env directly.
// VITE_GA_MEASUREMENT_ID follows the existing public-key prefix
// (VITE_STRIPE_PUBLISHABLE_KEY, VITE_SUPABASE_URL). The value is written into
// HTML only. GOOGLE_SITE_VERIFICATION is the Search Console token for
// <meta name="google-site-verification">.

const MEASUREMENT_ID = /^G-[A-Z0-9]{6,20}$/;
const SITE_VERIFICATION = /^[A-Za-z0-9_-]{8,200}$/;

function readEnv(name) {
  let value = String(process.env[name] == null ? '' : process.env[name]);
  value = value.replace(/^\uFEFF/, '').trim().replace(/[\r\n]+/g, '');
  const quoted = value.match(/^(['"])([\s\S]*)\1$/);
  if (quoted) value = quoted[2].trim().replace(/[\r\n]+/g, '');
  const prefix = String(name || '') + '=';
  if (prefix !== '=' && value.slice(0, prefix.length).toLowerCase() === prefix.toLowerCase()) {
    value = value.slice(prefix.length).trim().replace(/[\r\n]+/g, '');
    const inner = value.match(/^(['"])([\s\S]*)\1$/);
    if (inner) value = inner[2].trim().replace(/[\r\n]+/g, '');
  }
  return value;
}

function measurementId() {
  const value = readEnv('VITE_GA_MEASUREMENT_ID').toUpperCase();
  return MEASUREMENT_ID.test(value) ? value : '';
}

function siteVerification() {
  const value = readEnv('GOOGLE_SITE_VERIFICATION');
  return SITE_VERIFICATION.test(value) ? value : '';
}

function attr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function stripMeta(html, name) {
  return String(html).replace(new RegExp('<meta\\s+[^>]*\\bname=["\']' + name + '["\'][^>]*>\\s*', 'gi'), '');
}

function applyPublicAnalyticsHtml(html) {
  let next = stripMeta(stripMeta(html, 'ga-measurement-id'), 'google-site-verification');
  const tags = [];
  const id = measurementId();
  const token = siteVerification();
  if (id) tags.push('<meta name="ga-measurement-id" content="' + attr(id) + '" />');
  if (token) tags.push('<meta name="google-site-verification" content="' + attr(token) + '" />');
  if (!tags.length) return next;
  if (!next.includes('</head>')) throw new Error('HTML is missing </head>.');
  return next.replace('</head>', tags.join('\n') + '\n</head>');
}

module.exports = {
  MEASUREMENT_ID,
  SITE_VERIFICATION,
  readEnv,
  measurementId,
  siteVerification,
  applyPublicAnalyticsHtml
};
