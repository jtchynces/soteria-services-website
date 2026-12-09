/**
 * Provider-agnostic mail sender.
 * The default adapter is Resend. Values are normalized before use.
 * Nothing is sent when the selected provider is not configured.
 */

const http = require('node:http');
const https = require('node:https');
const { normalizeEnvValue } = require('./env-flag');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readMailEnv(name) {
  return normalizeEnvValue(name, process.env[name]);
}

function mailSettings() {
  const key = readMailEnv('RESEND_API_KEY');
  const from = readMailEnv('ORDER_NOTIFICATION_FROM');
  const orderTo = readMailEnv('ORDER_NOTIFICATION_EMAIL');
  const inquiryTo = readMailEnv('INQUIRY_NOTIFICATION_EMAIL');
  const provider = readMailEnv('MAIL_PROVIDER');
  const normalized = [];
  for (const [label, env] of [['key', key], ['from', from], ['order_to', orderTo], ['inquiry_to', inquiryTo], ['provider', provider]]) {
    for (const note of env.notes) normalized.push(label + ':' + note);
  }
  return {
    key: key.value,
    from: from.value,
    orderTo: orderTo.value,
    inquiryTo: inquiryTo.value,
    provider: (provider.value || 'resend').toLowerCase(),
    normalized
  };
}

function emailDiag(settings) {
  const current = settings || mailSettings();
  return {
    node: process.version,
    fetch: typeof fetch === 'function',
    provider: current.provider || 'resend',
    normalized: current.normalized.slice()
  };
}

function fromProblem(value) {
  if (!value) return 'missing_from';
  if (EMAIL.test(value)) return '';
  const named = String(value).match(/^(.*?)\s*<([^<>]+)>$/);
  if (named && named[1].trim() && EMAIL.test(named[2].trim())) return '';
  return 'from_invalid_format';
}

function scrub(text, secrets) {
  let out = String(text || '');
  for (const secret of secrets || []) {
    if (secret && secret.length > 6) out = out.split(secret).join('[redacted]');
  }
  out = out.replace(/\bre_[A-Za-z0-9_-]+\b/g, '[redacted]');
  out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted]');
  return out.replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
}

function throwReason(error, secrets) {
  const code = error && error.code && String(error.code) !== 'undefined' ? String(error.code) : 'fetch_threw';
  const klass = error && error.name ? error.name : 'Error';
  const message = error && error.message ? error.message : 'send failed';
  return scrub(code + ': ' + klass + ': ' + message, secrets);
}

function resendHttpReason(status, body, secrets) {
  let name = 'error';
  let message = String(body || '');
  try {
    const parsed = JSON.parse(body);
    name = String(parsed.name || parsed.error || 'error');
    message = String(parsed.message || '');
  } catch (error) {
    message = String(body || '');
  }
  return scrub('resend_http_' + status + ': ' + name + ': ' + message, secrets);
}

function notificationRecipient() {
  return mailSettings().orderTo || 'josh@soteriaservices.net';
}

function inquiryRecipient() {
  const settings = mailSettings();
  return settings.inquiryTo || settings.orderTo || 'josh@soteriaservices.net';
}

function nodePost(urlString, raw, headers, timeoutMs) {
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
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({
        ok: res.statusCode >= 200 && res.statusCode < 300,
        status: res.statusCode,
        text: Buffer.concat(chunks).toString('utf8')
      }));
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'timeout', name: 'Error' })));
    req.on('error', reject);
    req.end(raw);
  });
}

async function postJson(url, raw, headers, timeoutMs, options) {
  const settings = options || {};
  const fetchImpl = settings.fetchImpl === null ? null : (settings.fetchImpl || (typeof fetch === 'function' ? fetch : null));
  if (!fetchImpl) return (settings.nodeRequest || nodePost)(url, raw, headers, timeoutMs);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => { if (controller) controller.abort(); }, timeoutMs);
  try {
    const response = await fetchImpl(url, { method: 'POST', headers, body: raw, signal: controller ? controller.signal : undefined });
    const text = response && typeof response.text === 'function' ? await response.text() : '';
    return { ok: !!(response && response.ok), status: response && response.status, text };
  } finally {
    clearTimeout(timer);
  }
}

async function sendMail({ to, subject, text, html, replyTo, from }, options) {
  const settings = mailSettings();
  const diag = emailDiag(settings);
  const secrets = [settings.key, to].concat((options && options.secrets) || []);
  const fromValue = from || settings.from;
  if (!to) return { skipped: true, reason: 'missing_recipient', emailDiag: diag };
  if (settings.provider !== 'resend') return { skipped: true, reason: 'provider_unsupported', emailDiag: diag };
  if (!settings.key) return { skipped: true, reason: 'missing_api_key', emailDiag: diag };
  if (!fromValue) return { skipped: true, reason: 'missing_from', emailDiag: diag };
  const fromCode = fromProblem(fromValue);
  if (fromCode) return { skipped: true, reason: fromCode, emailDiag: diag };
  const raw = JSON.stringify({
    from: fromValue,
    to: [to],
    subject,
    text,
    html,
    ...(replyTo ? { reply_to: replyTo } : {})
  });
  try {
    const response = await postJson('https://api.resend.com/emails', raw, {
      Authorization: 'Bearer ' + settings.key,
      'Content-Type': 'application/json'
    }, 8000, options);
    if (!response || !response.ok) {
      const reason = resendHttpReason(response && response.status || 0, response && response.text, secrets);
      console.error('[mail]', reason);
      return { skipped: false, ok: false, reason, emailDiag: diag };
    }
    return { skipped: false, ok: true, provider: 'resend', emailDiag: diag };
  } catch (error) {
    const reason = throwReason(error, secrets);
    console.error('[mail]', reason);
    return { skipped: false, ok: false, reason, emailDiag: diag };
  }
}

module.exports = { sendMail, notificationRecipient, inquiryRecipient, emailDiag, mailSettings, fromProblem, scrub };
