const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { classifyProducts, loadOverrides } = require('./verify-sostor-prices');

const root = path.join(__dirname, '..');
const overrides = loadOverrides(root);
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'config/sos-catalogue.json'), 'utf8'));
const confirmed = JSON.parse(fs.readFileSync(path.join(root, 'config/price-confirmed.json'), 'utf8')).part_numbers;
assert.equal(overrides.decision, 'use the higher price');
assert.equal(overrides.decidedOn, '2026-11-27');
assert.equal(overrides.map.size, 9);
for (const item of overrides.map.values()) {
  const product = catalogue.products.find((entry) => entry.part_number === item.part_number);
  assert.ok(product, item.part_number);
  assert.equal(product.amount, item.new_cents);
  const compared = item.source === 'sostor' ? item.new_cents : item.other_cents;
  assert.equal(item.new_cents, Math.max(item.old_cents, compared));
  assert.ok(confirmed.includes(item.part_number));
}
const doc = fs.readFileSync(path.join(root, 'docs/price-verification.md'), 'utf8');
assert.match(doc, /use the higher price/);
assert.match(doc, /Unverifiable: 142/);
assert.match(doc, /99512-000730/);
assert.doesNotMatch(doc, /## Mismatches\n\n- `A0561`/);

const live = { error: '', index: new Map([['A0561', 8400], ['S04891', 2000], ['PLAIN', 200]]) };
const result = classifyProducts([
  { part_number: 'A0561', name: 'Mediana Pads', amount: 8499, catalogue: 'aed' },
  { part_number: 'S04891', name: 'Irrigation Solution/Sodium Chloride/0.9% 500m', amount: 995, catalogue: 'sos' },
  { part_number: 'PLAIN', name: 'Plain sheet item', amount: 100, catalogue: 'aed' },
  { part_number: 'GAP', name: 'Missing price', catalogue: 'aed' }
], { live, stored: new Map(), overrides });
assert.ok(result.confirmed.includes('A0561'));
assert.ok(result.confirmed.includes('S04891'));
assert.equal(result.mismatches.map((row) => row.part).join(','), 'PLAIN');
assert.equal(result.unverifiable.map((row) => row.part).join(','), 'GAP');
assert.equal(result.overrideAlerts.length, 1);
assert.equal(result.overrideAlerts[0].part, 'S04891');
assert.equal(result.overrideAlerts[0].sostor, 2000);
console.log('Price override checks passed.');
