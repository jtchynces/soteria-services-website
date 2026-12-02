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

function normalizeEnvValue(name, raw) {
  let value = String(raw == null ? '' : raw).replace(/^\uFEFF/, '');
  const notes = [];
  const trimmed = value.trim();
  if (trimmed !== value || /[\r\n]/.test(value)) notes.push('whitespace');
  value = trimmed.replace(/[\r\n]+/g, '');
  const quoted = value.match(/^(['"])([\s\S]*)\1$/);
  if (quoted) {
    notes.push('quoted');
    value = quoted[2].trim().replace(/[\r\n]+/g, '');
  }
  const prefix = String(name || '') + '=';
  if (prefix !== '=' && value.slice(0, prefix.length).toLowerCase() === prefix.toLowerCase()) {
    notes.push('has_name_prefix');
    value = value.slice(prefix.length).trim().replace(/[\r\n]+/g, '');
    const inner = value.match(/^(['"])([\s\S]*)\1$/);
    if (inner) {
      if (!notes.includes('quoted')) notes.push('quoted');
      value = inner[2].trim().replace(/[\r\n]+/g, '');
    }
  }
  return { value, notes };
}

function keyClass(kind, value) {
  if (!value) return kind + ':missing';
  if (kind === 'secret') {
    if (/^rk_live_/i.test(value)) return 'secret:rk_live';
    if (/^rk_test_/i.test(value)) return 'secret:rk_test';
    if (/^sk_live_/i.test(value)) return 'secret:sk_live';
    if (/^sk_test_/i.test(value)) return 'secret:sk_test';
    return 'secret:unknown_prefix';
  }
  if (kind === 'publishable') {
    if (/^pk_live_/i.test(value)) return 'publishable:pk_live';
    if (/^pk_test_/i.test(value)) return 'publishable:pk_test';
    return 'publishable:unknown_prefix';
  }
  if (/^whsec_/i.test(value)) return 'webhook:whsec';
  return 'webhook:unknown_prefix';
}

function readStripeEnv(name) {
  return normalizeEnvValue(name, process.env[name]);
}

function stripeSecret() {
  return readStripeEnv('STRIPE_SECRET_KEY').value;
}

function stripePublishable() {
  return readStripeEnv('VITE_STRIPE_PUBLISHABLE_KEY').value;
}

function stripeWebhookSecret() {
  return readStripeEnv('STRIPE_WEBHOOK_SECRET').value;
}

function checkoutGate() {
  const secret = readStripeEnv('STRIPE_SECRET_KEY');
  const publishable = readStripeEnv('VITE_STRIPE_PUBLISHABLE_KEY');
  const webhook = readStripeEnv('STRIPE_WEBHOOK_SECRET');
  const secretClass = keyClass('secret', secret.value);
  const publishableClass = keyClass('publishable', publishable.value);
  const webhookClass = keyClass('webhook', webhook.value);
  const liveSecret = secretClass === 'secret:sk_live' || secretClass === 'secret:rk_live';
  const testSecret = secretClass === 'secret:sk_test' || secretClass === 'secret:rk_test';
  const livePublishable = publishableClass === 'publishable:pk_live';
  const testPublishable = publishableClass === 'publishable:pk_test';
  const normalized = []
    .concat(secret.notes.map((note) => 'secret:' + note))
    .concat(publishable.notes.map((note) => 'publishable:' + note))
    .concat(webhook.notes.map((note) => 'webhook:' + note));
  const detail = (classes) => normalized.concat(classes).filter(Boolean).join(',');
  if (liveCheckoutEnabled()) {
    if (!webhook.value) return checkoutMeta({ ok: false, reason: 'webhook', code: 'missing_webhook_secret', detail: detail(['webhook:missing']) });
    if (webhookClass !== 'webhook:whsec') return checkoutMeta({ ok: false, reason: 'webhook', code: 'invalid_key_format', detail: detail([webhookClass]) });
    if (!secret.value) return checkoutMeta({ ok: false, reason: 'keys', code: 'missing_secret_key', detail: detail(['secret:missing']) });
    if (!publishable.value) return checkoutMeta({ ok: false, reason: 'keys', code: 'missing_publishable_key', detail: detail(['publishable:missing']) });
    if (testSecret || testPublishable) {
      return checkoutMeta({ ok: false, reason: 'keys', code: 'key_mode_mismatch', detail: detail([testSecret ? 'secret:test_in_live' : '', testPublishable ? 'publishable:test_in_live' : '']) });
    }
    if (liveSecret && livePublishable) {
      const recognised = [secretClass === 'secret:rk_live' ? 'secret:rk_live' : '', normalized.length ? 'normalized' : ''];
      return checkoutMeta({ ok: true, mode: 'live', reason: '', code: '', detail: detail(recognised) });
    }
    return checkoutMeta({ ok: false, reason: 'keys', code: 'invalid_key_format', detail: detail([liveSecret ? '' : secretClass, livePublishable ? '' : publishableClass]) });
  }
  if (liveSecret || livePublishable) {
    return checkoutMeta({ ok: false, reason: 'live-key', code: 'live_keys_not_allowed', detail: process.env.VERCEL_ENV === 'production' ? 'switch_off' : 'not_production' });
  }
  if (process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT !== 'true') return checkoutMeta({ ok: false, reason: 'sandbox', code: 'sandbox_off', detail: detail([]) });
  if (!secret.value) return checkoutMeta({ ok: false, reason: 'sandbox', code: 'missing_secret_key', detail: detail(['secret:missing']) });
  if (!publishable.value) return checkoutMeta({ ok: false, reason: 'sandbox', code: 'missing_publishable_key', detail: detail(['publishable:missing']) });
  if (testSecret && testPublishable) {
    return checkoutMeta({ ok: true, mode: 'sandbox', reason: '', code: '', detail: detail([normalized.length ? 'normalized' : '']) });
  }
  return checkoutMeta({ ok: false, reason: 'sandbox', code: 'invalid_key_format', detail: detail([testSecret ? '' : secretClass, testPublishable ? '' : publishableClass]) });
}

function isRedCrossOnlineCourse(product) {
  const id = String(product && product.id || '');
  const tag = String(product && product.tag || '').trim().toLowerCase();
  return id.startsWith('crc-online-') || tag === 'canadian red cross';
}

function isTrainingOrCourse(product) {
  if (isRedCrossOnlineCourse(product)) return false;
  const category = String(product && product.category || '').trim().toLowerCase();
  const tag = String(product && product.tag || '').trim().toLowerCase();
  const id = String(product && product.id || '');
  if (product && (product.contact_for_pricing || product.training_source)) return true;
  if (category === 'first aid training' || category === 'online courses' || category === 'supplier training courses (sos)') return true;
  if (tag === 'sos') return true;
  if (id.startsWith('soteria-training-')) return true;
  return false;
}

function resolveCommerceMode(product) {
  const requested = String(product && product.mode || 'request_quote');
  if (/soteria ready/i.test(String(product && product.category || '') + ' ' + String(product && product.name || ''))) return 'request_quote';
  if (isTrainingOrCourse(product)) return 'request_quote';
  if (requested === 'inquiry_only' || requested === 'discovery_call' || requested === 'deposit_only') return requested;
  if (requested !== 'buy_now') return requested || 'request_quote';
  return checkoutEnabled() ? 'buy_now' : 'request_quote';
}

function checkoutEnabled() {
  return checkoutGate().ok;
}

module.exports = { envFlag, liveCheckoutEnabled, checkoutGate, checkoutEnabled, resolveCommerceMode, isTrainingOrCourse, isRedCrossOnlineCourse, normalizeEnvValue, stripeSecret, stripePublishable, stripeWebhookSecret };
