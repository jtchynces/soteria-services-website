function envFlag(name) {
  return String(process.env[name] || '').trim().toLowerCase() === 'true';
}

function liveCheckoutEnabled() {
  return process.env.VERCEL_ENV === 'production' && envFlag('ENABLE_LIVE_CHECKOUT');
}

function checkoutGate() {
  const secret = String(process.env.STRIPE_SECRET_KEY || '');
  const publishable = String(process.env.VITE_STRIPE_PUBLISHABLE_KEY || '');
  const liveSecret = /^sk_live_/i.test(secret);
  const testSecret = /^sk_test_/i.test(secret);
  const livePublishable = /^pk_live_/i.test(publishable);
  const testPublishable = /^pk_test_/i.test(publishable);
  if (liveCheckoutEnabled()) {
    if (!String(process.env.STRIPE_WEBHOOK_SECRET || '').trim()) return { ok: false, reason: 'webhook' };
    if (liveSecret && livePublishable) return { ok: true, mode: 'live' };
    return { ok: false, reason: 'keys' };
  }
  if (liveSecret || livePublishable) return { ok: false, reason: 'live-key' };
  if (process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT === 'true' && testSecret && testPublishable) return { ok: true, mode: 'sandbox' };
  return { ok: false, reason: 'sandbox' };
}

function checkoutEnabled() {
  return checkoutGate().ok;
}

module.exports = { envFlag, liveCheckoutEnabled, checkoutGate, checkoutEnabled };
