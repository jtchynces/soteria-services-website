const assert = require('node:assert/strict');
const { canonicalCategory, classifyShopProduct } = require('../lib/catalogue-categories');
const { includedSentence, PACKAGE, BASIC } = require('../lib/aed-included');
const AedCatalog = require('../aed-catalog');
const sections = require('../catalogue-sections');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;
delete process.env.ENABLE_STRIPE_SANDBOX_CHECKOUT;
delete process.env.STRIPE_SECRET_KEY;
process.env.NODE_ENV = 'production';
process.env.SOS_PRICED_CATALOGUE = 'true';

const { getProductList } = require('../lib/content');

assert.equal(canonicalCategory({ category: 'PRESTAN Equipment', name: 'Quote manikin' }), 'CPR Manikins');
assert.equal(canonicalCategory({ category: 'All Prestan', name: 'PRESTAN AED UltraTrainer 4-Pack' }), 'AED Trainers');
assert.equal(canonicalCategory({ category: 'Prestan Equipment', name: 'Replacement cable' }), 'Replacement Parts');
assert.equal(canonicalCategory({ category: 'Workplace Safety' }), 'First Aid Supplies');
assert.equal(canonicalCategory({ category: 'Workplace Safety Equipment' }), 'First Aid Supplies');
assert.equal(canonicalCategory({ category: 'Workplace First Aid Supplies' }), 'First Aid Supplies');
assert.equal(canonicalCategory({ category: 'ppe' }), 'Gloves & PPE');
assert.equal(canonicalCategory({ category: 'FIRST AID KITS' }), 'First Aid Kits & Refills');
assert.equal(canonicalCategory({ category: 'PPE', product_type: 'Gloves', name: 'Nitrile gloves' }), 'Gloves & PPE');
assert.equal(canonicalCategory({ category: 'AED Sales', name: 'Admin renamed AED' }), 'AEDs');
assert.equal(canonicalCategory({ category: 'aed devices' }), 'AEDs');
assert.equal(canonicalCategory({ id: 'sos-web-ert', category: 'Supplier training courses (SOS)' }), 'Training courses');
assert.doesNotMatch(canonicalCategory({ id: 'sos-web-cpr', category: 'Supplier training courses (SOS)' }), /supplier|\bSOS\b|sostor/i);
assert.equal(canonicalCategory({ name: 'Athletic Standard Utility Box', category: 'Miscellaneous', product_type: 'Miscellaneous' }), 'First Aid Kits & Refills');
assert.equal(canonicalCategory({ name: 'Athletic Standard - Utility Box (Plastic) Medium', category: 'First Aid Training' }), 'First Aid Kits & Refills');
assert.notEqual(canonicalCategory({ name: 'Athletic Standard Kit, Refill', category: 'First Aid Supplies' }), 'First Aid Kits & Refills');
assert.equal(classifyShopProduct({ name: '2" x 3" Fabric Bandages 100', category: 'Bandages & Tape' }).subcategory, 'Bandages & Dressings');

(async () => {
  const list = await getProductList(null);
  const equipment = list.filter((product) => sections.isEquipmentProduct(product) && !sections.isInternalNonProduct(product));
  const names = [...new Set(equipment.map((product) => product.category))];
  const folded = new Set(names.map((name) => name.toLowerCase()));
  assert.equal(folded.size, names.length);
  for (const banned of ['PRESTAN Equipment', 'Prestan Equipment', 'All Prestan', 'Workplace Safety', 'Workplace First Aid Supplies', 'Workplace first aid supplies', 'First aid kits', 'ppe', 'Miscellaneous', 'AED Devices', 'Prestan Manikins', 'Gloves', 'Bandages & Tape']) {
    assert.equal(names.includes(banned), false, banned);
  }
  for (const required of ['CPR Manikins', 'AED Trainers', 'First Aid Supplies', 'First Aid Kits & Refills', 'Gloves & PPE', 'Burn First Aid & Accessories', 'Fire Safety', 'First Aid Room & Clinic Supplies', 'Emergency Preparedness & Rescue', 'Biohazard & Infection Control']) {
    assert.ok(names.includes(required), required);
  }
  assert.equal(names.includes('Other Safety Supplies'), false);
  assert.equal(equipment.some((product) => /^(deposit|travel expense|discount of 5%|commission on sale)$/i.test(product.name)), false);
  assert.ok(equipment.some((product) => product.id === 'sos-prestan-adult-2000' || /manikin/i.test(product.name) && product.category === 'CPR Manikins'));
  assert.equal(list.some((product) => product.category === 'Miscellaneous'), false);

  const view = list.find((product) => product.id === 'sos-aed-dcf-e2310pca');
  const basic = list.find((product) => product.id === 'sos-lifeline-view');
  const lifelinePackage = list.find((product) => product.part_number === 'DCF-E100');
  const lifelineBasic = list.find((product) => product.id === 'sos-defibtech-lifeline');
  assert.match(view.description, new RegExp(PACKAGE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(lifelinePackage.description, new RegExp(PACKAGE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(basic.description, new RegExp(BASIC.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(lifelineBasic.description, new RegExp(BASIC.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  const padPak = includedSentence(list.find((product) => product.part_number === 'PAD-PAK-01'));
  assert.match(padPak.flag, /Pad-Pak/);
  assert.doesNotMatch(padPak.text, /1 AED, 1 battery/);
  const frx = includedSentence(list.find((product) => /861304/.test(product.part_number || '')));
  assert.match(frx.text, /2 sets of pads/);
  assert.match(frx.text, /prep kit/);
  assert.match(frx.text, /manufacturer warranty/);
  assert.match(frx.text, /carry case/);

  const catalog = AedCatalog.build(list);
  const shown = catalog.accessories.filter((item) => {
    const product = list.find((entry) => entry.id === item.id);
    return AedCatalog.accessoryKind(item) === 'model-specific' && AedCatalog.compatible(view, product);
  }).map((item) => list.find((entry) => entry.id === item.id).part_number).sort();
  assert.deepEqual(shown, ['DCF-2003', 'DDP-2001', 'DDP-2002']);
  console.log('Equipment categories:', names.sort((a, b) => a.localeCompare(b)).join(', '));
  console.log('Category normalisation checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
