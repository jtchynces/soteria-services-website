const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sections = require('../catalogue-sections');
const { courses } = require('../lib/soteria-training');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
delete process.env.ENABLE_DEMO_CONTENT;
delete process.env.SOS_CATALOG_PREVIEW;
delete process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT;
delete process.env.STRIPE_SECRET_KEY;
process.env.NODE_ENV = 'production';

const { getProductList } = require('../lib/content');
const config = JSON.parse(fs.readFileSync('config/soteria-training.json', 'utf8'));

assert.equal(config.currency, 'cad');
assert.equal(config.courses.length, 7);
assert.ok(!JSON.stringify(config).match(/cost|tp_cents|"tp"|hour|certif/i));

const expected = [
  ['soteria-training-basic-first-aid', 'Basic First Aid (formerly Emergency First Aid)', 9000, false],
  ['soteria-training-intermediate-first-aid', 'Intermediate First Aid (formerly Standard First Aid)', 13000, false],
  ['soteria-training-blended-first-aid', 'Blended First Aid (for Standard/Intermediate)', 0, true],
  ['soteria-training-basic-life-support', 'Basic Life Support', 0, true],
  ['soteria-training-oxygen-and-airways', 'Oxygen and Airways', 0, true],
  ['soteria-training-first-responder', 'First Responder', 57500, false],
  ['soteria-training-emr', 'EMR (Emergency Medical Responder)', 100000, false]
];

function roster(list) {
  return list.filter(sections.isTrainingProduct);
}

(async () => {
  process.env.SOS_PRICED_CATALOGUE = 'true';
  const rows = [
    { id: 'db-efa', category: 'First Aid Training', name: 'Emergency First Aid', description: 'Old copy', amount: 5000, currency: 'cad', mode: 'buy_now', enabled: true, checkout_verified: true, tax_behavior: 'confirm_manually' },
    { id: 'db-bls', category: 'First Aid Training', name: 'BLS', description: 'Old', amount: 8000, mode: 'buy_now', enabled: true, tax_behavior: 'non_taxable' },
    { id: 'db-hidden', category: 'First Aid Training', name: 'Standard First Aid', amount: 100, enabled: false, mode: 'request_quote' },
    { id: 'sos-web-efa', category: 'First Aid Training', name: 'Emergency First Aid Training', amount: 1, enabled: true, mode: 'request_quote' },
    { id: 'first-aid-training-seat', category: 'First Aid Training', name: 'First Aid / CPR Training Seat', amount: 12500, enabled: true, mode: 'buy_now' },
    { id: 'soteria-custom', category: 'First Aid Training', name: 'Emergency First Aid Training', amount: 1, enabled: true, mode: 'request_quote' }
  ];
  const db = { from: () => ({ select: () => ({ order: async () => ({ data: rows, error: null }) }) }) };
  const merged = await getProductList(db);
  const training = roster(merged);
  assert.equal(training.some((product) => product.id === 'sos-web-efa'), false);
  assert.equal(training.some((product) => product.id === 'first-aid-training-seat'), false);
  assert.equal(training.some((product) => product.id === 'soteria-training-basic-first-aid'), false);
  const basic = training.find((product) => product.id === 'db-efa');
  assert.equal(basic.name, 'Basic First Aid (formerly Emergency First Aid)');
  assert.equal(basic.amount, 9000);
  assert.equal(basic.mode, 'buy_now');
  assert.equal(basic.checkout_verified, true);
  assert.equal(basic.training_source, 'database');
  assert.equal(basic.price_note, undefined);
  const sameName = merged.find((product) => product.id === 'soteria-custom');
  assert.equal(sameName.training_suppressed, true);
  assert.equal(training.some((product) => product.id === 'soteria-custom'), false);
  const bls = training.find((product) => product.id === 'db-bls');
  assert.equal(bls.name, 'Basic Life Support');
  assert.equal(bls.amount, 0);
  assert.equal(bls.contact_for_pricing, true);
  assert.equal(bls.mode, 'request_quote');
  assert.equal(bls.price_note, undefined);
  assert.equal(training.some((product) => product.id === 'soteria-training-basic-life-support'), false);
  const hst = training.filter((product) => product.price_note === '+ HST').map((product) => product.id).sort();
  assert.deepEqual(hst, ['soteria-training-emr', 'soteria-training-first-responder']);
  for (const [id, name, amount, contact] of expected) {
    if (id === 'soteria-training-basic-first-aid' || id === 'soteria-training-basic-life-support') continue;
    const course = training.find((product) => product.id === id);
    assert.ok(course, id);
    assert.equal(course.name, name);
    assert.equal(course.amount, amount);
    assert.equal(course.category, 'First Aid Training');
    assert.equal(!!course.contact_for_pricing, contact);
    assert.equal(course.training_source, 'config');
    assert.doesNotMatch(course.description, /hour|certif|WSIB|duration/i);
  }
  assert.equal(training.filter((product) => product.price_note && product.price_note !== '+ HST').length, 0);
  assert.ok(training.every((product) => product.category === 'First Aid Training'));
  assert.equal(merged.some((product) => product.id === 'sos-web-sfa' && sections.isTrainingProduct(product)), false);
  assert.ok(!JSON.stringify(training).match(/cost_cents|tp_cents|"tp"/));

  const plain = roster(await getProductList(null));
  assert.equal(plain.length, 7);
  assert.deepEqual(plain.map((product) => product.id), courses().map((course) => course.id));
  assert.ok(plain.every((product) => product.training_source === 'config'));

  const app = fs.readFileSync('app.js', 'utf8');
  const index = fs.readFileSync('index.html', 'utf8');
  assert.match(index, /href="\/soteria-ready" data-link>Soteria Ready/);
  assert.doesNotMatch(index, />Soteria Pulse</);
  assert.match(app, /route\(\)==='\/soteria-pulse'\)history\.replaceState\(null,'','\/soteria-ready'\)/);
  assert.match(app, /filter==='Mask Fit'\?'':/);
  assert.match(app, /contact_for_pricing/);
  const priceStart = app.indexOf('function productPriceMarkup');
  const priceFn = app.slice(priceStart, app.indexOf('function productCard'));
  const context = { esc: (value) => String(value), money: (cents) => '$' + (cents / 100).toFixed(2) };
  vm.createContext(context);
  vm.runInContext(priceFn + '\nthis.markup = productPriceMarkup;', context);
  assert.equal(context.markup({ contact_for_pricing: true, amount: 9000, price_verified: true }), '<p><strong>Contact for pricing</strong></p>');
  assert.match(context.markup({ price_verified: true, amount: 57500, tax_behavior: 'taxable' }), /\$575\.00/);
  assert.match(context.markup({ price_verified: true, amount: 57500, tax_behavior: 'taxable' }), /HST \(13%\) \$74\.75/);
  assert.equal(context.markup({ price_verified: true, amount: 9000 }), '<p><strong>$90.00</strong></p>');
  const expansion = fs.readFileSync('expansion.js', 'utf8');
  assert.match(expansion, /'\/soteria-pulse': soteriaReady/);
  assert.doesNotMatch(expansion, /\['PRESTAN Equipment'/);
  console.log('Training roster checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
