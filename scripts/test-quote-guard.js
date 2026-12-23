const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Readable } = require('node:stream');

const savedTurnstile = {
  site: process.env.TURNSTILE_SITE_KEY,
  secret: process.env.TURNSTILE_SECRET_KEY
};
delete process.env.TURNSTILE_SITE_KEY;
delete process.env.TURNSTILE_SECRET_KEY;

const {
  MIN_FILL_MS,
  RATE_LIMIT,
  RATE_WINDOW_MS,
  timingBlocked,
  gibberishToken,
  gibberishField,
  clientIp,
  honeypotFilled,
  screenQuoteSubmission,
  resetQuoteGuard
} = require('../lib/quote-guard');

const passes = [
  'Josh Chynces',
  'Joshua Chynces',
  'Wallaceburg, ON',
  'Chatham-Kent',
  'St. Thomas, ON',
  'Sault Ste. Marie',
  'Niagara-on-the-Lake',
  'Montréal, QC',
  'Québec',
  'Jean-François Tremblay',
  'François Côté',
  "O'Brien",
  'McDonald',
  'McKnight',
  'Krzysztof Nowak',
  'St. Clair College',
  'Municipality of Chatham-Kent',
  'Lambton Kent District School Board',
  'Canadian Red Cross',
  'Tim Hortons',
  'Hydro One',
  'Enbridge Gas Inc.',
  'Walmart Canada',
  'Home Hardware',
  'YMCA',
  'RBC Royal Bank',
  'TD Canada Trust',
  'CN Rail',
  'LCBO',
  'Anne-Marie Leblanc',
  'Nguyen',
  'Chynces',
  'Siobhan O\'Neill',
  'Dr. Priya Shah',
  'Strathroy-Caradoc',
  'Blenheim',
  'Ridgetown',
  'Thunder Bay',
  'Yellowknife',
  'Iqaluit',
  'Trois-Rivières',
  'Stouffville',
  'Scarborough',
  'Mississauga',
  'Peterborough',
  'Saskatchewan',
  'Newfoundland and Labrador',
  'Charlottetown',
  'ChathamKentHealth',
  '123 Main Street, London, ON N6A 1A1',
  'P.O. Box 120, Dresden, ON',
  'N7L 3Y5',
  'We need Standard First Aid and WHMIS training for 18 staff at our Wallaceburg shop next month.',
  'Our strengths include CPR and AED response.',
  'Please remind us before the pads expire.',
  'Dowzu LLC',
  'Soteria Ready package inquiry\ntier: Bronze\naeds: 2\nlocation: Wallaceburg, ON\nneeds: Please remind us before the pads expire.\nAdditional equipment: Fire extinguishers, Naloxone kits'
];

const blocks = [
  'XnOTwOGCWcfEnHHh',
  'Zhnnryyu',
  'Zhnnryyu LLC',
  'rFDHHYiGDIuIFhhP',
  'ypiUOYogfQmqxYGDtFLV',
  'jSbFWUTGcAuRLiMia',
  'LjkCayUIoGpjcoTILBqFWY',
  'kQmXzTpLwNbVrYcHj'
];

for (const value of passes) assert.equal(gibberishField({ name: value, organization: value, message: value, deliveryLocation: value }), '', value);
for (const value of blocks) {
  assert.ok(gibberishField({ message: value }) || gibberishField({ name: value }) || gibberishField({ organization: value }), value);
  if (!/\s/.test(value)) assert.equal(gibberishToken(value), true, value);
}

assert.equal(gibberishField({ name: 'Josh Chynces', organization: 'St. Clair College', deliveryLocation: 'Wallaceburg, ON', message: 'Standard First Aid for 12 staff.' }), '');
assert.equal(gibberishField({ organization: 'Zhnnryyu LLC' }), 'organization');
assert.equal(gibberishField({ organization: 'Dowzu LLC' }), '');
assert.equal(gibberishField({ name: 'jSbFWUTGcAuRLiMia', organization: 'Dowzu LLC' }), 'name');
assert.equal(gibberishField({ needs: 'ypiUOYogfQmqxYGDtFLV' }), 'message');
assert.equal(gibberishField({ location: 'LjkCayUIoGpjcoTILBqFWY' }), 'location');

const now = 1_700_000_000_000;
assert.equal(timingBlocked(now - MIN_FILL_MS, now), false);
assert.equal(timingBlocked(now - (MIN_FILL_MS - 1), now), true);
assert.equal(timingBlocked('', now), true);
assert.equal(timingBlocked(now + 30_000, now), false);
assert.equal(timingBlocked(now + 120_000, now), true);
assert.equal(timingBlocked(now - (8 * 24 * 60 * 60 * 1000), now), true);
assert.equal(honeypotFilled({ company_website: ' https://spam.test ' }), true);
assert.equal(honeypotFilled({ company_website: '   ' }), false);
assert.equal(clientIp({ headers: { 'x-vercel-forwarded-for': '203.0.113.8', 'x-forwarded-for': '198.51.100.9' } }), '203.0.113.8');
assert.equal(clientIp({ headers: { 'x-forwarded-for': '198.51.100.9, 10.0.0.1' } }), '198.51.100.9');

resetQuoteGuard();
const limitReq = { headers: { 'x-forwarded-for': '203.0.113.10' } };
const limitBody = (at) => ({ name: 'Josh Chynces', organization: 'St. Clair College', deliveryLocation: 'Wallaceburg, ON', message: 'First aid training next month.', formRenderedAt: at - 10_000 });
(async () => {
  for (let i = 0; i < RATE_LIMIT; i++) {
    const at = now + i * 1000;
    assert.equal(await screenQuoteSubmission(limitBody(at), limitReq, { now: at }), null);
  }
  const blocked = await screenQuoteSubmission(limitBody(now + 6000), limitReq, { now: now + 6000 });
  assert.equal(blocked.reason, 'rate-limit');
  assert.equal(blocked.status, 429);
  const laterAt = now + RATE_WINDOW_MS + 8000;
  assert.equal(await screenQuoteSubmission(limitBody(laterAt), limitReq, { now: laterAt }), null);

  const catalog = require('../lib/sos-quote-catalog');
  const saved = [];
  const emails = [];
  const syncs = [];
  const content = require('../lib/content');
  const pulse = require('../lib/pulse');
  const contentPath = require.resolve('../lib/content');
  const notifyPath = require.resolve('../lib/quote-notification');
  const pulsePath = require.resolve('../lib/pulse');
  require.cache[contentPath] = {
    id: contentPath,
    filename: contentPath,
    loaded: true,
    exports: {
      saveQuoteRequest: async (record, id) => {
        if (id && saved.some((row) => row.id === id)) return { duplicate: true };
        saved.push({ record, id });
        return { duplicate: false };
      },
      getProductById: async (id) => catalog.find((item) => item.id === id),
      productsHandler() {},
      saveOrderRecord() {}
    }
  };
  require.cache[notifyPath] = {
    id: notifyPath,
    filename: notifyPath,
    loaded: true,
    exports: {
      notifyQuoteInquiry: async (input) => {
        emails.push(input);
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
  const { publicSettingsHandler, publicTurnstileSiteKey } = content;

  const logs = [];
  const originalInfo = console.info;
  console.info = (...args) => { logs.push(args); originalInfo(...args); };
  const fetches = [];
  const originalFetch = global.fetch;
  global.fetch = async (...args) => { fetches.push(args[0]); throw new Error('unexpected fetch'); };

  async function post(body, headers = {}) {
    const req = Readable.from([JSON.stringify(body)]);
    req.method = 'POST';
    req.headers = headers;
    let status;
    let payload;
    await quoteRequest(req, { writeHead(code) { status = code; }, end(data) { payload = JSON.parse(data); } });
    return { status, payload };
  }

  const age = { formRenderedAt: Date.now() - 10_000 };
  const real = {
    ...age,
    name: 'Josh Chynces',
    organization: 'St. Clair College',
    email: 'josh.chynces@example.com',
    phone: '5195550142',
    deliveryLocation: 'Wallaceburg, ON',
    serviceInterest: 'First Aid Training',
    message: 'We need Standard First Aid for 12 staff in Chatham-Kent.'
  };

  resetQuoteGuard();
  const invalid = await post({ name: '', email: 'bad' });
  assert.equal(invalid.status, 400);
  assert.equal(saved.length, 0);

  resetQuoteGuard();
  const honeypot = await post({ ...real, email: 'not-an-email', company_website: 'https://spam.test' });
  assert.equal(honeypot.status, 200);
  assert.deepEqual(honeypot.payload, { ok: true });
  assert.equal(saved.length, 0);
  assert.equal(emails.length, 0);
  assert.equal(syncs.length, 0);

  resetQuoteGuard();
  const missing = await post({ name: real.name, email: real.email, organization: real.organization, deliveryLocation: real.deliveryLocation, message: real.message });
  assert.equal(missing.status, 200);
  assert.deepEqual(missing.payload, { ok: true });
  assert.equal(saved.length, 0);

  resetQuoteGuard();
  const fast = await post({ ...real, formRenderedAt: Date.now() });
  assert.equal(fast.status, 200);
  assert.equal(saved.length, 0);
  assert.equal(emails.length, 0);
  assert.equal(syncs.length, 0);

  resetQuoteGuard();
  const accepted = await post(real);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.payload.ok, true);
  assert.equal(accepted.payload.duplicate, false);
  assert.equal(accepted.payload.quote.customer, 'Josh Chynces');
  assert.match(accepted.payload.quote.notes, /Chatham-Kent/);
  assert.equal(saved.length, 1);
  assert.equal(emails.length, 1);
  assert.equal(syncs.length, 1);
  assert.equal(accepted.payload.emailNotification, 'sent');

  const trainingBot = {
    ...age,
    name: 'XnOTwOGCWcfEnHHh',
    organization: 'Zhnnryyu LLC',
    email: 'eg.oli.mek.i4.06@gmail.com',
    phone: '6953893527',
    deliveryLocation: 'rFDHHYiGDIuIFhhP',
    message: 'ypiUOYogfQmqxYGDtFLV',
    serviceInterest: 'First Aid Training'
  };
  const readyBot = {
    ...age,
    name: 'jSbFWUTGcAuRLiMia',
    organization: 'Dowzu LLC',
    email: 'eg.oli.mek.i4.06@gmail.com',
    phone: '4861480703',
    deliveryLocation: 'LjkCayUIoGpjcoTILBqFWY',
    serviceInterest: 'Soteria Ready',
    tier: 'Bronze',
    message: 'Soteria Ready package inquiry\ntier: Bronze\nneeds: kQmXzTpLwNbVrYcHj\nAdditional equipment: Fire extinguishers, Bleeding control kits, Eyewash stations, Oxygen kits, Naloxone kits, Emergency lighting, Exit maps, Emergency contacts, Emergency preparedness review'
  };
  resetQuoteGuard();
  logs.length = 0;
  const before = { saved: saved.length, emails: emails.length, syncs: syncs.length };
  const firstBot = await post(trainingBot);
  const secondBot = await post(readyBot);
  assert.equal(firstBot.status, 200);
  assert.deepEqual(firstBot.payload, { ok: true });
  assert.equal(secondBot.status, 200);
  assert.deepEqual(secondBot.payload, { ok: true });
  assert.equal(saved.length, before.saved);
  assert.equal(emails.length, before.emails);
  assert.equal(syncs.length, before.syncs);
  const logged = JSON.stringify(logs);
  assert.match(logged, /gibberish:name/);
  for (const secret of [trainingBot.name, trainingBot.email, trainingBot.phone, trainingBot.organization, trainingBot.message, readyBot.name, readyBot.deliveryLocation]) {
    assert.equal(logged.includes(secret), false, secret);
  }

  resetQuoteGuard();
  const requestId = '10000000-0000-4000-8000-000000000010';
  const cart = {
    ...real,
    serviceInterest: 'Equipment',
    requestId,
    quoteCart: { items: [{ productId: 'sos-prestan-adult-2000', quantity: 1 }], services: [] }
  };
  const created = await post(cart);
  assert.equal(created.status, 200);
  assert.equal(created.payload.duplicate, false);
  const repeated = await post(cart);
  assert.equal(repeated.status, 200);
  assert.equal(repeated.payload.duplicate, true);
  assert.equal(saved.filter((row) => row.id === requestId).length, 1);
  assert.equal(syncs.length, 2);

  resetQuoteGuard();
  const rateHeaders = { 'x-forwarded-for': '203.0.113.20' };
  for (let i = 0; i < RATE_LIMIT; i++) {
    const result = await post({ ...real, email: 'person' + i + '@example.com', name: 'Alex Martin' }, rateHeaders);
    assert.equal(result.status, 200);
    assert.equal(result.payload.duplicate, false);
  }
  const limited = await post({ ...real, email: 'person-extra@example.com', name: 'Alex Martin' }, rateHeaders);
  assert.equal(limited.status, 429);
  assert.match(limited.payload.error, /wait a few minutes/i);
  assert.equal(emails.filter((item) => item.email === 'person-extra@example.com').length, 0);

  resetQuoteGuard();
  fetches.length = 0;
  process.env.TURNSTILE_SITE_KEY = 'turnstile-site-test';
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.equal(publicTurnstileSiteKey(), '');
  process.env.TURNSTILE_SECRET_KEY = 'turnstile-secret-test';
  assert.equal(publicTurnstileSiteKey(), 'turnstile-site-test');
  const supabaseEnv = ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY'];
  const supabaseSaved = Object.fromEntries(supabaseEnv.map((key) => [key, process.env[key]]));
  for (const key of supabaseEnv) delete process.env[key];
  let settingsStatus;
  let settingsBody;
  await publicSettingsHandler({ method: 'GET', headers: {} }, {
    writeHead(code) { settingsStatus = code; },
    end(data) { settingsBody = JSON.parse(data); }
  });
  assert.equal(settingsStatus, 200);
  assert.equal(settingsBody.turnstileSiteKey, 'turnstile-site-test');
  assert.equal(JSON.stringify(settingsBody).includes('turnstile-secret-test'), false);
  for (const key of supabaseEnv) {
    if (supabaseSaved[key] == null) delete process.env[key];
    else process.env[key] = supabaseSaved[key];
  }

  const turnstileHeaders = { 'x-forwarded-for': '203.0.113.30' };
  const unverified = await post(real, turnstileHeaders);
  assert.equal(unverified.status, 400);
  assert.match(unverified.payload.error, /verification/i);
  assert.equal(fetches.length, 0);
  global.fetch = async (url) => {
    fetches.push(url);
    return { json: async () => ({ success: false }) };
  };
  const failed = await post({ ...real, turnstileToken: 'bad-token' }, turnstileHeaders);
  assert.equal(failed.status, 400);
  assert.equal(fetches.at(-1), 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  global.fetch = async (url, options) => {
    fetches.push(url);
    if (String(url) !== 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      return { ok: true, status: 200, text: async () => '', json: async () => ({}) };
    }
    const params = new URLSearchParams(String(options.body));
    assert.equal(params.get('secret'), 'turnstile-secret-test');
    assert.equal(params.get('response'), 'good-token');
    return { json: async () => ({ success: true }) };
  };
  const verified = await post({ ...real, email: 'verified.person@example.com', turnstileToken: 'good-token' }, turnstileHeaders);
  assert.ok(fetches.includes('https://challenges.cloudflare.com/turnstile/v0/siteverify'));
  assert.equal(verified.status, 200);
  assert.equal(verified.payload.duplicate, false);
  assert.equal(saved.some((row) => row.record.email === 'verified.person@example.com'), true);

  delete process.env.TURNSTILE_SITE_KEY;
  delete process.env.TURNSTILE_SECRET_KEY;
  global.fetch = originalFetch;
  console.info = originalInfo;
  if (savedTurnstile.site == null) delete process.env.TURNSTILE_SITE_KEY;
  else process.env.TURNSTILE_SITE_KEY = savedTurnstile.site;
  if (savedTurnstile.secret == null) delete process.env.TURNSTILE_SECRET_KEY;
  else process.env.TURNSTILE_SECRET_KEY = savedTurnstile.secret;

  const expansion = fs.readFileSync('expansion.js', 'utf8');
  const app = fs.readFileSync('app.js', 'utf8');
  const cartSource = fs.readFileSync('quote-cart.js', 'utf8');
  assert.match(expansion, /function quoteGuardMarkup/);
  assert.match(expansion, /name="company_website"/);
  assert.match(expansion, /quoteGuardMarkup\('business-website'\)/);
  assert.match(expansion, /quoteGuardMarkup\('online-website'\)/);
  assert.match(expansion, /quoteGuardMarkup\('ready-website'\)/);
  assert.match(expansion, /quoteGuardBody\(data\)/);
  assert.match(expansion, /formRenderedAt/);
  assert.match(app, /quoteGuardMarkup\('quote-website'\)/);
  assert.match(app, /id="aed-configurator-picker"/);
  assert.doesNotMatch(app, /quoteGuardMarkup\('aed-quote-website'\)/);
  assert.match(app, /turnstileSiteKey/);
  assert.match(cartSource, /name="company_website"/);
  assert.match(cartSource, /formRenderedAt/);
  assert.match(fs.readFileSync('vercel.json', 'utf8'), /https:\/\/challenges\.cloudflare\.com/);
  assert.match(fs.readFileSync('.env.example', 'utf8'), /TURNSTILE_SITE_KEY/);
  assert.match(fs.readFileSync('.env.example', 'utf8'), /TURNSTILE_SECRET_KEY/);

  const context = {
    document: { addEventListener() {} },
    hero: () => '',
    esc: (value) => String(value || '').replace(/[&<>"']/g, ''),
    products: () => [{ id: 'course-1', name: 'Standard First Aid', category: 'Online Courses', tag: '' }],
    content: () => ({ body: '' }),
    sessionStorage: { getItem: () => null },
    location: { search: '' },
    URLSearchParams
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8') + '\n' + fs.readFileSync('expansion.js', 'utf8') + '\nthis.routes=expansionRoutes;', context);
  for (const path of ['/corporate-training', '/medical-coverage-request', '/soteria-ready']) {
    const html = context.routes[path]();
    assert.match(html, /name="company_website"/, path);
    assert.match(html, /name="formRenderedAt"/, path);
    assert.match(html, /class="quote-hp"/, path);
    assert.doesNotMatch(html, /cf-turnstile|challenges\.cloudflare\.com/, path);
  }
  vm.runInContext('siteSettings={turnstileSiteKey:"turnstile-site-test"}', context);
  const withWidget = context.routes['/soteria-ready']();
  assert.match(withWidget, /data-sitekey="turnstile-site-test"/);
  assert.doesNotMatch(withWidget, /turnstile-secret-test/);

  console.log('Quote guard checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
