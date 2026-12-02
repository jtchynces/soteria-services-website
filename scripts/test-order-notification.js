const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { formatOrderEmail, notifyPaidOrder, clearNotifiedOrders } = require('../lib/order-notification');
const { formatToronto } = require('../lib/order-chat');

const WINTER = Date.parse('2026-12-02T02:35:00.000Z') / 1000;
const SUMMER = Date.parse('2026-07-02T02:35:00.000Z') / 1000;
const LIVE_OPENING = 'A Soteria order was completed. Place the supplier order with SOS only after you confirm stock, tax, and the shipping address.';
const TEST_OPENING = 'A Soteria order was completed in test mode. Place the supplier order with SOS only after you confirm stock, tax, and the shipping address.';
const TEST_WORDING = /test mode|test-mode|sandbox/i;

const envKeys = ['RESEND_API_KEY', 'ORDER_NOTIFICATION_FROM', 'ORDER_NOTIFICATION_EMAIL', 'MAIL_PROVIDER', 'ENABLE_STRIPE_SANDBOX_CHECKOUT', 'ENABLE_LIVE_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'VERCEL_ENV'];
const savedEnv = {};
for (const key of envKeys) savedEnv[key] = process.env[key];

function restoreEnv() {
  for (const key of envKeys) {
    if (savedEnv[key] == null) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
}

function clearCheckoutEnv() {
  for (const key of ['ENABLE_STRIPE_SANDBOX_CHECKOUT', 'ENABLE_LIVE_CHECKOUT', 'STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET', 'VERCEL_ENV']) delete process.env[key];
}

function enableSandbox() {
  clearCheckoutEnv();
  process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_test_local_only';
  process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_local_only';
  process.env.VERCEL_ENV = 'preview';
}

function session(extra) {
  return Object.assign({
    id: 'cs_live_100',
    livemode: true,
    currency: 'cad',
    amount_total: 2500,
    created: WINTER,
    customer_details: { name: 'Ava Stone', email: 'ava@valid.ca' },
    line_items: { data: [] }
  }, extra || {});
}

function stripeFor(load) {
  return { checkout: { sessions: { retrieve: async (id) => load(id) } } };
}

function eventFor(id, extra) {
  return Object.assign({ data: { object: { id } } }, extra || {});
}

(async () => {
  clearCheckoutEnv();
  clearNotifiedOrders();
  const source = fs.readFileSync(path.join(__dirname, '../lib/order-notification.js'), 'utf8');
  assert.equal(source.includes('test-mode checkout was completed'), false);
  const commerce = fs.readFileSync(path.join(__dirname, '../lib/commerce.js'), 'utf8');
  assert.match(commerce, /try \{ await notifyPaidOrder\(stripe, event\); \} catch \(error\) \{ console\.error\('\[order-email\] Notification failed\. The webhook was still accepted\.', error\); \}/);

  const live = formatOrderEmail(session());
  assert.match(live, new RegExp('^' + LIVE_OPENING.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.doesNotMatch(live, TEST_WORDING);
  assert.match(live, /Order time: Dec 1, 2026, 9:35 PM EST/);
  assert.ok(live.includes(formatToronto(new Date(WINTER * 1000))));

  const summer = formatOrderEmail(session({ created: SUMMER }));
  assert.match(summer, /Order time: Jul 1, 2026, 10:35 PM EDT/);
  assert.ok(summer.includes(formatToronto(new Date(SUMMER * 1000))));
  assert.doesNotMatch(summer, TEST_WORDING);

  const testMode = formatOrderEmail(session({ id: 'cs_live_testflag', livemode: false }));
  assert.match(testMode, new RegExp('^' + TEST_OPENING.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(testMode, /Order time: Dec 1, 2026, 9:35 PM EST/);
  assert.doesNotMatch(testMode, /test-mode checkout was completed/);

  const hinted = formatOrderEmail(session({ id: 'cs_live_hint', livemode: undefined, mode: 'sandbox' }));
  assert.match(hinted, /^A Soteria order was completed in test mode\./);
  const namedTest = formatOrderEmail(session({ id: 'cs_live_named', livemode: undefined, mode: 'test' }));
  assert.match(namedTest, /^A Soteria order was completed in test mode\./);
  const liveHint = formatOrderEmail(session({ mode: 'sandbox', livemode: true }));
  assert.doesNotMatch(liveHint, TEST_WORDING);

  const unspecified = formatOrderEmail(session({ id: 'cs_plain', livemode: undefined, mode: undefined }));
  assert.match(unspecified, /^A Soteria order was completed\./);
  assert.doesNotMatch(unspecified, TEST_WORDING);

  enableSandbox();
  const sandboxed = formatOrderEmail(session({ id: 'cs_plain_sandbox', livemode: undefined, mode: undefined }));
  assert.match(sandboxed, /^A Soteria order was completed in test mode\./);
  const liveDuringSandbox = formatOrderEmail(session({ id: 'cs_live_200', livemode: true }));
  assert.doesNotMatch(liveDuringSandbox, TEST_WORDING);
  assert.match(liveDuringSandbox, /^A Soteria order was completed\./);
  clearCheckoutEnv();

  const dated = formatOrderEmail(session({ created: undefined, livemode: true }));
  assert.match(dated, /Order time: /);

  process.env.RESEND_API_KEY = 're_testkeyvalue';
  process.env.ORDER_NOTIFICATION_FROM = 'Soteria <orders@soteriaservices.net>';
  delete process.env.MAIL_PROVIDER;
  let sent = [];
  const okFetch = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return { ok: true, status: 200, text: async () => '' };
  };
  const liveSent = await notifyPaidOrder(stripeFor(() => session()), eventFor('cs_live_100'), { fetchImpl: okFetch });
  assert.equal(liveSent.ok, true);
  assert.equal(sent[0].subject, 'Soteria order cs_live_100');
  assert.doesNotMatch(sent[0].subject, TEST_WORDING);
  assert.match(sent[0].text, /^A Soteria order was completed\./);
  assert.doesNotMatch(sent[0].text, TEST_WORDING);
  assert.match(sent[0].text, /Order time: Dec 1, 2026, 9:35 PM EST/);

  const again = await notifyPaidOrder(stripeFor(() => { throw new Error('duplicate should not retrieve'); }), eventFor('cs_live_100'), {
    fetchImpl: async () => { throw new Error('duplicate should not send'); }
  });
  assert.equal(again.skipped, true);
  assert.equal(again.reason, 'duplicate');
  assert.equal(sent.length, 1);

  clearNotifiedOrders();
  sent = [];
  const testSent = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_testflag', livemode: false })), eventFor('cs_live_testflag'), { fetchImpl: okFetch });
  assert.equal(testSent.ok, true);
  assert.equal(sent[0].subject, 'Soteria order cs_live_testflag (test mode)');
  assert.match(sent[0].text, /^A Soteria order was completed in test mode\./);

  clearNotifiedOrders();
  sent = [];
  const fromEvent = await notifyPaidOrder(
    stripeFor(() => session({ id: 'cs_event_live', livemode: undefined, mode: 'sandbox' })),
    eventFor('cs_event_live', { livemode: true }),
    { fetchImpl: okFetch }
  );
  assert.equal(fromEvent.ok, true);
  assert.equal(sent[0].subject, 'Soteria order cs_event_live');
  assert.doesNotMatch(sent[0].text, TEST_WORDING);

  clearNotifiedOrders();
  sent = [];
  enableSandbox();
  const fromSandboxEvent = await notifyPaidOrder(
    stripeFor(() => ({ id: 'cs_event_test', currency: 'cad', amount_total: 100, created: WINTER, customer_details: {}, line_items: { data: [] } })),
    eventFor('cs_event_test', { livemode: false }),
    { fetchImpl: okFetch }
  );
  assert.equal(fromSandboxEvent.ok, true);
  assert.equal(sent[0].subject, 'Soteria order cs_event_test (test mode)');
  assert.match(sent[0].text, /in test mode/);
  clearCheckoutEnv();

  clearNotifiedOrders();
  delete process.env.RESEND_API_KEY;
  delete process.env.ORDER_NOTIFICATION_FROM;
  const skipped = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_unconfigured' })), eventFor('cs_live_unconfigured'));
  assert.equal(skipped.reason, 'missing_api_key');
  const skippedAgain = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_unconfigured' })), eventFor('cs_live_unconfigured'));
  assert.equal(skippedAgain.reason, 'missing_api_key');

  clearNotifiedOrders();
  process.env.RESEND_API_KEY = 're_testkeyvalue';
  process.env.ORDER_NOTIFICATION_FROM = 'Soteria <orders@soteriaservices.net>';
  let failedSends = 0;
  const failed = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_retry' })), eventFor('cs_live_retry'), {
    fetchImpl: async () => { failedSends += 1; return { ok: false, status: 500, text: async () => 'nope' }; }
  });
  assert.equal(failed.ok, false);
  const retried = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_retry' })), eventFor('cs_live_retry'), {
    fetchImpl: async () => { failedSends += 1; return { ok: true, status: 200, text: async () => '' }; }
  });
  assert.equal(retried.ok, true);
  assert.equal(failedSends, 2);
  const afterSuccess = await notifyPaidOrder(stripeFor(() => { throw new Error('should not retrieve'); }), eventFor('cs_live_retry'), {
    fetchImpl: async () => { throw new Error('should not send'); }
  });
  assert.equal(afterSuccess.reason, 'duplicate');

  clearNotifiedOrders();
  const logs = [];
  const originalError = console.error;
  console.error = (...args) => logs.push(args.join(' '));
  let broken = false;
  let lookupFailure;
  let thrownSend;
  let thrownAgain;
  try {
    lookupFailure = await notifyPaidOrder(stripeFor(() => { throw new Error('stripe down\nsecret'); }), eventFor('cs_live_down'));
    thrownSend = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_throw' })), eventFor('cs_live_throw'), {
      sendMail: async () => { throw new Error('smtp exploded'); }
    });
    thrownAgain = await notifyPaidOrder(stripeFor(() => session({ id: 'cs_live_throw' })), eventFor('cs_live_throw'), {
      sendMail: async () => { throw new Error('smtp exploded again'); }
    });
  } catch (error) {
    broken = true;
  }
  console.error = originalError;
  assert.equal(broken, false);
  assert.equal(lookupFailure.skipped, true);
  assert.match(lookupFailure.reason, /stripe down/);
  assert.equal(thrownSend.skipped, true);
  assert.match(thrownSend.reason, /smtp exploded/);
  assert.match(thrownAgain.reason, /smtp exploded again/);
  assert.notEqual(thrownAgain.reason, 'duplicate');
  assert.equal(logs.some((line) => line.includes('[order-email]')), true);

  const missing = await notifyPaidOrder(stripeFor(() => session()), { data: { object: {} } });
  assert.equal(missing.skipped, true);
  assert.equal(missing.reason, 'session');

  restoreEnv();
  clearNotifiedOrders();
  console.log('Order notification checks passed.');
})().catch((error) => {
  restoreEnv();
  clearNotifiedOrders();
  console.error(error);
  process.exitCode = 1;
});
