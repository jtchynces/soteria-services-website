const assert = require('node:assert/strict');
const { Readable } = require('node:stream');

for (const key of ['VERCEL_ENV', 'ENABLE_LIVE_CHECKOUT', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY']) delete process.env[key];

const { checkoutGate, normalizeEnvValue, stripeSecret, stripePublishable, stripeWebhookSecret } = require('../lib/env-flag');
const { createCheckoutSession, productsHandler } = require('../lib/commerce');

const token = 'UNIQUELEAKTOKEN9f3a';
function noSecrets(value) {
  const text = JSON.stringify(value);
  assert.equal(text.includes(token), false);
  assert.equal(text.includes('sk_live_' + token), false);
  assert.equal(text.includes('rk_live_' + token), false);
  assert.equal(text.includes('pk_live_' + token), false);
  assert.equal(text.includes('whsec_' + token), false);
}

assert.deepEqual(normalizeEnvValue('STRIPE_SECRET_KEY', ' \n"STRIPE_SECRET_KEY=rk_live_' + token + '" \r\n').notes.sort(), ['has_name_prefix', 'quoted', 'whitespace']);
assert.equal(normalizeEnvValue('STRIPE_SECRET_KEY', ' \n"STRIPE_SECRET_KEY=rk_live_' + token + '" \r\n').value, 'rk_live_' + token);

process.env.VERCEL_ENV = 'production';
process.env.ENABLE_LIVE_CHECKOUT = 'true';
process.env.STRIPE_SECRET_KEY = 'STRIPE_SECRET_KEY="rk_live_' + token + '"\n';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = ' "pk_live_' + token + '" ';
process.env.STRIPE_WEBHOOK_SECRET = 'STRIPE_WEBHOOK_SECRET=whsec_' + token + '\n';
const normalized = checkoutGate();
assert.equal(normalized.ok, true);
assert.equal(normalized.mode, 'live');
assert.match(normalized.detail, /normalized/);
assert.match(normalized.detail, /secret:rk_live/);
assert.match(normalized.detail, /secret:quoted/);
assert.equal(stripeSecret(), 'rk_live_' + token);
assert.equal(stripePublishable(), 'pk_live_' + token);
assert.equal(stripeWebhookSecret(), 'whsec_' + token);
noSecrets(normalized);

process.env.STRIPE_SECRET_KEY = 'mk_live_' + token;
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_live_' + token;
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_' + token;
const unknown = checkoutGate();
assert.equal(unknown.ok, false);
assert.equal(unknown.code, 'invalid_key_format');
assert.match(unknown.detail, /secret:unknown_prefix/);
noSecrets(unknown);

process.env.STRIPE_SECRET_KEY = 'sk_test_' + token;
const testInLive = checkoutGate();
assert.equal(testInLive.ok, false);
assert.match(testInLive.detail, /secret:test_in_live/);
noSecrets(testInLive);

process.env.STRIPE_SECRET_KEY = 'rk_live_' + token;
process.env.STRIPE_WEBHOOK_SECRET = 'not-a-webhook-' + token;
const badWebhook = checkoutGate();
assert.equal(badWebhook.ok, false);
assert.match(badWebhook.detail, /webhook:unknown_prefix/);
noSecrets(badWebhook);

(async () => {
  const req = Readable.from([JSON.stringify({ productId: 'missing' })]);
  req.method = 'POST';
  req.headers = {};
  let denied;
  await createCheckoutSession(req, { writeHead() {}, end(data) { denied = JSON.parse(data); } });
  noSecrets(denied);
  const listReq = Readable.from([]);
  listReq.method = 'GET';
  listReq.headers = {};
  let listed;
  await productsHandler(listReq, { writeHead() {}, end(data) { listed = JSON.parse(data); } });
  noSecrets(listed);
  console.log('Stripe env normalization checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
