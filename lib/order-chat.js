const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const { normalizeEnvValue } = require('./env-flag');

const DEFAULT_TIMEOUT_MS = 5000;
const postedSessions = new Set();

function readEnv(name) {
  return normalizeEnvValue(name, process.env[name]).value;
}

function parseTarget(value) {
  if (!value) return { url: '', reason: 'unconfigured' };
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return { url: '', reason: 'invalid_url' };
    return { url: url.toString(), reason: '' };
  } catch (error) {
    return { url: '', reason: 'invalid_url' };
  }
}

function webhookTarget() {
  return parseTarget(readEnv('ORDER_CHAT_WEBHOOK_URL'));
}

function formatTotal(cents, currency) {
  const code = String(currency || 'cad').toUpperCase();
  let amount = '$0.00';
  try {
    amount = new Intl.NumberFormat('en-CA', { style: 'currency', currency: code }).format((Number(cents) || 0) / 100);
  } catch (error) {
    amount = '$' + ((Number(cents) || 0) / 100).toFixed(2);
  }
  return amount + ' ' + code;
}

function formatToronto(date) {
  const when = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Toronto',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short'
  }).format(when);
}

function lineItems(session) {
  const rows = session && session.line_items && Array.isArray(session.line_items.data) ? session.line_items.data : [];
  return rows.map((line) => {
    const product = line && line.price && line.price.product && typeof line.price.product === 'object' ? line.price.product : {};
    const quantity = Number(line && line.quantity) || 0;
    const unit = Number(line && line.price && line.price.unit_amount) || 0;
    const name = String((line && line.description) || product.name || 'Item').replace(/\s+/g, ' ').trim() || 'Item';
    return { name, quantity, unit_amount_cents: unit, line_total_cents: unit * quantity };
  });
}

function customerName(session) {
  const details = session && session.customer_details || {};
  const email = String(details.email || session.customer_email || '').trim();
  const name = String(details.name || '').trim();
  return name || email || 'Customer';
}

function buildOrderChat(session) {
  const items = lineItems(session);
  const currency = String(session && session.currency || 'cad').toLowerCase();
  const total = Number(session && session.amount_total) || 0;
  const created = session && session.created ? new Date(Number(session.created) * 1000) : new Date();
  const when = formatToronto(created);
  const totalFormatted = formatTotal(total, currency);
  const name = customerName(session);
  const email = String((session.customer_details && session.customer_details.email) || session.customer_email || '').trim();
  const itemSummary = items.map((item) => item.quantity + ' × ' + item.name).join(', ') || 'No items';
  const summary = [
    'Paid order',
    'Customer: ' + name,
    'Items: ' + itemSummary,
    'Total: ' + totalFormatted,
    'Time: ' + when
  ].join('\n');
  return {
    event: 'order.paid',
    order_id: String(session && session.id || ''),
    stripe_session_id: String(session && session.id || ''),
    customer_name: name,
    customer_email: email,
    items,
    total_cents: total,
    currency,
    total_formatted: totalFormatted,
    order_time_iso: created.toISOString(),
    order_time_toronto: when,
    text: summary,
    card: {
      title: 'Paid order',
      summary,
      fields: [
        { name: 'Customer', value: name },
        { name: 'Items', value: itemSummary },
        { name: 'Total', value: totalFormatted },
        { name: 'Time', value: when }
      ]
    }
  };
}

function signature(raw, secret) {
  return crypto.createHmac('sha256', secret).update(raw).digest('hex');
}

function nodeRequest(urlString, raw, headers, timeoutMs) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const lib = url.protocol === 'https:' ? https : http;
    const req = lib.request({
      method: 'POST',
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || undefined,
      path: url.pathname + url.search,
      headers: Object.assign({}, headers, { 'Content-Length': Buffer.byteLength(raw) }),
      timeout: timeoutMs
    }, (res) => {
      res.resume();
      res.on('end', () => resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode }));
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'timeout' })));
    req.on('error', reject);
    req.end(raw);
  });
}

async function postJson(url, raw, headers, timeoutMs, options) {
  const settings = options || {};
  const fetchImpl = settings.fetchImpl === null ? null : (settings.fetchImpl || (typeof fetch === 'function' ? fetch : null));
  if (!fetchImpl) return (settings.nodeRequest || nodeRequest)(url, raw, headers, timeoutMs);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => { if (controller) controller.abort(); }, timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: raw,
      signal: controller ? controller.signal : undefined
    });
    return { ok: !!(response && response.ok), status: response && response.status };
  } finally {
    clearTimeout(timer);
  }
}

function safeLog(error) {
  const code = error && (error.code || error.name) || 'error';
  console.error('[order-chat] post failed', String(code).replace(/[\r\n]+/g, ' ').slice(0, 40));
}

async function postOrderChat(session, options) {
  const settings = options || {};
  const target = settings.url != null ? parseTarget(settings.url) : webhookTarget();
  if (!target.url) return { skipped: true, reason: target.reason || 'unconfigured' };
  const sessionId = String(session && session.id || '');
  if (sessionId && postedSessions.has(sessionId)) return { skipped: true, reason: 'duplicate' };
  const payload = buildOrderChat(session);
  const raw = JSON.stringify(payload);
  const secret = settings.secret != null ? String(settings.secret) : readEnv('ORDER_CHAT_WEBHOOK_SECRET');
  const headers = { 'Content-Type': 'application/json' };
  if (secret) {
    const hex = signature(raw, secret);
    headers['X-Soteria-Signature'] = 'sha256=' + hex;
    headers['X-Webhook-Signature'] = 'sha256=' + hex;
    headers['X-Hub-Signature-256'] = 'sha256=' + hex;
  }
  try {
    const response = await postJson(target.url, raw, headers, settings.timeoutMs || DEFAULT_TIMEOUT_MS, settings);
    if (!response || !response.ok) return { skipped: false, ok: false, reason: 'http_' + (response && response.status || '0') };
    if (sessionId) postedSessions.add(sessionId);
    return { skipped: false, ok: true };
  } catch (error) {
    safeLog(error);
    const timedOut = error && (error.name === 'AbortError' || error.code === 'timeout' || error.code === 'ABORT_ERR');
    return { skipped: false, ok: false, reason: timedOut ? 'timeout' : 'request_failed' };
  }
}

async function notifyOrderChat(stripe, event, options) {
  try {
    const sessionId = event && event.data && event.data.object && event.data.object.id;
    if (!sessionId) return { skipped: true, reason: 'session' };
    if (!stripe || !stripe.checkout || !stripe.checkout.sessions || !stripe.checkout.sessions.retrieve) return { skipped: true, reason: 'session' };
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items.data.price.product'] });
    return await postOrderChat(session, options);
  } catch (error) {
    safeLog(error);
    return { skipped: true, reason: 'error' };
  }
}

function clearPostedOrders() {
  postedSessions.clear();
}

module.exports = { postOrderChat, notifyOrderChat, buildOrderChat, formatToronto, formatTotal, webhookTarget, clearPostedOrders, nodeRequest };
