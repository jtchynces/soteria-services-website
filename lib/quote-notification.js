const { inquiryRecipient } = require('./mail');

const WINDOW_MS = 15 * 60 * 1000;
const recent = new Map();

function cap(value, limit) {
  return String(value == null ? '' : value).trim().slice(0, limit);
}

function headerSafe(value, limit) {
  return cap(String(value == null ? '' : value).replace(/[\r\n]+/g, ' '), limit);
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (mark) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[mark]));
}

function validEmail(value) {
  const email = headerSafe(value, 254);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}

function fieldsOf(input) {
  const body = input || {};
  return {
    name: cap(body.name, 150),
    organization: cap(body.organization, 150),
    email: cap(body.email, 254),
    phone: cap(body.phone, 50),
    deliveryLocation: cap(body.deliveryLocation || body.location, 200),
    message: cap(body.message, 2000),
    service: cap(body.serviceInterest || body.service || body.tier, 150),
    tier: cap(body.tier, 40),
    aedModel: cap(body.aedModel || body.aedModels, 300),
    orderReference: cap(body.orderReference || body.reference, 80)
  };
}

function duplicateKey(fields) {
  return (fields.email || '').toLowerCase() + '\n' + (fields.service || '').toLowerCase();
}

function seenRecently(fields, now) {
  const at = recent.get(duplicateKey(fields));
  return !!(at && now - at < WINDOW_MS);
}

function markSent(fields, now) {
  recent.set(duplicateKey(fields), now);
}

function htmlRows(fields) {
  const rows = [
    ['Name', fields.name],
    ['Organization', fields.organization],
    ['Email', fields.email],
    ['Phone', fields.phone],
    ['Delivery location', fields.deliveryLocation],
    ['Service', fields.service],
    ['Tier', fields.tier],
    ['AED model', fields.aedModel],
    ['Order reference', fields.orderReference],
    ['Message', fields.message]
  ];
  return rows.filter((row) => row[1]).map((row) => '<p><strong>' + escapeHtml(row[0]) + ':</strong> ' + escapeHtml(row[1]) + '</p>').join('');
}

async function notifyQuoteInquiry(input, options) {
  const settings = options || {};
  if (input && input.duplicate) return { emailNotification: 'skipped', reason: 'duplicate' };
  const fields = fieldsOf(input);
  const now = Number(settings.now) || Date.now();
  if (!settings.skipMemory && seenRecently(fields, now)) return { emailNotification: 'skipped', reason: 'duplicate' };
  const send = settings.sendMail || require('./mail').sendMail;
  const to = headerSafe(settings.to || inquiryRecipient(), 254);
  const replyTo = validEmail(fields.email);
  const subject = headerSafe('Quote request' + (fields.service ? ': ' + fields.service : ''), 120);
  const text = [
    'Name: ' + fields.name,
    'Organization: ' + fields.organization,
    'Email: ' + fields.email,
    'Phone: ' + fields.phone,
    'Delivery location: ' + fields.deliveryLocation,
    'Service: ' + fields.service,
    'Tier: ' + fields.tier,
    'AED model: ' + fields.aedModel,
    'Order reference: ' + fields.orderReference,
    'Message: ' + fields.message
  ].filter((line) => !line.endsWith(': ')).join('\n');
  try {
    const result = await send({ to, subject, text, html: htmlRows(fields), replyTo: replyTo || undefined });
    if (result && result.skipped) {
      const legacy = result.reason === 'recipient' || result.reason === 'provider';
      return { emailNotification: 'skipped', reason: legacy ? 'not configured' : (result.reason || 'not configured'), emailDiag: result.emailDiag };
    }
    if (result && result.ok === false) {
      console.error('[quote-email]', result.reason || 'send failed');
      return { emailNotification: 'failed', reason: result.reason || 'fetch_threw: Error: send failed', emailDiag: result.emailDiag };
    }
    markSent(fields, now);
    return { emailNotification: 'sent', emailDiag: result && result.emailDiag };
  } catch (error) {
    const { scrub } = require('./mail');
    const reason = scrub('fetch_threw: ' + (error && error.name || 'Error') + ': ' + (error && error.message || 'send failed'), []);
    console.error('[quote-email]', reason);
    return { emailNotification: 'failed', reason };
  }
}

module.exports = { notifyQuoteInquiry, escapeHtml, headerSafe, fieldsOf, WINDOW_MS };
