// Customer confirmation for a saved quote request.
// One message per recipient address per hour, in memory on this server instance.
// Vercel does not share that memory across instances, so the limit is best-effort.

const { sendMail } = require('./mail');
const { normalizeEnvValue } = require('./env-flag');
const {
  COLORS,
  TAGLINE,
  REPLY_TO,
  escapeHtml,
  headerSafe,
  supplierPatterns,
  stripSupplierMarkup,
  renderBrandedEmail
} = require('./email-layout');

const DEFAULT_FROM = 'Soteria Services <quotes@soteriaservices.net>';
const SUBJECT = 'We received your quote request - Soteria Services';
const CONFIRMATION_WINDOW_MS = 60 * 60 * 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const recent = new Map();

function quoteFromAddress() {
  const read = normalizeEnvValue('QUOTE_CONFIRMATION_FROM', process.env.QUOTE_CONFIRMATION_FROM);
  return read.value || DEFAULT_FROM;
}

function cap(value, limit) {
  if (typeof value === 'number' && Number.isFinite(value)) value = String(value);
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, limit);
}

function stripPublic(value, keepLines) {
  let text = String(value == null ? '' : value).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (const pattern of supplierPatterns()) text = text.replace(pattern, '');
  text = text.replace(/soteria\s+pulse/gi, '');
  text = text.replace(/[ \t]{2,}/g, ' ');
  text = text.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n');
  text = text.replace(/\n{3,}/g, '\n\n');
  if (!keepLines) text = text.replace(/\n+/g, ' ').replace(/[ \t]{2,}/g, ' ');
  return text.trim();
}

function lineField(value, limit) {
  return headerSafe(stripPublic(cap(value, limit), false)).slice(0, limit);
}

function blockField(value, limit) {
  return stripPublic(cap(value, limit), true);
}

function firstField(body, keys, limit, block) {
  const source = body || {};
  for (const key of keys) {
    const value = block ? blockField(source[key], limit) : lineField(source[key], limit);
    if (value) return value;
  }
  return '';
}

function recipientEmail(value) {
  const email = headerSafe(cap(typeof value === 'string' ? value : '', 254)).slice(0, 254);
  return EMAIL.test(email) ? email : '';
}

function quoteModel(input) {
  const body = input || {};
  return {
    name: lineField(body.name, 150),
    email: recipientEmail(body.email),
    service: firstField(body, ['serviceInterest', 'service'], 150, false),
    organization: lineField(body.organization, 150),
    location: firstField(body, ['deliveryLocation', 'location'], 200, false),
    people: firstField(body, ['participants', 'people', 'numberOfPeople', 'headcount', 'attendees'], 80, false),
    dates: firstField(body, ['dates', 'preferredDates', 'eventDates', 'eventDate'], 200, false),
    message: blockField(body.message, 2000)
  };
}

function textLines(model) {
  const lines = [
    model.name ? 'Hello ' + model.name + ',' : 'Hello,',
    'Thank you for your quote request. Soteria Services will follow up soon.',
    ''
  ];
  const summary = [
    model.service ? 'Service interest: ' + model.service : null,
    model.organization ? 'Organization: ' + model.organization : null,
    model.location ? 'Location: ' + model.location : null,
    model.people ? 'Number of people: ' + model.people : null,
    model.dates ? 'Dates: ' + model.dates : null,
    model.message ? 'Message:\n' + model.message : null
  ].filter((line) => line != null);
  if (summary.length) lines.push('Your request:', ...summary, '');
  lines.push('Questions? Email ' + REPLY_TO + '.', '', 'Soteria Services', TAGLINE);
  return lines;
}

function summaryBlock(model) {
  const rows = [
    ['Service interest', model.service],
    ['Organization', model.organization],
    ['Location', model.location],
    ['Number of people', model.people],
    ['Dates', model.dates],
    ['Message', model.message]
  ].filter((row) => row[1]);
  if (!rows.length) return '';
  const inner = rows.map((row) => (
    '<div style="margin-top:14px;">'
    + '<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.blue + ';">' + escapeHtml(row[0]) + '</div>'
    + '<div style="margin-top:4px;font-size:15px;line-height:1.5;color:' + COLORS.ink + ';overflow-wrap:anywhere;">' + escapeHtml(row[1]).replace(/\n/g, '<br>') + '</div>'
    + '</div>'
  )).join('');
  return '<tr><td style="padding:8px 32px 12px 32px;font-family:Arial,Helvetica,sans-serif;">'
    + '<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.muted + ';">Your request</div>'
    + inner
    + '</td></tr>';
}

function stripForbidden(value) {
  return stripSupplierMarkup(value).replace(/soteria\s+pulse/gi, '');
}

function formatQuoteConfirmation(input) {
  const model = quoteModel(input);
  const subject = headerSafe(SUBJECT);
  const greeting = model.name ? 'Hello ' + escapeHtml(model.name) + ',' : 'Hello,';
  const preheader = escapeHtml('We received your quote request. Soteria Services will follow up soon. ' + TAGLINE);
  const html = renderBrandedEmail({
    subject,
    preheader,
    bannerTitle: 'We received your quote request',
    bannerText: 'Thank you. Soteria Services will follow up soon.',
    rows: [
      '<tr><td style="padding:20px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:' + COLORS.ink + ';">' + greeting + '</td></tr>',
      '<tr><td style="padding:8px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:' + COLORS.ink + ';">Thank you for your quote request. Soteria Services will follow up soon.</td></tr>',
      summaryBlock(model),
      '<tr><td style="padding:8px 32px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:' + COLORS.ink + ';">Questions about this request? Email <a href="mailto:' + REPLY_TO + '" style="color:' + COLORS.blue2 + ';text-decoration:underline;">' + REPLY_TO + '</a>.</td></tr>'
    ]
  });
  return {
    to: model.email,
    from: quoteFromAddress(),
    replyTo: REPLY_TO,
    subject: stripForbidden(subject),
    text: stripForbidden(textLines(model).join('\n')),
    html: stripForbidden(html)
  };
}

function safeReason(value) {
  return String(value || 'send failed')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted]')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 180);
}

function redactionSecrets(input) {
  const body = input || {};
  return ['name', 'organization', 'email', 'phone', 'deliveryLocation', 'location', 'message', 'participants', 'dates']
    .map((key) => (typeof body[key] === 'string' ? body[key].trim() : ''))
    .filter((value) => value.length > 6);
}

function throttled(email, now) {
  const at = recent.get(email.toLowerCase());
  return !!(at && now - at < CONFIRMATION_WINDOW_MS);
}

function remember(email, now) {
  recent.set(email.toLowerCase(), now);
  if (recent.size > 2000) {
    for (const [stored, at] of recent) {
      if (now - at >= CONFIRMATION_WINDOW_MS) recent.delete(stored);
    }
  }
}

function clearQuoteConfirmations() {
  recent.clear();
}

async function notifyQuoteConfirmation(input, options) {
  const settings = options || {};
  try {
    const message = formatQuoteConfirmation(input);
    if (!message.to) return { skipped: true, reason: 'email' };
    const now = Number(settings.now) || Date.now();
    if (!settings.skipMemory && throttled(message.to, now)) return { skipped: true, reason: 'throttle' };
    const deliver = settings.sendMail || ((payload) => sendMail(payload, { secrets: redactionSecrets(input) }));
    const result = await deliver({
      to: message.to,
      from: message.from,
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
      html: message.html
    });
    if (result && result.ok && !result.skipped) remember(message.to, now);
    if (!result || result.ok === false) {
      console.error('[quote-confirmation] Customer confirmation not sent.', safeReason(result && result.reason));
    }
    return result || { skipped: true, reason: 'send failed' };
  } catch (error) {
    const reason = safeReason(error && error.message);
    console.error('[quote-confirmation] Customer confirmation failed.', reason);
    return { skipped: true, reason };
  }
}

module.exports = {
  notifyQuoteConfirmation,
  formatQuoteConfirmation,
  clearQuoteConfirmations,
  quoteFromAddress,
  DEFAULT_FROM,
  REPLY_TO,
  SUBJECT,
  CONFIRMATION_WINDOW_MS
};
