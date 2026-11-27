const assert = require('node:assert/strict');
const fs = require('node:fs');
const Hst = require('../lib/hst');
const { parseRates, parcelFrom, rateShipment, shippingCharge, clearRateCache, rateEndpoint, requestXml } = require('../lib/canada-post');
const { scriptUrl, canadianPostal } = require('../address-complete');

const sample = `<?xml version="1.0"?>
<price-quotes>
  <price-quote><service-code>DOM.RP</service-code><service-name>Regular Parcel</service-name><price-details><base>12.50</base><due>14.13</due></price-details><service-standard><expected-transit-time>4</expected-transit-time><expected-delivery-date>2026-12-04</expected-delivery-date></service-standard></price-quote>
  <price-quote><service-code>DOM.EP</service-code><service-name>Expedited Parcel</service-name><price-details><base>16.00</base><due>18.08</due></price-details><service-standard><expected-transit-time>2</expected-transit-time><expected-delivery-date>2026-12-02</expected-delivery-date></service-standard></price-quote>
  <price-quote><service-code>DOM.XP</service-code><service-name>Xpresspost</service-name><price-details><base>22.00</base><due>24.86</due></price-details></price-quote>
  <price-quote><service-code>DOM.PC</service-code><service-name>Priority</service-name><price-details><base>30.00</base><due>33.90</due></price-details></price-quote>
</price-quotes>`;

const parsed = parseRates(sample);
assert.deepEqual(parsed.map((service) => service.name), ['Regular Parcel', 'Expedited Parcel', 'Xpresspost', 'Priority']);
assert.deepEqual(parsed.map((service) => service.priceCents), [1250, 1600, 2200, 3000]);
assert.equal(parsed[1].expectedDelivery, '2026-12-02');
assert.equal(parsed[1].transitDays, '2');

const measured = { catalogue: 'prestan', shippable: true, quantity: 2, shipping: { weight_kg: 0.5, length_cm: 30, width_cm: 20, height_cm: 10 } };
const parcel = parcelFrom([measured]);
assert.equal(parcel.ok, true);
assert.equal(parcel.weightKg, 1);
assert.equal(parcel.lengthCm, 30);
assert.equal(parcel.widthCm, 20);
assert.equal(parcel.heightCm, 20);

function configured() {
  process.env.CANADA_POST_API_USERNAME = 'user-half';
  process.env.CANADA_POST_API_PASSWORD = 'secret-half';
  process.env.CANADA_POST_CUSTOMER_NUMBER = '0001234567';
  process.env.CANADA_POST_ORIGIN_POSTAL_CODE = 'k1a 0b1';
  process.env.CANADA_POST_ENV = 'development';
  delete process.env.CANADA_POST_CONTRACT_ID;
}

function clearCanadaPost() {
  for (const key of ['CANADA_POST_API_USERNAME', 'CANADA_POST_API_PASSWORD', 'CANADA_POST_CUSTOMER_NUMBER', 'CANADA_POST_ORIGIN_POSTAL_CODE', 'CANADA_POST_ENV', 'CANADA_POST_CONTRACT_ID']) delete process.env[key];
  clearRateCache();
}

(async () => {
  clearCanadaPost();
  let calls = 0;
  const unconfigured = await rateShipment([measured], 'N6A1A1', { fetchImpl() { calls += 1; throw new Error('should not be called'); } });
  assert.equal(calls, 0);
  assert.equal(unconfigured.source, 'flat');
  assert.equal(unconfigured.fallbackReason, 'unconfigured');
  assert.equal(unconfigured.amountCents, 1999);

  const missing = await rateShipment([{ catalogue: 'aed', shippable: true, quantity: 1, shipping: {} }], 'N6A1A1', { fetchImpl() { calls += 1; throw new Error('should not be called'); } });
  assert.equal(calls, 0);
  assert.equal(missing.fallbackReason, 'missing_measurements');
  assert.equal(missing.amountCents, 1999);
  const untagged = await rateShipment([{ shippable: true, quantity: 1, shipping: {} }], 'M5V2T6', { fetchImpl() { throw new Error('should not be called'); } });
  assert.equal(untagged.source, 'flat');
  assert.equal(untagged.amountCents, 1999);
  assert.equal(untagged.services[0].priceCents, 1999);

  configured();
  assert.equal(rateEndpoint('development'), 'https://ct.soa-gw.canadapost.ca/rs/ship/price');
  assert.equal(rateEndpoint('production'), 'https://soa-gw.canadapost.ca/rs/ship/price');
  const xml = requestXml({ customer: '0001234567', origin: 'K1A0B1', contract: '', envName: 'development' }, 'N6A1A1', parcel);
  assert.doesNotMatch(xml, /secret-half|user-half/);

  calls = 0;
  const fetchImpl = async () => { calls += 1; return { ok: true, text: async () => sample }; };
  const clientAmount = 1;
  const rated = await rateShipment([measured], 'N6A 1A1', { fetchImpl, serviceCode: 'DOM.EP' });
  assert.equal(rated.source, 'canada-post');
  assert.equal(rated.amountCents, 1600);
  assert.notEqual(rated.amountCents, clientAmount);
  assert.equal(rated.serviceName, 'Expedited Parcel');
  const hst = Hst.summarize([{ amountCents: 10000, quantity: 1, taxable: true }], rated.amountCents, 0);
  assert.equal(hst.shippingTax, Hst.on(1600));
  const cached = await rateShipment([measured], 'N6A1A1', { fetchImpl, serviceCode: 'DOM.XP' });
  assert.equal(calls, 1);
  assert.equal(cached.amountCents, 2200);

  clearRateCache();
  const failed = await rateShipment([measured], 'N6A1A1', { fetchImpl: async () => ({ ok: false, text: async () => '' }) });
  assert.equal(failed.source, 'flat');
  assert.equal(failed.fallbackReason, 'error');
  assert.equal(failed.amountCents, 1999);

  const timed = await rateShipment([measured], 'M5V2T6', {
    timeoutMs: 20,
    fetchImpl: () => new Promise((resolve) => setTimeout(() => resolve({ ok: true, text: async () => sample }), 200))
  });
  assert.equal(timed.fallbackReason, 'timeout');
  assert.equal(timed.amountCents, 1999);

  const skipped = await shippingCharge('install', [measured], 'N6A1A1', { fetchImpl() { throw new Error('install must not be rated'); } });
  assert.equal(skipped.source, 'install');
  assert.equal(skipped.amountCents, 0);
  assert.equal(scriptUrl(''), '');
  assert.equal(scriptUrl('   '), '');
  assert.match(scriptUrl('AA11-BB22'), /addresscomplete-2\.30\.min\.js\?key=AA11-BB22/);
  assert.equal(canadianPostal('n6a 1a1'), true);
  assert.equal(canadianPostal('not a postal'), false);
  const cart = fs.readFileSync('quote-cart.js', 'utf8');
  assert.match(cart, /AddressComplete\.scriptUrl/);
  assert.doesNotMatch(cart, /CANADA_POST_API_PASSWORD|ws1\.postescanada-canadapost\.ca\/js\/addresscomplete/);
  const content = fs.readFileSync('lib/content.js', 'utf8');
  assert.match(content, /addressCompleteKey/);
  assert.doesNotMatch(content, /CANADA_POST_API_/);
  const commerce = fs.readFileSync('lib/commerce.js', 'utf8');
  assert.match(commerce, /rated\.amountCents/);
  assert.doesNotMatch(commerce, /body\.shippingCents/);
  console.log('Canada Post shipping checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => {
  for (const key of ['CANADA_POST_API_USERNAME', 'CANADA_POST_API_PASSWORD', 'CANADA_POST_CUSTOMER_NUMBER', 'CANADA_POST_ORIGIN_POSTAL_CODE', 'CANADA_POST_ENV', 'CANADA_POST_CONTRACT_ID']) delete process.env[key];
});
