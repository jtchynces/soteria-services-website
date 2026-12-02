const assert = require('node:assert/strict');
const { sendMail, notificationRecipient, inquiryRecipient } = require('../lib/mail');
const { notifyQuoteInquiry } = require('../lib/quote-notification');
const { notifyPaidOrder } = require('../lib/order-notification');

const keys = ['RESEND_API_KEY', 'ORDER_NOTIFICATION_FROM', 'ORDER_NOTIFICATION_EMAIL', 'INQUIRY_NOTIFICATION_EMAIL', 'MAIL_PROVIDER'];
const saved = {};
for (const key of keys) saved[key] = process.env[key];
function restore() {
  for (const key of keys) {
    if (saved[key] == null) delete process.env[key];
    else process.env[key] = saved[key];
  }
}
function clear() { for (const key of keys) delete process.env[key]; }

(async () => {
  clear();
  const missingKey = await sendMail({ to: 'josh@soteriaservices.net', subject: 's', text: 't' }, { fetchImpl: async () => { throw new Error('should not send'); } });
  assert.equal(missingKey.skipped, true);
  assert.equal(missingKey.reason, 'missing_api_key');
  assert.equal(missingKey.emailDiag.fetch, typeof fetch === 'function');
  assert.equal(missingKey.emailDiag.node, process.version);
  assert.equal(missingKey.emailDiag.provider, 'resend');

  process.env.RESEND_API_KEY = 're_testkeyvalue';
  const missingFrom = await sendMail({ to: 'josh@soteriaservices.net', subject: 's', text: 't' });
  assert.equal(missingFrom.reason, 'missing_from');

  process.env.ORDER_NOTIFICATION_FROM = 'not an email';
  const badFrom = await sendMail({ to: 'josh@soteriaservices.net', subject: 's', text: 't' });
  assert.equal(badFrom.reason, 'from_invalid_format');

  process.env.ORDER_NOTIFICATION_FROM = 'Soteria <orders@soteriaservices.net>';
  process.env.MAIL_PROVIDER = 'smtp';
  const unsupported = await sendMail({ to: 'josh@soteriaservices.net', subject: 's', text: 't' });
  assert.equal(unsupported.reason, 'provider_unsupported');
  delete process.env.MAIL_PROVIDER;

  const noTo = await sendMail({ to: '', subject: 's', text: 't' });
  assert.equal(noTo.reason, 'missing_recipient');

  process.env.RESEND_API_KEY = ' RESEND_API_KEY="re_testkeyvalue" \n';
  process.env.ORDER_NOTIFICATION_FROM = "ORDER_NOTIFICATION_FROM='Soteria <orders@soteriaservices.net>'\n";
  process.env.ORDER_NOTIFICATION_EMAIL = ' "josh@soteriaservices.net" ';
  process.env.INQUIRY_NOTIFICATION_EMAIL = 'INQUIRY_NOTIFICATION_EMAIL=quotes@soteriaservices.net\n';
  assert.equal(notificationRecipient(), 'josh@soteriaservices.net');
  assert.equal(inquiryRecipient(), 'quotes@soteriaservices.net');
  let sent;
  const clean = await sendMail({ to: 'josh@soteriaservices.net', subject: 'Quote', text: 'Hello' }, {
    fetchImpl: async (url, init) => { sent = { url, init }; return { ok: true, status: 200, text: async () => '' }; }
  });
  assert.equal(clean.ok, true);
  assert.equal(sent.init.headers.Authorization, 'Bearer re_testkeyvalue');
  assert.match(sent.init.body, /Soteria <orders@soteriaservices.net>/);
  assert.ok(clean.emailDiag.normalized.includes('key:whitespace'));
  assert.ok(clean.emailDiag.normalized.includes('key:quoted'));
  assert.ok(clean.emailDiag.normalized.includes('from:has_name_prefix'));
  assert.equal(JSON.stringify(clean.emailDiag).includes('re_testkeyvalue'), false);

  const http = await sendMail({ to: 'josh@soteriaservices.net', subject: 'Quote', text: 'Hello' }, {
    fetchImpl: async () => ({ ok: false, status: 422, text: async () => JSON.stringify({ name: 'validation_error', message: 'Invalid `from` field re_testkeyvalue' }) })
  });
  assert.equal(http.ok, false);
  assert.match(http.reason, /^resend_http_422: validation_error: /);
  assert.equal(http.reason.includes('re_testkeyvalue'), false);
  assert.equal(http.reason.includes('re_'), false);
  assert.ok(http.reason.length <= 200);

  const logs = [];
  const original = console.error;
  console.error = (...args) => logs.push(args.join(' '));
  let thrown;
  try {
    thrown = await sendMail({ to: 'josh@soteriaservices.net', subject: 'Quote', text: 'Hello' }, {
      fetchImpl: async () => { const error = new TypeError('Invalid header value re_testkeyvalue'); error.code = 'ERR_INVALID_CHAR'; throw error; }
    });
  } finally { console.error = original; }
  assert.equal(thrown.ok, false);
  assert.match(thrown.reason, /^ERR_INVALID_CHAR: TypeError: /);
  assert.equal(thrown.reason.includes('re_testkeyvalue'), false);
  assert.equal(logs.some((line) => line.includes('re_testkeyvalue')), false);

  let nodeCalled = false;
  await sendMail({ to: 'josh@soteriaservices.net', subject: 'Quote', text: 'Hello' }, {
    fetchImpl: null,
    nodeRequest: async () => { nodeCalled = true; return { ok: true, status: 200, text: '' }; }
  });
  assert.equal(nodeCalled, true);

  clear();
  const paid = await notifyPaidOrder({
    checkout: { sessions: { retrieve: async () => ({ id: 'cs_test_mail', amount_total: 100, currency: 'cad', line_items: { data: [] }, customer_details: { name: 'Ava' } }) } }
  }, { data: { object: { id: 'cs_test_mail' } } });
  assert.equal(paid.reason, 'missing_api_key');
  assert.ok(paid.emailDiag);

  const quote = await notifyQuoteInquiry({ name: 'Bea', email: 'bea@valid.ca', serviceInterest: 'Other' }, { now: 900000, skipMemory: true });
  assert.equal(quote.emailNotification, 'skipped');
  assert.equal(quote.reason, 'missing_api_key');
  assert.equal(JSON.stringify(quote.emailDiag).includes('bea@valid.ca'), false);

  restore();
  console.log('Mail diagnostic checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
