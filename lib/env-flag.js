function envFlag(name) {
  return String(process.env[name] || '').trim().toLowerCase() === 'true';
}

function liveCheckoutEnabled() {
  return process.env.VERCEL_ENV === 'production' && envFlag('ENABLE_LIVE_CHECKOUT');
}

module.exports = { envFlag, liveCheckoutEnabled };
