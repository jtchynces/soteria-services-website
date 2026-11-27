const assert = require('node:assert/strict');
const { Readable } = require('node:stream');

for (const key of ['VERCEL_ENV', 'ENABLE_LIVE_CHECKOUT', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY']) delete process.env[key];
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';
process.env.STRIPE_SECRET_KEY = 'sk_test_UNIQUELEAKTOKEN9f3a';
process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_UNIQUELEAKTOKEN9f3a';

const { getProductList, productsHandler } = require('../lib/content');
const { createCheckoutSession, checkoutGate } = require('../lib/commerce');

function noSecrets(payload) {
  const text = JSON.stringify(payload);
  assert.equal(text.includes('UNIQUELEAKTOKEN9f3a'), false);
  assert.equal(text.includes('sk_test_'), false);
  assert.equal(text.includes('pk_test_'), false);
  assert.equal(text.includes('sk_live_'), false);
  assert.equal(text.includes('pk_live_'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(payload, 'key'), false);
}

(async () => {
  const rows = [
    { id: 'athletic-box', category: 'First Aid Training', name: 'Athletic Standard - Utility Box (Plastic) Medium', description: 'A plastic box', amount: 2500, mode: 'buy_now', enabled: true, checkout_verified: true },
    { id: 'trauma-kit', category: 'First Aid Kits & Refills', name: 'Trauma/Crisis Standard (Nylon) Small', description: 'Contents '.repeat(40), amount: 3500, mode: 'buy_now', enabled: true, checkout_verified: true },
    { id: 'db-basic', category: 'First Aid Training', name: 'Basic/Emergency First Aid', amount: 100, mode: 'buy_now', enabled: true, checkout_verified: true },
    { id: 'db-inter', category: 'First Aid Training', name: 'Intermediate/Standard First Aid & CPR', amount: 100, mode: 'buy_now', enabled: true, checkout_verified: true }
  ];
  const db = { from: () => ({ select: () => ({ order: async () => ({ data: rows, error: null }) }) }) };
  const products = await getProductList(db);
  assert.equal(products.some((product) => product.mode === 'buy_now'), false);
  assert.equal(products.find((product) => product.id === 'athletic-box').mode, 'request_quote');
  assert.equal(products.find((product) => product.id === 'trauma-kit').mode, 'request_quote');
  const basic = products.find((product) => product.id === 'db-basic');
  const intermediate = products.find((product) => product.id === 'db-inter');
  assert.equal(basic.name, 'Basic First Aid (formerly Emergency First Aid)');
  assert.equal(basic.mode, 'request_quote');
  assert.equal(intermediate.name, 'Intermediate First Aid (formerly Standard First Aid)');
  assert.equal(intermediate.mode, 'request_quote');
  assert.ok(products.filter((product) => product.category === 'First Aid Training' || product.category === 'Online Courses').every((product) => product.mode === 'request_quote'));

  const gate = checkoutGate();
  assert.equal(gate.ok, false);
  assert.equal(gate.code, 'sandbox_off');
  const req = Readable.from([]);
  req.method = 'GET';
  req.headers = {};
  let listed;
  await productsHandler(req, { writeHead() {}, end(data) { listed = JSON.parse(data); } });
  assert.equal(listed.checkoutReason, 'sandbox_off');
  assert.equal(listed.liveSwitch, false);
  assert.equal(listed.products.some((product) => product.mode === 'buy_now'), false);
  noSecrets(listed);

  process.env.VERCEL_ENV = 'preview';
  process.env.ENABLE_LIVE_CHECKOUT = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_live_UNIQUELEAKTOKEN9f3a';
  process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_live_UNIQUELEAKTOKEN9f3a';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_UNIQUELEAKTOKEN9f3a';
  const preview = checkoutGate();
  assert.equal(preview.code, 'live_keys_not_allowed');
  assert.equal(preview.detail, 'not_production');
  const post = Readable.from([JSON.stringify({ productId: 'missing' })]);
  post.method = 'POST';
  post.headers = {};
  let denied;
  await createCheckoutSession(post, { writeHead() {}, end(data) { denied = JSON.parse(data); } });
  assert.equal(denied.checkoutReason, 'live_keys_not_allowed');
  assert.equal(denied.checkoutDetail, 'not_production');
  assert.match(denied.error, /not available yet/i);
  noSecrets(denied);
  console.log('Checkout-off mode checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
