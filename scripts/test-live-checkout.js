const assert = require('node:assert/strict');
const { Readable } = require('node:stream');

for (const key of ['VERCEL_ENV', 'ENABLE_LIVE_CHECKOUT', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'SOS_PRICED_CATALOGUE', 'SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY']) {
  delete process.env[key];
}
process.env.STRIPE_SECRET_KEY = 'sk_test_local_only';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local_only';

const { checkoutGate, createCheckoutSession, stripeWebhook, resolveCheckoutItems } = require('../lib/commerce');
const { pricedProducts } = require('../lib/priced-catalogue');

function use(values) {
  for (const key of ['VERCEL_ENV', 'ENABLE_LIVE_CHECKOUT', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET']) {
    delete process.env[key];
  }
  Object.assign(process.env, values);
}

async function post(handler, body, headers = {}) {
  const req = Readable.from([JSON.stringify(body || {})]);
  req.method = 'POST';
  req.headers = headers;
  let status;
  let payload;
  const res = { writeHead(code) { status = code; }, end(data) { payload = JSON.parse(data); } };
  await handler(req, res);
  return { status, payload };
}

function inStock() {
  return pricedProducts().filter((product) => product.inventory_status === 'in_stock' && Number(product.amount) >= 50);
}

(async () => {
  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: ' TRUE ', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().mode, 'live');
  const liveAccepted = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(liveAccepted.status, 400);
  assert.match(liveAccepted.payload.error, /no longer available/i);

  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: 'true', ENABLE_STRIPE_SANDBOX_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_test_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().ok, false);
  const liveTestKey = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(liveTestKey.status, 503);
  assert.match(liveTestKey.payload.error, /not available yet/i);

  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: 'false', ENABLE_STRIPE_SANDBOX_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().ok, false);
  const prodOff = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(prodOff.status, 503);

  use({ VERCEL_ENV: 'preview', ENABLE_LIVE_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().ok, false);
  const previewLive = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(previewLive.status, 503);

  use({ ENABLE_LIVE_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().ok, false);
  const localLive = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(localLive.status, 503);

  use({ VERCEL_ENV: 'preview', ENABLE_STRIPE_SANDBOX_CHECKOUT: 'true', ENABLE_LIVE_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_test_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_local_only' });
  assert.equal(checkoutGate().mode, 'sandbox');
  const previewTest = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(previewTest.status, 400);

  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only' });
  assert.equal(checkoutGate().reason, 'webhook');
  const liveWithoutSecret = await post(createCheckoutSession, { productId: 'missing-product' });
  assert.equal(liveWithoutSecret.status, 503);
  assert.match(liveWithoutSecret.payload.error, /Webhook verification is not configured/);
  const unsigned = await post(stripeWebhook, { type: 'checkout.session.completed', data: { object: {} } });
  assert.equal(unsigned.status, 503);
  assert.match(unsigned.payload.error, /Webhook verification is not configured/);
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local_only';
  const forged = await post(stripeWebhook, { type: 'checkout.session.completed', data: { object: {} } }, { 'stripe-signature': 'invalid' });
  assert.equal(forged.status, 400);
  assert.match(forged.payload.error, /signature verification failed/i);

  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: '"true"', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  assert.equal(checkoutGate().ok, false);

  use({ VERCEL_ENV: 'production', ENABLE_LIVE_CHECKOUT: 'true', ENABLE_STRIPE_SANDBOX_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_live_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_local_only', STRIPE_WEBHOOK_SECRET: 'whsec_local_only' });
  const liveStock = inStock();
  assert.ok(liveStock.length > 0);
  assert.ok(liveStock.every((product) => product.checkout_before_tax_confirmation !== true && product.mode === 'request_quote' && product.tax_behavior === 'confirm_manually'));
  await assert.rejects(() => resolveCheckoutItems([{ productId: 'a', quantity: 1 }], async () => ({ id: 'a', name: 'AED', mode: 'buy_now', amount: 120000, currency: 'cad', tax_behavior: 'confirm_manually', checkout_verified: true, price_verified: true, fulfillment_verified: true, shipping_verified: true, checkout_before_tax_confirmation: false })), /Tax must be confirmed/);

  use({ VERCEL_ENV: 'preview', ENABLE_STRIPE_SANDBOX_CHECKOUT: 'true', STRIPE_SECRET_KEY: 'sk_test_local_only', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_local_only' });
  const sandboxStock = inStock();
  assert.ok(sandboxStock.every((product) => product.checkout_before_tax_confirmation === true && product.mode === 'buy_now'));

  console.log('Live checkout gate checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
