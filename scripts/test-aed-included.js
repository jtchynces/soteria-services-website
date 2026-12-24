const assert = require('node:assert/strict');
const { includedSentence, applyIncluded, PACKAGE, BASIC, FRX } = require('../lib/aed-included');
const { getProductList } = require('../lib/content');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';

const STANDARD = [/1 AED/, /1 set of pads|2 sets of pads/, /battery/, /prep kit/, /manufacturer warranty/];
const CASE_IDS = new Set([
  'sos-aed-dcf-e100',
  'sos-aed-dcf-e2310pca',
  'sos-aed-861304-r01-w-case-and-2-sets-of-pads',
  'sos-aed-m5066a-r01-with-case-and-spare-pads',
  'sos-aed-m5066a-c01-with-case'
]);

function assertStandard(text, label) {
  for (const pattern of STANDARD) assert.match(text, pattern, label + ' ' + pattern);
}

(async () => {
  const list = await getProductList(null);
  const devices = list.filter((product) => product.category_id === 'aed-devices' || product.category === 'AED Devices' || product.category === 'AED Sales');
  assert.equal(devices.length, 13);
  for (const product of devices) {
    assertStandard(product.description, product.id);
    if (CASE_IDS.has(product.id)) assert.match(product.description, /carry case/, product.id);
    else assert.doesNotMatch(product.description, /carry case|carrying case/, product.id);
    assert.equal((product.description.match(/What's included:/g) || []).length, 1, product.id);
  }

  const stale = applyIncluded({
    id: 'sos-zoll-aed-plus',
    name: 'ZOLL AED Plus',
    part_number: 'ZOLL AED PLUS',
    category: 'AED Devices',
    category_id: 'aed-devices',
    description: "An AED from ZOLL. What's included: 1 AED, 1 battery, and 1 set of pads."
  });
  assert.equal(stale.description, 'An AED from ZOLL. ' + BASIC);

  const padPak = includedSentence(list.find((product) => product.part_number === 'PAD-PAK-01'));
  assert.match(padPak.text, /Pad-Pak/);
  assert.doesNotMatch(padPak.text, /prep kit|manufacturer warranty/);

  const frx = includedSentence(list.find((product) => /861304/.test(product.part_number || '')));
  assert.equal(frx.text, FRX);
  assert.match(PACKAGE, /carry case/);
  assert.doesNotMatch(BASIC, /carry case/);
  console.log('AED inclusion checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
