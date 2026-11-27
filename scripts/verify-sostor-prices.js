const fs = require('fs');
const path = require('path');

function centsFromPrice(value) {
  const text = String(value == null ? '' : value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const [whole, frac = ''] = text.split('.');
  return Number(whole) * 100 + Number((frac + '00').slice(0, 2));
}

function skuKeys(value) {
  const spaced = String(value || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (!spaced) return [];
  const pieces = spaced.split(/\s+OR\s+/).map((piece) => piece.split('(')[0].trim()).filter(Boolean);
  const keys = [];
  for (const piece of [spaced, ...pieces]) {
    keys.push(piece);
    keys.push(piece.replace(/\s+/g, ''));
  }
  return [...new Set(keys.filter(Boolean))];
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchLive() {
  const index = new Map();
  const conflicts = new Set();
  try {
    for (let page = 1; page <= 20; page += 1) {
      if (page > 1) await sleep(400);
      const response = await fetch('https://www.sostor.com/products.json?limit=250&page=' + page, {
        headers: { Accept: 'application/json', 'User-Agent': 'SoteriaServicesCatalogue/1.0 (read-only price check)' }
      });
      if (!response.ok) throw new Error('sostor.com products.json page ' + page + ' returned ' + response.status);
      const body = await response.json();
      const batch = Array.isArray(body.products) ? body.products : [];
      for (const product of batch) {
        for (const variant of product.variants || []) {
          const cents = centsFromPrice(variant.price);
          if (cents == null) continue;
          for (const key of skuKeys(variant.sku)) {
            if (!index.has(key)) index.set(key, cents);
            else if (index.get(key) !== cents) conflicts.add(key);
          }
        }
      }
      if (batch.length < 250) break;
    }
  } catch (error) {
    return { index, conflicts, error: String(error.message || error) };
  }
  for (const key of conflicts) index.delete(key);
  return { index, conflicts, error: '' };
}

function lookup(part, index) {
  const hits = [...new Set(skuKeys(part).map((key) => index.get(key)).filter((value) => value != null))];
  if (hits.length === 1) return hits[0];
  return null;
}

function money(cents) {
  return '$' + (cents / 100).toFixed(2);
}

function loadOverrides(root) {
  const file = path.join(root, 'config/price-overrides.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const map = new Map();
  for (const item of data.items || []) map.set(String(item.part_number || '').toUpperCase(), item);
  return { decision: data.decision || '', decidedOn: data.decided_on || '', map };
}

function overrideSource(item) {
  return item.source === 'sostor' ? 'sostor.com' : 'sheet';
}

function classifyProducts(products, { live, stored, overrides }) {
  const confirmed = [];
  const mismatches = [];
  const unverifiable = [];
  const supplyOnly = [];
  const overrideAlerts = [];
  for (const product of products) {
    const part = String(product.part_number || '').trim();
    const sheet = Number(product.amount);
    const onSheet = product.catalogue === 'aed' || product.catalogue === 'prestan';
    const liveCents = part ? lookup(part, live.index) : null;
    const storedCents = part ? stored.get(part.toUpperCase()) : undefined;
    const override = part ? overrides.map.get(part.toUpperCase()) : undefined;
    if (override) {
      confirmed.push(part);
      if (!live.error && liveCents != null && liveCents > Number(override.new_cents)) {
        overrideAlerts.push({ part, name: product.name, overrideCents: Number(override.new_cents), sostor: liveCents });
      }
      continue;
    }
    if (!onSheet) {
      supplyOnly.push(product);
      if (!part || !Number.isInteger(sheet) || sheet <= 0) {
        unverifiable.push({ part: part || product.id, name: product.name, reason: 'Supply item has no comparable part number or listed price.' });
        continue;
      }
      if (!live.error && liveCents != null && liveCents === sheet) {
        confirmed.push(part);
        continue;
      }
      if (!live.error && liveCents != null && liveCents !== sheet) {
        mismatches.push({ part, name: product.name, sheet: sheet, sostor: liveCents, reason: 'Current sostor.com price does not match the price stored from sostor.com. No SOS Excel sheet lists this supply item.' });
        continue;
      }
      unverifiable.push({ part, name: product.name, reason: live.error ? 'Current sostor.com price could not be fetched, so this supply-only item was not confirmed.' : 'No unique current sostor.com SKU price matched this part. Supply-only items are not confirmed from the older stored snapshot.' });
      continue;
    }
    if (!Number.isInteger(sheet) || sheet <= 0 || product.price_unlisted) {
      unverifiable.push({ part: part || product.id, name: product.name, reason: 'The sheet import has no listed price for this item.' });
      continue;
    }
    const sostor = liveCents != null ? liveCents : (storedCents == null ? null : storedCents);
    const sostorSource = liveCents != null ? 'current sostor.com price' : (storedCents == null ? '' : 'stored sostor.com price from data/catalogue/import-report.json');
    if (sostor == null) {
      unverifiable.push({ part, name: product.name, reason: 'The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.' });
      continue;
    }
    if (sostor !== sheet) {
      mismatches.push({ part, name: product.name, sheet, sostor, reason: 'SOS sheet price does not match the ' + sostorSource + '.' });
      continue;
    }
    confirmed.push(part);
  }
  return { confirmed, mismatches, unverifiable, supplyOnly, overrideAlerts };
}

async function main() {
  const root = path.join(__dirname, '..');
  const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'config/sos-catalogue.json'), 'utf8'));
  const report = JSON.parse(fs.readFileSync(path.join(root, 'data/catalogue/import-report.json'), 'utf8'));
  const stored = new Map();
  for (const row of report.price_comparisons || []) {
    const cents = centsFromPrice(row.sostor_price);
    if (cents == null || !row.part_number) continue;
    stored.set(String(row.part_number).toUpperCase(), cents);
  }
  const live = await fetchLive();
  const overrides = loadOverrides(root);
  const classified = classifyProducts(catalogue.products, { live, stored, overrides });
  const { mismatches, unverifiable, supplyOnly, overrideAlerts } = classified;
  const uniqueConfirmed = [...new Set(classified.confirmed)];
  const lines = [];
  lines.push('# Price verification');
  lines.push('');
  lines.push('Generated ' + new Date().toISOString() + '.');
  lines.push('');
  lines.push('Sheet prices are the imported amounts in `config/sos-catalogue.json` for `catalogue` `aed` (SOS AED MAP, June 2026) and `prestan` (Prestan Canadian MSRP/MAP, 2025). The Excel workbooks are not in this repository; those imported amounts are the sheet record. sostor.com prices are the current `products.json` variant price when one SKU matches, otherwise the stored comparison in `data/catalogue/import-report.json` for sheet items only.');
  if (live.error) lines.push('');
  if (live.error) lines.push('Current sostor.com fetch failed: ' + live.error + '. Supply-only items were not confirmed.');
  lines.push('');
  lines.push('## Counts');
  lines.push('');
  lines.push('- Confirmed: ' + uniqueConfirmed.length);
  lines.push('- Mismatched: ' + mismatches.length);
  lines.push('- Unverifiable: ' + unverifiable.length);
  lines.push('- Supply items that exist only on sostor.com (not on the AED or Prestan sheets): ' + supplyOnly.length);
  lines.push('');
  lines.push('A price is confirmed when the sheet amount and the sostor.com amount are the same integer number of cents, when a supply item\'s current sostor.com SKU price equals the stored amount, or when `config/price-overrides.json` names the part. An owner override stays confirmed if sostor.com later differs. If sostor.com rises above the override, this report says so and the override price stays.');
  lines.push('');
  lines.push('## Mismatches');
  lines.push('');
  if (!mismatches.length) lines.push('None. The nine former mismatches are owner overrides below.');
  for (const row of mismatches) {
    lines.push('- `' + row.part + '` ' + row.name + ': sheet ' + money(row.sheet) + ', sostor.com ' + money(row.sostor) + '. ' + row.reason);
  }
  lines.push('');
  lines.push('## Owner overrides');
  lines.push('');
  lines.push('On Nov 27, 2026 the owner decided to ' + (overrides.decision || 'use the higher price') + '. Each row keeps the chosen price and stays confirmed. `scripts/verify-sostor-prices.js` reads `config/price-overrides.json` and does not return these parts to the mismatch list. If a later sostor.com price is above the override, it is reported in the next section and the override price is left in place.');
  lines.push('');
  for (const item of overrides.map.values()) {
    lines.push('- `' + item.part_number + '` ' + item.name + ': old ' + money(item.old_cents) + ', new ' + money(item.new_cents) + ', source ' + overrideSource(item) + '. The other price was ' + item.other_label + ' ' + money(item.other_cents) + '.');
  }
  lines.push('');
  lines.push('## sostor.com above an owner override');
  lines.push('');
  if (!overrideAlerts.length) lines.push('None.');
  for (const row of overrideAlerts) {
    lines.push('- `' + row.part + '` ' + row.name + ' stays at ' + money(row.overrideCents) + '. Current sostor.com ' + money(row.sostor) + ' is above the owner override.');
  }
  lines.push('');
  lines.push('## Unverifiable');
  lines.push('');
  lines.push(unverifiable.length + ' items. The first 40 are listed. The rest are the same kind of gap: no unique sostor.com price, or no sheet price.');
  lines.push('');
  for (const row of unverifiable.slice(0, 40)) {
    lines.push('- `' + row.part + '` ' + row.name + '. ' + row.reason);
  }
  lines.push('');
  fs.writeFileSync(path.join(root, 'docs/price-verification.md'), lines.join('\n'));
  fs.writeFileSync(path.join(root, 'config/price-confirmed.json'), JSON.stringify({ part_numbers: uniqueConfirmed }, null, 2) + '\n');
  console.log(JSON.stringify({ confirmed: uniqueConfirmed.length, mismatched: mismatches.length, unverifiable: unverifiable.length, supplyOnly: supplyOnly.length, live: live.error || 'ok', liveSkus: live.index.size }, null, 2));
}

if (require.main === module) {
  main().catch((error) => { console.error(error); process.exit(1); });
}

module.exports = { classifyProducts, loadOverrides, money, centsFromPrice };
