const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Readable } = require('node:stream');
const RealStripe = require('stripe');

const migrationPath = 'supabase/migrations/014_order_idempotency.sql';
const migration = fs.readFileSync(migrationPath, 'utf8');
const numbered = fs.readdirSync('supabase/migrations').filter((name) => /^\d+_/.test(name)).sort();
assert.equal(numbered[numbered.length - 1], '014_order_idempotency.sql');
assert.ok(numbered.includes('013_first_aid_quote_only_courses.sql'));
assert.match(migration, /orders_paid_checkout_session_id_unique/);
assert.match(migration, /orders_stripe_event_id_unique/);
assert.match(migration, /on conflict do nothing|add constraint orders_paid_checkout_session_id_unique unique/i);
assert.match(migration, /raise exception/i);
assert.match(migration, /no orders were deleted or updated/i);
assert.match(migration, /payment_status = 'checkout\.session\.completed'/);
assert.doesNotMatch(migration, /\bdelete\s+from\b/i);
assert.doesNotMatch(migration, /\btruncate\b/i);
assert.doesNotMatch(migration, /\bdrop\s+table\b/i);
assert.doesNotMatch(migration, /set\s+payment_status/i);

const real = new RealStripe('sk_test_local_only');
const sessions = new Map();
const rows = [];
const upserts = [];
let failure = null;

function StripeClient() {
  this.webhooks = real.webhooks;
  this.checkout = {
    sessions: {
      async retrieve(id) {
        const found = sessions.get(id);
        if (!found) throw new Error('unknown session');
        return found;
      }
    }
  };
}
const stripePath = require.resolve('stripe');
require.cache[stripePath].exports = StripeClient;

function conflicts(row, column) {
  const value = row[column];
  if (value == null || value === '') return null;
  return rows.find((existing) => existing[column] === value) || null;
}

function storeUpsert(row, options) {
  upserts.push({ onConflict: options && options.onConflict, ignoreDuplicates: options && options.ignoreDuplicates });
  if (failure) return { data: null, error: failure };
  if (!options || options.ignoreDuplicates !== true) {
    return { data: null, error: { code: 'test', message: 'paid orders must use on conflict do nothing' } };
  }
  const column = options.onConflict;
  if (conflicts(row, column)) return { data: [], error: null };
  const other = column === 'paid_checkout_session_id' ? 'stripe_event_id' : 'paid_checkout_session_id';
  if (conflicts(row, other)) {
    const name = other === 'stripe_event_id' ? 'orders_stripe_event_id_unique' : 'orders_paid_checkout_session_id_unique';
    return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "' + name + '"' } };
  }
  const saved = Object.assign({ id: 'order-' + (rows.length + 1) }, row);
  rows.push(saved);
  return { data: [{ id: saved.id }], error: null };
}

const supabasePath = require.resolve('@supabase/supabase-js');
require.cache[supabasePath] = {
  id: supabasePath,
  filename: supabasePath,
  loaded: true,
  exports: {
    createClient: () => ({
      from(table) {
        assert.equal(table, 'orders');
        return {
          insert(row) {
            if (failure) return Promise.resolve({ error: failure });
            rows.push(Object.assign({ id: 'order-' + (rows.length + 1) }, row));
            return Promise.resolve({ error: null });
          },
          upsert(row, options) {
            const result = storeUpsert(row, options);
            return { select() { return Promise.resolve(result); } };
          }
        };
      }
    })
  }
};

process.env.SUPABASE_URL = 'https://development.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'local-only';
process.env.STRIPE_SECRET_KEY = 'sk_test_local_only';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local_order_idempotency';
process.env.RESEND_API_KEY = 're_test_local_only';
process.env.ORDER_NOTIFICATION_FROM = 'Soteria <orders@soteriaservices.net>';
delete process.env.ORDER_NOTIFICATION_EMAIL;
delete process.env.ORDER_CHAT_WEBHOOK_URL;
delete process.env.MAIL_PROVIDER;
delete process.env.CUSTOMER_CONFIRMATION_FROM;

const { stripeWebhook } = require('../lib/commerce');
const { saveOrderRecord } = require('../lib/content');
const { clearNotifiedOrders } = require('../lib/order-notification');
const { clearCustomerConfirmations } = require('../lib/customer-confirmation');

function clearNotices() {
  clearNotifiedOrders();
  clearCustomerConfirmations();
}

const emails = [];
global.fetch = async (url, init) => {
  if (String(url) !== 'https://api.resend.com/emails') throw new Error('unexpected fetch ' + url);
  emails.push(JSON.parse(init.body));
  return { ok: true, status: 200, text: async () => '' };
};

function completedEvent(eventId, sessionId) {
  const session = {
    id: sessionId,
    object: 'checkout.session',
    livemode: false,
    currency: 'cad',
    amount_total: 2500,
    created: 1760000000,
    payment_intent: 'pi_' + sessionId,
    customer_details: { name: 'Ava Stone', email: 'ava@valid.ca', phone: '555' },
    metadata: { organization: 'Acme', product_id: 'aed-1', product_category: 'AED', notes: '' },
    shipping_details: { address: { postal_code: 'N7M 5L1', city: 'Chatham', country: 'CA' } },
    line_items: { data: [] }
  };
  sessions.set(sessionId, session);
  return { id: eventId, object: 'event', type: 'checkout.session.completed', livemode: false, data: { object: session } };
}

function paymentEvent(eventId, intentId) {
  return {
    id: eventId,
    object: 'event',
    type: 'payment_intent.succeeded',
    livemode: false,
    data: { object: { id: intentId, object: 'payment_intent', amount_received: 2500 } }
  };
}

async function post(event, header) {
  const payload = JSON.stringify(event);
  const signature = header === undefined
    ? real.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET })
    : header;
  const req = Readable.from([Buffer.from(payload)]);
  req.method = 'POST';
  req.headers = header === null ? {} : { 'stripe-signature': signature };
  let status;
  let body;
  const res = {
    writeHead(code) { status = code; },
    end(data) { body = JSON.parse(data); }
  };
  await stripeWebhook(req, res);
  return { status, body };
}

function paidRows(sessionId) {
  return rows.filter((row) => row.paid_checkout_session_id === sessionId);
}

(async () => {
  clearNotices();
  const started = await saveOrderRecord({
    customer: 'Ava Stone',
    organization: 'Acme',
    email: 'ava@valid.ca',
    phone: '555',
    product: 'aed-1',
    category: 'AED',
    amount: 2500,
    status: 'checkout_started',
    stripe_checkout_session_id: 'cs_test_started',
    notes: ''
  });
  assert.equal(started.inserted, true);
  assert.equal(rows.find((row) => row.payment_status === 'checkout_started').paid_checkout_session_id, undefined);

  const paid = await post(completedEvent('evt_started_paid', 'cs_test_started'));
  assert.equal(paid.status, 200);
  assert.equal(paid.body.duplicate, false);
  assert.equal(rows.filter((row) => row.stripe_checkout_session_id === 'cs_test_started').length, 2);
  assert.equal(paidRows('cs_test_started').length, 1);
  assert.equal(upserts[0].onConflict, 'paid_checkout_session_id');
  assert.equal(upserts[0].ignoreDuplicates, true);
  assert.equal(emails.length, 2);
  assert.match(emails[0].subject, /^Soteria order cs_test_started/);
  assert.match(emails[0].text, /^A Soteria order was completed in test mode\./);
  assert.equal(emails[0].to[0], 'josh@soteriaservices.net');
  assert.equal(emails[0].reply_to, undefined);
  assert.equal(emails[1].to[0], 'ava@valid.ca');
  assert.equal(emails[1].from, 'Soteria Services <orders@soteriaservices.net>');
  assert.equal(emails[1].reply_to, 'josh@soteriaservices.net');
  assert.match(emails[1].subject, /cs_test_started/);
  assert.doesNotMatch(emails[1].text + emails[1].html, /555|Soteria Pulse|sostor\.com|SOS Emergency Response Technologies/i);

  clearNotices();
  const replay = await post(completedEvent('evt_started_paid', 'cs_test_started'));
  assert.equal(replay.status, 200);
  assert.equal(replay.body.duplicate, true);
  assert.equal(paidRows('cs_test_started').length, 1);
  assert.equal(emails.length, 2);

  const renamed = await post(completedEvent('evt_started_paid_again', 'cs_test_started'));
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.duplicate, true);
  assert.equal(paidRows('cs_test_started').length, 1);
  assert.equal(emails.length, 2);

  clearNotices();
  const beforeConcurrentEmails = emails.length;
  const [left, right] = await Promise.all([
    post(completedEvent('evt_concurrent_a', 'cs_test_concurrent')),
    post(completedEvent('evt_concurrent_b', 'cs_test_concurrent'))
  ]);
  assert.equal(left.status, 200);
  assert.equal(right.status, 200);
  assert.equal([left.body.duplicate, right.body.duplicate].filter(Boolean).length, 1);
  assert.equal(paidRows('cs_test_concurrent').length, 1);
  assert.equal(emails.length, beforeConcurrentEmails + 2);
  assert.match(emails[emails.length - 1].subject, /cs_test_concurrent/);

  const other = await post(completedEvent('evt_other', 'cs_test_other'));
  assert.equal(other.status, 200);
  assert.equal(other.body.duplicate, false);
  assert.equal(paidRows('cs_test_other').length, 1);
  assert.equal(emails.length, beforeConcurrentEmails + 4);

  const beforeIntent = rows.length;
  const beforeIntentEmails = emails.length;
  const intent = await post(paymentEvent('evt_intent', 'pi_test_intent'));
  const intentAgain = await post(paymentEvent('evt_intent', 'pi_test_intent'));
  assert.equal(intent.status, 200);
  assert.equal(intent.body.duplicate, false);
  assert.equal(intentAgain.status, 200);
  assert.equal(intentAgain.body.duplicate, true);
  assert.equal(rows.length, beforeIntent + 1);
  assert.equal(rows[rows.length - 1].stripe_event_id, 'evt_intent');
  assert.equal(rows[rows.length - 1].paid_checkout_session_id, undefined);
  assert.equal(emails.length, beforeIntentEmails);

  const beforeFailure = { rows: rows.length, emails: emails.length };
  failure = { code: '08006', message: 'connection refused' };
  const unavailable = await post(completedEvent('evt_down', 'cs_test_down'));
  assert.equal(unavailable.status, 500);
  assert.equal(unavailable.body.error, 'Order could not be saved');
  failure = null;
  assert.equal(rows.length, beforeFailure.rows);
  assert.equal(emails.length, beforeFailure.emails);
  assert.equal(paidRows('cs_test_down').length, 0);

  failure = { code: '23505', message: 'duplicate key value violates unique constraint "orders_paid_checkout_session_id_unique"' };
  const forced = await saveOrderRecord({
    status: 'checkout.session.completed',
    stripe_checkout_session_id: 'cs_test_forced',
    stripe_event_id: 'evt_forced',
    customer: 'Ava',
    amount: 2500
  });
  assert.equal(forced.duplicate, true);
  assert.equal(forced.inserted, false);
  failure = { code: '23505', message: 'duplicate key value violates unique constraint "orders_pkey"' };
  const unexpected = await saveOrderRecord({
    status: 'checkout.session.completed',
    stripe_checkout_session_id: 'cs_test_unexpected',
    stripe_event_id: 'evt_unexpected',
    customer: 'Ava',
    amount: 2500
  });
  assert.equal(unexpected.duplicate, false);
  assert.equal(unexpected.error.code, '23505');
  failure = null;

  const beforeMissing = { rows: rows.length, emails: emails.length };
  const missing = await post({
    id: '',
    object: 'event',
    type: 'checkout.session.completed',
    data: { object: { object: 'checkout.session', amount_total: 2500, customer_details: {} } }
  });
  assert.equal(missing.status, 500);
  assert.equal(missing.body.error, 'Order could not be saved');
  assert.equal(rows.length, beforeMissing.rows);
  assert.equal(emails.length, beforeMissing.emails);

  const beforeUnconfigured = { rows: rows.length, emails: emails.length };
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const unconfigured = await saveOrderRecord({
    status: 'checkout_started',
    customer: 'Ava',
    stripe_checkout_session_id: 'cs_test_nostore'
  });
  assert.equal(unconfigured.skipped, true);
  assert.equal(unconfigured.inserted, false);
  const noStore = await post(completedEvent('evt_nostore', 'cs_test_nostore'));
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'local-only';
  assert.equal(noStore.status, 500);
  assert.equal(noStore.body.error, 'Order could not be saved');
  assert.equal(rows.length, beforeUnconfigured.rows);
  assert.equal(emails.length, beforeUnconfigured.emails);

  const beforeReject = { rows: rows.length, emails: emails.length };
  const forged = await post(completedEvent('evt_forged', 'cs_test_forged'), 't=1,v1=deadbeef');
  assert.equal(forged.status, 400);
  assert.match(forged.body.error, /signature verification failed/i);
  const unsigned = await post(completedEvent('evt_unsigned', 'cs_test_unsigned'), null);
  assert.equal(unsigned.status, 400);
  assert.match(unsigned.body.error, /signature verification failed/i);
  assert.equal(rows.length, beforeReject.rows);
  assert.equal(emails.length, beforeReject.emails);
  assert.equal(paidRows('cs_test_forged').length, 0);
  assert.equal(paidRows('cs_test_unsigned').length, 0);

  const beforeCustomerFailure = emails.length;
  const savedFetch = global.fetch;
  global.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    if (body.to && body.to[0] === 'ava@valid.ca') return { ok: false, status: 500, text: async () => 'rejected' };
    return savedFetch(url, init);
  };
  const customerDown = await post(completedEvent('evt_customer_down', 'cs_test_customer_down'));
  global.fetch = savedFetch;
  assert.equal(customerDown.status, 200);
  assert.equal(customerDown.body.duplicate, false);
  assert.equal(paidRows('cs_test_customer_down').length, 1);
  assert.equal(emails.length, beforeCustomerFailure + 1);
  assert.match(emails[emails.length - 1].subject, /^Soteria order cs_test_customer_down/);
  assert.equal(emails[emails.length - 1].to[0], 'josh@soteriaservices.net');

  console.log('Order idempotency checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
