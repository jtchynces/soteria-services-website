const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { postOrderChat, notifyOrderChat, buildOrderChat, clearPostedOrders } = require('../lib/order-chat');

function session() {
  return {
    id: 'cs_test_order',
    currency: 'cad',
    amount_total: 203398,
    created: Date.parse('2026-12-02T02:35:00.000Z') / 1000,
    customer_details: { name: '', email: 'buyer@valid.ca' },
    line_items: { data: [{ description: 'Zoll AED Plus', quantity: 2, price: { unit_amount: 100000 } }] }
  };
}

function savedEnv() {
  return {
    ORDER_CHAT_WEBHOOK_URL: process.env.ORDER_CHAT_WEBHOOK_URL,
    ORDER_CHAT_WEBHOOK_SECRET: process.env.ORDER_CHAT_WEBHOOK_SECRET
  };
}

(async () => {
  const previous = savedEnv();
  delete process.env.ORDER_CHAT_WEBHOOK_URL;
  delete process.env.ORDER_CHAT_WEBHOOK_SECRET;
  clearPostedOrders();
  const missing = await postOrderChat(session(), { fetchImpl: async () => { throw new Error('should not send'); } });
  assert.deepEqual(missing, { skipped: true, reason: 'unconfigured' });

  const bad = await postOrderChat(session(), { url: 'not a url', fetchImpl: async () => { throw new Error('should not send'); } });
  assert.equal(bad.skipped, true);
  assert.equal(bad.reason, 'invalid_url');

  let sent;
  const ok = await postOrderChat(session(), {
    url: 'https://chat.example/hook?token=do-not-log',
    fetchImpl: async (url, init) => { sent = { url, init }; return { ok: true, status: 200 }; }
  });
  assert.equal(ok.ok, true);
  const body = JSON.parse(sent.init.body);
  assert.equal(body.event, 'order.paid');
  assert.equal(body.order_id, 'cs_test_order');
  assert.equal(body.stripe_session_id, 'cs_test_order');
  assert.equal(body.customer_name, 'buyer@valid.ca');
  assert.equal(body.customer_email, 'buyer@valid.ca');
  assert.deepEqual(body.items, [{ name: 'Zoll AED Plus', quantity: 2, unit_amount_cents: 100000, line_total_cents: 200000 }]);
  assert.equal(body.total_cents, 203398);
  assert.equal(body.currency, 'cad');
  assert.equal(body.total_formatted, '$2,033.98 CAD');
  assert.equal(body.order_time_iso, '2026-12-02T02:35:00.000Z');
  assert.equal(body.order_time_toronto, 'Dec 1, 2026, 9:35 PM EST');
  assert.match(body.text, /2 × Zoll AED Plus/);
  assert.match(body.text, /\$2,033\.98 CAD/);
  assert.equal(body.card.title, 'Paid order');
  assert.equal(body.card.fields.find((field) => field.name === 'Customer').value, 'buyer@valid.ca');
  assert.equal(sent.init.headers['X-Soteria-Signature'], undefined);

  const named = buildOrderChat({ id: 'cs_named', currency: 'cad', amount_total: 100, customer_details: { name: 'Ava Stone' }, line_items: { data: [] } });
  assert.equal(named.customer_name, 'Ava Stone');
  const blank = buildOrderChat({ id: 'cs_blank', currency: 'cad', amount_total: 0, customer_details: {} });
  assert.equal(blank.customer_name, 'Customer');

  clearPostedOrders();
  let signed;
  await postOrderChat(session(), {
    url: 'https://chat.example/hook',
    secret: 'sekrit',
    fetchImpl: async (url, init) => { signed = init; return { ok: true, status: 200 }; }
  });
  const hex = crypto.createHmac('sha256', 'sekrit').update(signed.body).digest('hex');
  assert.equal(signed.headers['X-Soteria-Signature'], 'sha256=' + hex);
  assert.equal(signed.headers['X-Webhook-Signature'], 'sha256=' + hex);
  assert.equal(signed.headers['X-Hub-Signature-256'], 'sha256=' + hex);
  assert.equal(signed.headers.Authorization, undefined);

  clearPostedOrders();
  process.env.ORDER_CHAT_WEBHOOK_URL = ' ORDER_CHAT_WEBHOOK_URL="https://chat.example/from-env" \n';
  process.env.ORDER_CHAT_WEBHOOK_SECRET = "ORDER_CHAT_WEBHOOK_SECRET='sekrit'\n";
  let fromEnv;
  const normalized = await postOrderChat(session(), {
    fetchImpl: async (url, init) => { fromEnv = { url, init }; return { ok: true, status: 200 }; }
  });
  assert.equal(normalized.ok, true);
  assert.equal(fromEnv.url, 'https://chat.example/from-env');
  const envHex = crypto.createHmac('sha256', 'sekrit').update(fromEnv.init.body).digest('hex');
  assert.equal(fromEnv.init.headers['X-Soteria-Signature'], 'sha256=' + envHex);

  clearPostedOrders();
  const logs = [];
  const original = console.error;
  console.error = (...args) => logs.push(args.join(' '));
  let failed;
  try {
    failed = await postOrderChat({ id: 'cs_fail', currency: 'cad', amount_total: 50 }, {
      url: 'https://chat.example/hook?token=do-not-log',
      secret: 'sekrit',
      fetchImpl: async () => { throw new Error('network token=do-not-log sekrit'); }
    });
  } finally {
    console.error = original;
  }
  assert.equal(failed.ok, false);
  assert.equal(failed.reason, 'request_failed');
  assert.equal(logs.some((line) => /do-not-log|sekrit|token=/.test(line)), false);

  clearPostedOrders();
  const timed = await postOrderChat({ id: 'cs_slow', currency: 'cad', amount_total: 50 }, {
    url: 'https://chat.example/hook',
    timeoutMs: 20,
    fetchImpl: (url, init) => new Promise((resolve, reject) => {
      init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    })
  });
  assert.equal(timed.reason, 'timeout');

  const httpError = await postOrderChat({ id: 'cs_http', currency: 'cad', amount_total: 50 }, {
    url: 'https://chat.example/hook',
    fetchImpl: async () => ({ ok: false, status: 503 })
  });
  assert.equal(httpError.reason, 'http_503');

  let nodeCalled = false;
  await postOrderChat({ id: 'cs_node', currency: 'cad', amount_total: 50 }, {
    url: 'https://chat.example/hook',
    fetchImpl: null,
    nodeRequest: async () => { nodeCalled = true; return { ok: true, status: 200 }; }
  });
  assert.equal(nodeCalled, true);

  const again = await postOrderChat({ id: 'cs_node', currency: 'cad', amount_total: 50 }, {
    url: 'https://chat.example/hook',
    fetchImpl: async () => { throw new Error('duplicate should not send'); }
  });
  assert.equal(again.reason, 'duplicate');

  const handled = await notifyOrderChat({ checkout: { sessions: { retrieve: async () => { throw new Error('stripe down token=do-not-log'); } } } }, { data: { object: { id: 'cs_lookup' } } });
  assert.equal(handled.skipped, true);
  assert.equal(handled.reason, 'error');

  if (previous.ORDER_CHAT_WEBHOOK_URL == null) delete process.env.ORDER_CHAT_WEBHOOK_URL;
  else process.env.ORDER_CHAT_WEBHOOK_URL = previous.ORDER_CHAT_WEBHOOK_URL;
  if (previous.ORDER_CHAT_WEBHOOK_SECRET == null) delete process.env.ORDER_CHAT_WEBHOOK_SECRET;
  else process.env.ORDER_CHAT_WEBHOOK_SECRET = previous.ORDER_CHAT_WEBHOOK_SECRET;
  clearPostedOrders();
  console.log('Order chat checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
