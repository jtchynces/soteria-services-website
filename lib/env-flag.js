function envFlag(name) {
  return String(process.env[name] || '').trim().toLowerCase() === 'true';
}

function liveCheckoutEnabled() {
  return process.env.VERCEL_ENV === 'production' && envFlag('ENABLE_LIVE_CHECKOUT');
}

function checkoutMeta(result) {
  return Object.assign(result, {
    vercelEnv: String(process.env.VERCEL_ENV || ''),
    liveSwitch: envFlag('ENABLE_LIVE_CHECKOUT')
  });
}

function checkoutGate() {
  const secret = String(process.env.STRIPE_SECRET_KEY || '');
  const publishable = String(process.env.VITE_STRIPE_PUBLISHABLE_KEY || '');
  const liveSecret = /^sk_live_/i.test(secret);
  const testSecret = /^sk_test_/i.test(secret);
  const livePublishable = /^pk_live_/i.test(publishable);
  const testPublishable = /^pk_test_/i.test(publishable);
  if (liveCheckoutEnabled()) {
    if (!String(process.env.STRIPE_WEBHOOK_SECRET || '').trim()) return checkoutMeta({ ok: false, reason: 'webhook', code: 'missing_webhook_secret', detail: '' });
    if (!secret) return checkoutMeta({ ok: false, reason: 'keys', code: 'missing_secret_key', detail: '' });
    if (!publishable) return checkoutMeta({ ok: false, reason: 'keys', code: 'missing_publishable_key', detail: '' });
    if (liveSecret && livePublishable) return checkoutMeta({ ok: true, mode: 'live', reason: '', code: '', detail: '' });
    if (testSecret || testPublishable) return checkoutMeta({ ok: false, reason: 'keys', code: 'key_mode_mismatch', detail: '' });
    return checkoutMeta({ ok: false, reason: 'keys', code: 'invalid_key_format', detail: '' });
  }
  if (liveSecret || livePublishable) {
    return checkoutMeta({ ok: false, reason: 'live-key', code: 'live_keys_not_allowed', detail: process.env.VERCEL_ENV === 'production' ? 'switch_off' : 'not_production' });
  }
  if (process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT !== 'true') return checkoutMeta({ ok: false, reason: 'sandbox', code: 'sandbox_off', detail: '' });
  if (!secret) return checkoutMeta({ ok: false, reason: 'sandbox', code: 'missing_secret_key', detail: '' });
  if (!publishable) return checkoutMeta({ ok: false, reason: 'sandbox', code: 'missing_publishable_key', detail: '' });
  if (testSecret && testPublishable) return checkoutMeta({ ok: true, mode: 'sandbox', reason: '', code: '', detail: '' });
  return checkoutMeta({ ok: false, reason: 'sandbox', code: 'invalid_key_format', detail: '' });
}

function isTrainingOrCourse(product) {
  const category = String(product && product.category || '').trim().toLowerCase();
  const tag = String(product && product.tag || '').trim().toLowerCase();
  const id = String(product && product.id || '');
  if (product && (product.contact_for_pricing || product.training_source)) return true;
  if (category === 'first aid training' || category === 'online courses' || category === 'supplier training courses (sos)') return true;
  if (tag === 'canadian red cross' || tag === 'sos') return true;
  if (id.startsWith('crc-online-') || id.startsWith('soteria-training-')) return true;
  return false;
}

function resolveCommerceMode(product) {
  const requested = String(product && product.mode || 'request_quote');
  if (isTrainingOrCourse(product)) return 'request_quote';
  if (requested === 'inquiry_only' || requested === 'discovery_call' || requested === 'deposit_only') return requested;
  if (requested !== 'buy_now') return requested || 'request_quote';
  return checkoutEnabled() ? 'buy_now' : 'request_quote';
}

function checkoutEnabled() {
  return checkoutGate().ok;
}

module.exports = { envFlag, liveCheckoutEnabled, checkoutGate, checkoutEnabled, resolveCommerceMode, isTrainingOrCourse };
