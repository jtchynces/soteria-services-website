// Quote-form bot checks. Blocked requests are logged by reason only.
// The per-IP limit is in memory on this server instance. Vercel does not share
// that memory across instances, so the limit is best-effort and needs no database.

const MIN_FILL_MS = 3000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 60 * 1000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const COMMON_CLUSTER_WORDS = new Set([
  'strength',
  'strengths',
  'schmidt',
  'schmidts',
  'schwartz',
  'twelfth',
  'twelfths'
]);

const hits = new Map();

function logQuoteBlock(reason) {
  console.info('[quote-guard] blocked', { reason: String(reason || 'blocked') });
}

function honeypotFilled(body) {
  const value = body && body.company_website;
  if (Array.isArray(value)) return value.some((item) => String(item || '').trim());
  return String(value || '').trim().length > 0;
}

function timingBlocked(value, now) {
  const rendered = typeof value === 'number' ? value : Number(String(value == null ? '' : value).trim());
  if (!Number.isFinite(rendered)) return true;
  if (rendered > now + CLOCK_SKEW_MS) return true;
  if (rendered > now) return false;
  if (now - rendered < MIN_FILL_MS) return true;
  if (now - rendered > MAX_AGE_MS) return true;
  return false;
}

function lettersOnly(token) {
  return String(token || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '');
}

function longestConsonantRun(lower) {
  let best = 0;
  let run = 0;
  for (const ch of lower) {
    if ('aeiouy'.includes(ch)) {
      if (run > best) best = run;
      run = 0;
    } else run++;
  }
  return run > best ? run : best;
}

function irregularMixedCase(letters) {
  if (letters.length <= 12) return false;
  let upper = 0;
  let lower = 0;
  const upperAt = [];
  for (let i = 0; i < letters.length; i++) {
    const ch = letters[i];
    if (ch >= 'A' && ch <= 'Z') {
      upper++;
      upperAt.push(i);
    } else if (ch >= 'a' && ch <= 'z') lower++;
  }
  if (!upper || !lower) return false;
  if (upper / letters.length > 0.4) return true;
  if (upperAt.length < 3) return false;
  let close = 0;
  for (let i = 1; i < upperAt.length; i++) {
    if (upperAt[i] - upperAt[i - 1] <= 2) close++;
  }
  return close >= 2;
}

function gibberishToken(raw) {
  const letters = lettersOnly(raw);
  if (letters.length < 6) return false;
  if (irregularMixedCase(letters)) return true;
  const lower = letters.toLowerCase();
  if (COMMON_CLUSTER_WORDS.has(lower)) return false;
  if (/^(mc|mac)[a-z]+$/.test(lower) && lower.length <= 12) return false;
  const vowelCount = (lower.match(/[aeiouy]/g) || []).length;
  if (letters.length > 12 && vowelCount / letters.length < 0.2) return true;
  const run = longestConsonantRun(lower);
  const aeiou = (lower.match(/[aeiou]/g) || []).length;
  if (letters.length >= 8 && run >= 6 && aeiou / letters.length < 0.2) return true;
  if (letters.length >= 8 && aeiou <= 1 && run >= 4) return true;
  return false;
}

function fieldText(value) {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(fieldText).join(' ');
  return String(value).slice(0, 4000);
}

function gibberishText(value) {
  const text = fieldText(value);
  if (!text.trim()) return false;
  return text.split(/[^A-Za-z\u00C0-\u024F]+/).some(gibberishToken);
}

function gibberishField(body) {
  const source = body || {};
  const fields = [
    ['name', source.name],
    ['organization', source.organization],
    ['location', source.deliveryLocation],
    ['location', source.location],
    ['message', source.message],
    ['message', source.needs]
  ];
  for (const [name, value] of fields) {
    if (gibberishText(value)) return name;
  }
  return '';
}

function clientIp(req) {
  const headers = (req && req.headers) || {};
  const vercel = String(headers['x-vercel-forwarded-for'] || '').split(',')[0].trim();
  if (vercel) return vercel;
  const forwarded = String(headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (forwarded) return forwarded;
  const real = String(headers['x-real-ip'] || '').trim();
  if (real) return real;
  const socket = req && req.socket && req.socket.remoteAddress;
  return socket ? String(socket) : 'unknown';
}

function rateLimited(ip, now) {
  const key = ip || 'unknown';
  const recent = (hits.get(key) || []).filter((at) => now - at < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 2000) {
    for (const [stored, times] of hits) {
      if (!times.some((at) => now - at < RATE_WINDOW_MS)) hits.delete(stored);
    }
  }
  return recent.length > RATE_LIMIT;
}

function noteQuoteAttempt(req, now) {
  rateLimited(clientIp(req), Number(now) || Date.now());
}

function turnstileConfig() {
  const site = String(process.env.TURNSTILE_SITE_KEY || '').trim();
  const secret = String(process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!site || !secret) return null;
  return { site, secret };
}

function turnstileToken(body) {
  const source = body || {};
  return String(source.turnstileToken || source['cf-turnstile-response'] || '').trim();
}

async function turnstileBlocked(body, ip, options) {
  const config = turnstileConfig();
  if (!config) return false;
  const token = turnstileToken(body);
  if (!token || token.length > 2048) return true;
  const fetchFn = (options && options.fetch) || globalThis.fetch;
  const params = new URLSearchParams({ secret: config.secret, response: token });
  if (ip && ip !== 'unknown') params.set('remoteip', ip);
  try {
    const response = await fetchFn(TURNSTILE_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: AbortSignal.timeout(5000)
    });
    const data = await response.json();
    return !(data && data.success === true);
  } catch (error) {
    return true;
  }
}

async function screenQuoteSubmission(body, req, options) {
  const now = Number(options && options.now) || Date.now();
  const limited = rateLimited(clientIp(req), now);
  if (limited) {
    logQuoteBlock('rate-limit');
    return { silent: false, status: 429, reason: 'rate-limit', error: 'Too many quote requests. Please wait a few minutes and try again.' };
  }
  if (timingBlocked(body && body.formRenderedAt, now)) {
    logQuoteBlock('timing');
    return { silent: true, status: 200, reason: 'timing' };
  }
  const field = gibberishField(body);
  if (field) {
    logQuoteBlock('gibberish:' + field);
    return { silent: true, status: 200, reason: 'gibberish:' + field };
  }
  if (await turnstileBlocked(body, clientIp(req), options)) {
    logQuoteBlock('turnstile');
    return { silent: false, status: 400, reason: 'turnstile', error: 'Please complete the verification and try again.' };
  }
  return null;
}

function resetQuoteGuard() {
  hits.clear();
}

module.exports = {
  MIN_FILL_MS,
  MAX_AGE_MS,
  RATE_LIMIT,
  RATE_WINDOW_MS,
  honeypotFilled,
  timingBlocked,
  gibberishToken,
  gibberishField,
  clientIp,
  logQuoteBlock,
  noteQuoteAttempt,
  screenQuoteSubmission,
  turnstileConfig,
  resetQuoteGuard
};
