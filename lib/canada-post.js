const { quoteShipping } = require('./shipping');
const shippingConfig = require('../config/shipping');
const { gloveOnlyOrder, zeroCharge } = require('../glove-shipping-test-override');

const CACHE_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 8000;
const cache = new Map();

function xmlEscape(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]));
}

function compactPostal(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function credentials() {
  const username = String(process.env.CANADA_POST_API_USERNAME || '').trim();
  const password = String(process.env.CANADA_POST_API_PASSWORD || '').trim();
  const customer = String(process.env.CANADA_POST_CUSTOMER_NUMBER || '').trim();
  const origin = compactPostal(process.env.CANADA_POST_ORIGIN_POSTAL_CODE);
  const envName = String(process.env.CANADA_POST_ENV || 'development').trim().toLowerCase();
  const contract = String(process.env.CANADA_POST_CONTRACT_ID || '').trim();
  return {
    username,
    password,
    customer,
    origin,
    envName: envName === 'production' ? 'production' : 'development',
    contract,
    configured: Boolean(username && password && customer && /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(origin))
  };
}

function rateEndpoint(envName) {
  const host = envName === 'production' ? 'soa-gw.canadapost.ca' : 'ct.soa-gw.canadapost.ca';
  return 'https://' + host + '/rs/ship/price';
}

function tag(block, name) {
  const match = String(block).match(new RegExp('<' + name + '>([^<]*)</' + name + '>'));
  return match ? match[1].trim() : '';
}

function centsFromDollars(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return null;
  return Math.round(number * 100);
}

function parseRates(xml) {
  const blocks = String(xml || '').match(/<price-quote\b[^>]*>[\s\S]*?<\/price-quote>/g) || [];
  const services = [];
  for (const block of blocks) {
    const code = tag(block, 'service-code');
    const name = tag(block, 'service-name');
    const base = centsFromDollars(tag(block, 'base'));
    const due = centsFromDollars(tag(block, 'due'));
    const priceCents = base != null ? base : due;
    if (!code || priceCents == null) continue;
    services.push({
      code,
      name: name || code,
      priceCents,
      expectedDelivery: tag(block, 'expected-delivery-date'),
      transitDays: tag(block, 'expected-transit-time')
    });
  }
  return services;
}

function parcelFrom(items) {
  let weight = 0;
  let length = 0;
  let width = 0;
  let height = 0;
  let counted = 0;
  const shippable = (items || []).filter((item) => item && item.shippable !== false);
  if (!shippable.length) return { ok: false, reason: 'not_required' };
  for (const item of shippable) {
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const shipping = item.shipping || {};
    const kg = Number(shipping.weight_kg);
    const sides = [Number(shipping.length_cm), Number(shipping.width_cm), Number(shipping.height_cm)];
    if (!(kg > 0) || sides.some((side) => !(side > 0))) return { ok: false, reason: 'missing_measurements' };
    weight += kg * quantity;
    const ordered = sides.slice().sort((a, b) => b - a);
    length = Math.max(length, ordered[0]);
    width = Math.max(width, ordered[1]);
    height += ordered[2] * quantity;
    counted += quantity;
  }
  if (!counted) return { ok: false, reason: 'missing_measurements' };
  const box = [length, width, height].sort((a, b) => b - a);
  return {
    ok: true,
    weightKg: Math.round(weight * 1000) / 1000,
    lengthCm: Math.round(box[0] * 10) / 10,
    widthCm: Math.round(box[1] * 10) / 10,
    heightCm: Math.round(box[2] * 10) / 10
  };
}

function requestXml(auth, destination, parcel) {
  const contract = auth.contract ? '<contract-id>' + xmlEscape(auth.contract) + '</contract-id>' : '';
  return '<?xml version="1.0" encoding="utf-8"?>'
    + '<mailing-scenario xmlns="http://www.canadapost.ca/ws/ship/rate-v4">'
    + '<customer-number>' + xmlEscape(auth.customer) + '</customer-number>'
    + contract
    + '<quote-type>' + (auth.contract ? 'commercial' : 'counter') + '</quote-type>'
    + '<parcel-characteristics><weight>' + parcel.weightKg + '</weight>'
    + '<dimensions><length>' + parcel.lengthCm + '</length><width>' + parcel.widthCm + '</width><height>' + parcel.heightCm + '</height></dimensions>'
    + '</parcel-characteristics>'
    + '<origin-postal-code>' + xmlEscape(auth.origin) + '</origin-postal-code>'
    + '<destination><domestic><postal-code>' + xmlEscape(destination) + '</postal-code></domestic></destination>'
    + '</mailing-scenario>';
}

function flatResult(items, reason) {
  const quoted = quoteShipping(items, { country: 'CA' });
  if (quoted.status === 'quote_required') {
    return {
      source: 'quote',
      quoteRequired: true,
      amountCents: 0,
      services: [],
      fallbackReason: reason || 'shipping_quote',
      message: quoted.note || 'This order needs a shipping quote.',
      placeholder: false,
      serviceCode: '',
      serviceName: quoted.label || 'Shipping quote'
    };
  }
  const configuredFlat = shippingConfig.fulfilment.ship.shippingCents;
  const priced = quoted.status === 'priced' ? quoted.amountCents : null;
  const amountCents = Number.isInteger(priced) ? priced : configuredFlat;
  // TEMPORARY LIVE-CHECKOUT TEST OVERRIDE. quoteShipping already zeroes a glove-only order.
  const testOverride = quoted.testOverride === true;
  return {
    source: testOverride ? 'test-override' : 'flat',
    quoteRequired: false,
    amountCents,
    services: [{
      code: 'flat',
      name: quoted.label || shippingConfig.fulfilment.ship.label,
      priceCents: amountCents,
      expectedDelivery: '',
      transitDays: ''
    }],
    fallbackReason: testOverride ? '' : reason,
    message: testOverride ? '' : (reason ? 'Canada Post rates are unavailable. The placeholder flat rate is shown.' : ''),
    placeholder: testOverride ? false : Boolean(quoted.placeholder),
    serviceCode: 'flat',
    serviceName: quoted.label || shippingConfig.fulfilment.ship.label,
    testOverride
  };
}

function chooseService(services, serviceCode) {
  const match = (services || []).find((service) => service.code === serviceCode);
  if (match) return match;
  return (services || []).slice().sort((a, b) => a.priceCents - b.priceCents)[0] || null;
}

function clearRateCache() {
  cache.clear();
}

async function fetchRates(auth, destination, parcel, options) {
  const key = [auth.origin, destination, parcel.weightKg, parcel.lengthCm, parcel.widthCm, parcel.heightCm, auth.contract].join('|');
  const now = typeof options.now === 'function' ? options.now() : Date.now();
  const cached = cache.get(key);
  if (cached && now - cached.at < CACHE_MS) return cached.services;
  const fetchImpl = options.fetchImpl || fetch;
  const timeoutMs = options.timeoutMs || TIMEOUT_MS;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => { if (controller) controller.abort(); }, timeoutMs);
  let response;
  try {
    response = await Promise.race([
      fetchImpl(rateEndpoint(auth.envName), {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(auth.username + ':' + auth.password).toString('base64'),
          Accept: 'application/vnd.cpc.ship.rate-v4+xml',
          'Content-Type': 'application/vnd.cpc.ship.rate-v4+xml',
          'Accept-Language': 'en-CA'
        },
        body: requestXml(auth, destination, parcel),
        signal: controller ? controller.signal : undefined
      }),
      new Promise((resolve, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'timeout' })), timeoutMs))
    ]);
  } finally {
    clearTimeout(timer);
  }
  if (!response || !response.ok) {
    const error = new Error('rate');
    error.code = 'error';
    throw error;
  }
  const services = parseRates(await response.text());
  if (!services.length) {
    const error = new Error('empty');
    error.code = 'error';
    throw error;
  }
  cache.set(key, { at: now, services });
  return services;
}

async function shippingCharge(choice, items, postal, options) {
  if (choice === 'install') {
    return {
      source: 'install',
      quoteRequired: false,
      amountCents: 0,
      services: [],
      fallbackReason: '',
      message: '',
      placeholder: false,
      serviceCode: 'install',
      serviceName: 'Free in-person installation by Soteria (we deliver and install)'
    };
  }
  return rateShipment(items, postal, options);
}

async function rateShipment(items, postal, options) {
  // TEMPORARY LIVE-CHECKOUT TEST OVERRIDE. Runs before Canada Post so a live
  // carrier rate cannot replace $0 shipping on a glove-only order.
  // Remove with glove-shipping-test-override.js.
  if (gloveOnlyOrder(items)) return zeroCharge();
  const settings = options || {};
  const parcel = parcelFrom(items);
  if (!parcel.ok && parcel.reason === 'not_required') {
    return { source: 'none', quoteRequired: false, amountCents: 0, services: [], fallbackReason: 'not_required', message: '', placeholder: false, serviceCode: '', serviceName: '' };
  }
  const destination = compactPostal(postal);
  if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(destination)) return flatResult(items, 'postal');
  if (!parcel.ok) return flatResult(items, parcel.reason === 'not_required' ? '' : parcel.reason);
  const auth = credentials();
  if (!auth.configured) return flatResult(items, 'unconfigured');
  try {
    const services = await fetchRates(auth, destination, parcel, settings);
    const chosen = chooseService(services, settings.serviceCode);
    return {
      source: 'canada-post',
      quoteRequired: false,
      amountCents: chosen.priceCents,
      services,
      fallbackReason: '',
      message: '',
      placeholder: false,
      serviceCode: chosen.code,
      serviceName: chosen.name,
      expectedDelivery: chosen.expectedDelivery,
      transitDays: chosen.transitDays
    };
  } catch (error) {
    const reason = error && error.code === 'timeout' ? 'timeout' : 'error';
    console.warn('[canada-post] Rating failed. Using the shipping fallback.', reason);
    return flatResult(items, reason);
  }
}

module.exports = {
  CACHE_MS,
  TIMEOUT_MS,
  credentials,
  rateEndpoint,
  parseRates,
  parcelFrom,
  requestXml,
  chooseService,
  rateShipment,
  shippingCharge,
  clearRateCache,
  flatResult
};
