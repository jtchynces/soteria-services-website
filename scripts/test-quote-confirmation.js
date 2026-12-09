const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');

const PHONE = '519-555-0148';
const FORBIDDEN = /sostor\.com|SOS Emergency Response Technologies|SOS Technologies|Soteria Pulse|519-555-0148|tel:/i;
const SAMPLE = {
  name: 'Ava Stone',
  organization: 'St. Clair College',
  email: 'ava@valid.ca',
  phone: PHONE,
  serviceInterest: 'First Aid Training',
  deliveryLocation: 'Wallaceburg, ON',
  participants: '18',
  dates: 'June 12 and 13, 2026',
  message: 'We need Standard First Aid and CPR for 18 staff at our Wallaceburg shop. Mornings work best.'
};

const envKeys = ['RESEND_API_KEY', 'ORDER_NOTIFICATION_FROM', 'ORDER_NOTIFICATION_EMAIL', 'QUOTE_CONFIRMATION_FROM', 'MAIL_PROVIDER', 'INQUIRY_NOTIFICATION_EMAIL'];
const savedEnv = {};
for (const key of envKeys) savedEnv[key] = process.env[key];

function restoreEnv() {
  for (const key of envKeys) {
    if (savedEnv[key] == null) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
}

const contentPath = require.resolve('../lib/content');
const pulsePath = require.resolve('../lib/pulse');
const notifyPath = require.resolve('../lib/quote-notification');
const pulse = require('../lib/pulse');
const saved = [];
const ownerEmails = [];
const syncs = [];
let mode = 'save';

require.cache[contentPath] = {
  id: contentPath,
  filename: contentPath,
  loaded: true,
  exports: {
    saveQuoteRequest: async (record) => {
      if (mode === 'throw') throw new Error('database unavailable');
      if (mode === 'duplicate') return { duplicate: true };
      saved.push(record);
      return { duplicate: false };
    },
    productsHandler() {},
    getProductById() {},
    saveOrderRecord() {}
  }
};
require.cache[notifyPath] = {
  id: notifyPath,
  filename: notifyPath,
  loaded: true,
  exports: {
    notifyQuoteInquiry: async (input) => {
      ownerEmails.push(input);
      if (input && input.duplicate) return { emailNotification: 'skipped', reason: 'duplicate' };
      return { emailNotification: 'sent' };
    }
  }
};
require.cache[pulsePath] = {
  id: pulsePath,
  filename: pulsePath,
  loaded: true,
  exports: {
    normalizeLeadOrder: pulse.normalizeLeadOrder,
    syncToPulse: async (row) => { syncs.push(row); }
  }
};

const { quoteRequest } = require('../lib/commerce');
const { resetQuoteGuard, RATE_LIMIT } = require('../lib/quote-guard');
const {
  formatQuoteConfirmation,
  notifyQuoteConfirmation,
  clearQuoteConfirmations,
  DEFAULT_FROM,
  REPLY_TO,
  SUBJECT,
  CONFIRMATION_WINDOW_MS
} = require('../lib/quote-confirmation');
const { LOGO_URL, TAGLINE } = require('../lib/email-layout');

delete process.env.QUOTE_CONFIRMATION_FROM;
delete process.env.MAIL_PROVIDER;
process.env.RESEND_API_KEY = 're_test_quote_confirmation';
process.env.ORDER_NOTIFICATION_FROM = 'Soteria Services <orders@soteriaservices.net>';

const customerSends = [];
const originalFetch = global.fetch;
global.fetch = async (url, init) => {
  assert.equal(String(url), 'https://api.resend.com/emails');
  customerSends.push(JSON.parse(init.body));
  return { ok: true, status: 200, text: async () => '' };
};

function age() {
  return { formRenderedAt: Date.now() - 10000 };
}

async function post(body, headers = {}) {
  const req = Readable.from([JSON.stringify(body)]);
  req.method = 'POST';
  req.headers = headers;
  let status;
  let payload;
  await quoteRequest(req, { writeHead(code) { status = code; }, end(data) { payload = JSON.parse(data); } });
  return { status, payload };
}

(async () => {
  clearQuoteConfirmations();
  resetQuoteGuard();

  const commerce = fs.readFileSync(path.join(__dirname, '../lib/commerce.js'), 'utf8');
  const saveAt = commerce.indexOf('await saveQuoteRequest');
  const ownerAt = commerce.indexOf('await notifyQuoteInquiry');
  const confirmAt = commerce.indexOf('await notifyQuoteConfirmation(body)');
  const responseAt = commerce.indexOf('emailNotification: notice.emailNotification');
  assert.ok(saveAt > -1 && saveAt < ownerAt && ownerAt < confirmAt && confirmAt < responseAt);
  assert.match(commerce, /if \(saved && !saved\.duplicate\) \{\s*try \{\s*await notifyQuoteConfirmation\(body\);/s);
  assert.doesNotMatch(commerce, /customerConfirmation/);

  const message = formatQuoteConfirmation(SAMPLE);
  assert.equal(message.to, 'ava@valid.ca');
  assert.equal(message.from, DEFAULT_FROM);
  assert.equal(message.from, 'Soteria Services <quotes@soteriaservices.net>');
  assert.equal(message.replyTo, REPLY_TO);
  assert.equal(message.replyTo, 'josh@soteriaservices.net');
  assert.equal(message.subject, SUBJECT);
  assert.equal(message.subject, 'We received your quote request - Soteria Services');
  assert.match(message.text, /Hello Ava Stone,/);
  assert.match(message.text, /Thank you for your quote request\. Soteria Services will follow up soon\./);
  assert.match(message.text, /Service interest: First Aid Training/);
  assert.match(message.text, /Organization: St\. Clair College/);
  assert.match(message.text, /Location: Wallaceburg, ON/);
  assert.match(message.text, /Number of people: 18/);
  assert.match(message.text, /Dates: June 12 and 13, 2026/);
  assert.match(message.text, /We need Standard First Aid and CPR for 18 staff/);
  assert.match(message.text, /Questions\? Email josh@soteriaservices\.net\./);
  assert.match(message.text, new RegExp(TAGLINE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(message.html, /Hello Ava Stone,/);
  assert.match(message.html, /We received your quote request/);
  assert.match(message.html, /will follow up soon/);
  assert.match(message.html, /First Aid Training/);
  assert.match(message.html, /St\. Clair College/);
  assert.match(message.html, /Wallaceburg, ON/);
  assert.match(message.html, /Number of people/);
  assert.match(message.html, />18</);
  assert.match(message.html, /June 12 and 13, 2026/);
  assert.match(message.html, /Mornings work best\./);
  assert.match(message.html, /href="mailto:josh@soteriaservices\.net"/);
  assert.match(message.html, /#093b76/);
  assert.match(message.html, /#0c4f97/);
  assert.match(message.html, /#102033/);
  assert.match(message.html, /#607287/);
  assert.match(message.html, /#f5faff/);
  assert.match(message.html, new RegExp('src="' + LOGO_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
  assert.match(message.html, /width="220"/);
  assert.match(message.html, /alt="Soteria Services"/);
  assert.match(message.html, /Prepared Today\. Protected Tomorrow\./);
  assert.equal((message.html.match(/<img\b/g) || []).length, 1);
  assert.doesNotMatch(message.text + message.html + message.subject, FORBIDDEN);
  assert.doesNotMatch(message.text + message.html, /24 hours|within \d|business day/i);
  assert.doesNotMatch(message.text, /Number of people: \n/);

  const escaped = formatQuoteConfirmation({
    name: 'Ava <script>alert(1)</script>',
    email: 'ava@valid.ca',
    organization: 'Tom & "Jerry"',
    serviceInterest: 'Training',
    deliveryLocation: "O'Brien Hall",
    message: "It's <b>urgent</b> & needs care"
  });
  assert.match(escaped.html, /Ava &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(escaped.html, /<script>|alert\(1\)<\/script>|<b>/);
  assert.match(escaped.html, /Tom &amp; &quot;Jerry&quot;/);
  assert.match(escaped.html, /O&#39;Brien Hall/);
  assert.match(escaped.html, /It&#39;s &lt;b&gt;urgent&lt;\/b&gt; &amp; needs care/);
  assert.match(escaped.text, /Hello Ava <script>alert\(1\)<\/script>,/);
  assert.match(escaped.text, /It's <b>urgent<\/b> & needs care/);
  assert.equal((escaped.html.match(/<img\b/g) || []).length, 1);

  const dirty = formatQuoteConfirmation({
    name: 'Ava Stone',
    email: 'ava@valid.ca',
    phone: PHONE,
    organization: 'Acme',
    serviceInterest: 'First Aid Training',
    message: 'Please quote kits from SOS Emergency Response Technologies https://www.sostor.com/kits and mention Soteria Pulse.'
  });
  assert.match(dirty.text, /Please quote kits/);
  assert.doesNotMatch(dirty.text + dirty.html + dirty.subject, FORBIDDEN);

  const sparse = formatQuoteConfirmation({
    name: 'Ava Stone',
    email: 'ava@valid.ca',
    organization: 'Acme',
    serviceInterest: 'AED Sales',
    deliveryLocation: 'Wallaceburg, ON',
    message: 'Need a quote.'
  });
  assert.match(sparse.text, /Organization: Acme/);
  assert.match(sparse.text, /Service interest: AED Sales/);
  assert.doesNotMatch(sparse.text, /Number of people|Dates:/);

  const aliases = formatQuoteConfirmation({
    name: 'Ava\nStone',
    email: 'ava@valid.ca',
    service: 'Event Medical',
    location: 'Chatham, ON',
    participants: '24',
    dates: 'March 4'
  });
  assert.match(aliases.text, /Hello Ava Stone,/);
  assert.match(aliases.text, /Service interest: Event Medical/);
  assert.match(aliases.text, /Location: Chatham, ON/);
  assert.match(aliases.text, /Number of people: 24/);
  assert.match(aliases.text, /Dates: March 4/);
  assert.equal(aliases.subject, SUBJECT);
  assert.doesNotMatch(aliases.subject + aliases.text, /\nBcc/);

  assert.equal(formatQuoteConfirmation({ name: 'Ava', email: 'not-an-email', message: 'Hi' }).to, '');
  assert.equal(formatQuoteConfirmation({ name: 'Ava', email: 'ava@valid.ca\nBcc: evil@example.com', message: 'Hi' }).to, '');

  process.env.QUOTE_CONFIRMATION_FROM = 'Desk <quotes-desk@soteriaservices.net>';
  assert.equal(formatQuoteConfirmation(SAMPLE).from, 'Desk <quotes-desk@soteriaservices.net>');
  delete process.env.QUOTE_CONFIRMATION_FROM;
  assert.equal(formatQuoteConfirmation(SAMPLE).from, DEFAULT_FROM);

  const samplePath = path.join(__dirname, '../samples/quote-confirmation.html');
  if (process.env.WRITE_QUOTE_CONFIRMATION_SAMPLE === '1') {
    fs.mkdirSync(path.dirname(samplePath), { recursive: true });
    fs.writeFileSync(samplePath, message.html);
  }
  assert.equal(fs.readFileSync(samplePath, 'utf8'), message.html);

  clearQuoteConfirmations();
  const sent = [];
  const deliver = async (payload) => { sent.push(payload); return { ok: true, skipped: false }; };
  const now = 1_700_000_000_000;
  const first = await notifyQuoteConfirmation(SAMPLE, { sendMail: deliver, now });
  assert.equal(first.ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'ava@valid.ca');
  assert.equal(sent[0].from, DEFAULT_FROM);
  assert.equal(sent[0].replyTo, REPLY_TO);
  assert.equal(sent[0].subject, SUBJECT);
  assert.equal(sent[0].html, message.html);
  assert.equal(sent[0].text, message.text);
  const second = await notifyQuoteConfirmation({ ...SAMPLE, email: 'Ava@Valid.ca' }, { sendMail: deliver, now: now + CONFIRMATION_WINDOW_MS - 1 });
  assert.equal(second.skipped, true);
  assert.equal(second.reason, 'throttle');
  assert.equal(sent.length, 1);
  const other = await notifyQuoteConfirmation({ ...SAMPLE, email: 'other@valid.ca' }, { sendMail: deliver, now: now + 1000 });
  assert.equal(other.ok, true);
  assert.equal(sent.length, 2);
  assert.equal(sent[1].to, 'other@valid.ca');
  const later = await notifyQuoteConfirmation(SAMPLE, { sendMail: deliver, now: now + CONFIRMATION_WINDOW_MS });
  assert.equal(later.ok, true);
  assert.equal(sent.length, 3);

  const invalid = await notifyQuoteConfirmation({ name: 'Ava', email: 'not-an-email', message: 'Hi' }, {
    sendMail: async () => { throw new Error('should not send'); }
  });
  assert.equal(invalid.skipped, true);
  assert.equal(invalid.reason, 'email');
  assert.equal(sent.length, 3);

  clearQuoteConfirmations();
  let failedCalls = 0;
  const failedSend = await notifyQuoteConfirmation(SAMPLE, {
    now: now + 10_000,
    sendMail: async () => { failedCalls += 1; return { ok: false, reason: 'mailbox down for ava@valid.ca' }; }
  });
  assert.equal(failedSend.ok, false);
  const retried = await notifyQuoteConfirmation(SAMPLE, {
    now: now + 10_001,
    sendMail: async () => { failedCalls += 1; return { ok: true, skipped: false }; }
  });
  assert.equal(retried.ok, true);
  assert.equal(failedCalls, 2);
  let thrownCalls = 0;
  clearQuoteConfirmations();
  const thrown = await notifyQuoteConfirmation({ ...SAMPLE, email: 'throw@valid.ca' }, {
    now,
    sendMail: async () => { thrownCalls += 1; throw new Error('customer mailbox down ava@valid.ca'); }
  });
  assert.equal(thrown.skipped, true);
  assert.match(thrown.reason, /customer mailbox down/);
  assert.doesNotMatch(thrown.reason, /ava@valid\.ca/);
  const thrownAgain = await notifyQuoteConfirmation({ ...SAMPLE, email: 'throw@valid.ca' }, {
    now: now + 1,
    sendMail: async () => { thrownCalls += 1; return { ok: true, skipped: false }; }
  });
  assert.equal(thrownAgain.ok, true);
  assert.equal(thrownCalls, 2);

  resetQuoteGuard();
  clearQuoteConfirmations();
  customerSends.length = 0;
  mode = 'save';
  const before = { saved: saved.length, owners: ownerEmails.length, syncs: syncs.length, sends: customerSends.length };
  const honeypot = await post({ ...SAMPLE, ...age(), company_website: 'https://spam.test' }, { 'x-forwarded-for': '203.0.113.41' });
  assert.equal(honeypot.status, 200);
  assert.deepEqual(honeypot.payload, { ok: true });
  const fast = await post({ ...SAMPLE, formRenderedAt: Date.now() }, { 'x-forwarded-for': '203.0.113.42' });
  assert.equal(fast.status, 200);
  assert.deepEqual(fast.payload, { ok: true });
  const gibberish = await post({ ...SAMPLE, ...age(), name: 'XnOTwOGCWcfEnHHh' }, { 'x-forwarded-for': '203.0.113.43' });
  assert.equal(gibberish.status, 200);
  assert.deepEqual(gibberish.payload, { ok: true });
  const badEmail = await post({ ...SAMPLE, ...age(), email: 'not-an-email' }, { 'x-forwarded-for': '203.0.113.44' });
  assert.equal(badEmail.status, 400);
  mode = 'throw';
  const unsaved = await post({ ...SAMPLE, ...age(), email: 'unsaved@valid.ca' }, { 'x-forwarded-for': '203.0.113.45' });
  assert.equal(unsaved.status, 503);
  mode = 'save';
  assert.equal(saved.length, before.saved);
  assert.equal(ownerEmails.length, before.owners);
  assert.equal(syncs.length, before.syncs);
  assert.equal(customerSends.length, before.sends);

  resetQuoteGuard();
  const accepted = await post({ ...SAMPLE, ...age() }, { 'x-forwarded-for': '203.0.113.50' });
  assert.equal(accepted.status, 200);
  assert.equal(accepted.payload.ok, true);
  assert.equal(accepted.payload.duplicate, false);
  assert.equal(accepted.payload.emailNotification, 'sent');
  assert.equal(accepted.payload.emailReason, '');
  assert.equal(accepted.payload.quote.customer, 'Ava Stone');
  assert.equal(accepted.payload.customerConfirmation, undefined);
  assert.deepEqual(Object.keys(accepted.payload).sort(), ['duplicate', 'emailNotification', 'emailReason', 'ok', 'quote']);
  assert.equal(saved.length, before.saved + 1);
  assert.equal(ownerEmails.length, before.owners + 1);
  assert.equal(syncs.length, before.syncs + 1);
  assert.equal(customerSends.length, 1);
  assert.equal(customerSends[0].to[0], 'ava@valid.ca');
  assert.equal(customerSends[0].from, DEFAULT_FROM);
  assert.equal(customerSends[0].reply_to, REPLY_TO);
  assert.equal(customerSends[0].subject, SUBJECT);
  assert.equal(customerSends[0].html, message.html);
  assert.equal(customerSends[0].text, message.text);
  assert.doesNotMatch(JSON.stringify(customerSends[0]), FORBIDDEN);

  const repeat = await post({ ...SAMPLE, ...age(), email: 'Ava@Valid.ca' }, { 'x-forwarded-for': '203.0.113.51' });
  assert.equal(repeat.status, 200);
  assert.equal(repeat.payload.ok, true);
  assert.equal(repeat.payload.duplicate, false);
  assert.equal(saved.length, before.saved + 2);
  assert.equal(ownerEmails.length, before.owners + 2);
  assert.equal(syncs.length, before.syncs + 2);
  assert.equal(customerSends.length, 1);

  mode = 'duplicate';
  const duplicate = await post({ ...SAMPLE, ...age(), email: 'fresh@valid.ca' }, { 'x-forwarded-for': '203.0.113.52' });
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.payload.duplicate, true);
  assert.equal(duplicate.payload.emailNotification, 'skipped');
  assert.equal(duplicate.payload.quote, undefined);
  assert.equal(customerSends.length, 1);
  assert.equal(syncs.length, before.syncs + 2);
  mode = 'save';

  resetQuoteGuard();
  const rateHeaders = { 'x-forwarded-for': '203.0.113.60' };
  const sendsBeforeLimit = customerSends.length;
  for (let i = 0; i < RATE_LIMIT; i++) {
    const result = await post({ ...SAMPLE, ...age(), email: 'person' + i + '@example.com', name: 'Alex Martin' }, rateHeaders);
    assert.equal(result.status, 200, 'rate slot ' + i);
  }
  assert.equal(customerSends.length, sendsBeforeLimit + RATE_LIMIT);
  const limited = await post({ ...SAMPLE, ...age(), email: 'blocked-person@example.com', name: 'Alex Martin' }, rateHeaders);
  assert.equal(limited.status, 429);
  assert.equal(customerSends.filter((item) => item.to[0] === 'blocked-person@example.com').length, 0);
  assert.equal(customerSends.length, sendsBeforeLimit + RATE_LIMIT);

  resetQuoteGuard();
  clearQuoteConfirmations();
  const logs = [];
  const originalError = console.error;
  console.error = (...args) => { logs.push(args.map((item) => String(item)).join(' ')); };
  global.fetch = async () => ({
    ok: false,
    status: 500,
    text: async () => JSON.stringify({ name: 'error', message: 'rejected ava.stone@valid.ca Ava Stone ' + PHONE + ' Wallaceburg shop' })
  });
  let failedStatus;
  try {
    const failed = await post({
      ...SAMPLE,
      ...age(),
      email: 'ava.stone@valid.ca',
      name: 'Ava Stone',
      message: 'Wallaceburg shop'
    }, { 'x-forwarded-for': '203.0.113.70' });
    failedStatus = failed;
  } finally {
    console.error = originalError;
    global.fetch = originalFetch;
  }
  assert.equal(failedStatus.status, 200);
  assert.equal(failedStatus.payload.ok, true);
  assert.equal(failedStatus.payload.duplicate, false);
  assert.equal(failedStatus.payload.emailNotification, 'sent');
  assert.equal(failedStatus.payload.quote.customer, 'Ava Stone');
  assert.deepEqual(Object.keys(failedStatus.payload).sort(), ['duplicate', 'emailNotification', 'emailReason', 'ok', 'quote']);
  assert.equal(ownerEmails.filter((item) => item.email === 'ava.stone@valid.ca').length, 1);
  assert.equal(syncs.filter((item) => item.email === 'ava.stone@valid.ca').length, 1);
  const logged = logs.join('\n');
  assert.match(logged, /\[quote-confirmation\]/);
  assert.match(logged, /\[mail\]/);
  for (const secret of ['ava.stone@valid.ca', 'Ava Stone', PHONE, 'Wallaceburg shop']) {
    assert.equal(logged.includes(secret), false, secret);
  }

  restoreEnv();
  clearQuoteConfirmations();
  resetQuoteGuard();
  console.log('Quote confirmation checks passed.');
})().catch((error) => {
  restoreEnv();
  clearQuoteConfirmations();
  resetQuoteGuard();
  console.error(error);
  process.exitCode = 1;
});
