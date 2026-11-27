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
  const confirmed = [];
  const mismatches = [];
  const unverifiable = [];
  const supplyOnly = [];
  for (const product of catalogue.products) {
    const part = String(product.part_number || '').trim();
    const sheet = Number(product.amount);
    const onSheet = product.catalogue === 'aed' || product.catalogue === 'prestan';
    const liveCents = part ? lookup(part, live.index) : null;
    const storedCents = part ? stored.get(part.toUpperCase()) : undefined;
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
  const uniqueConfirmed = [...new Set(confirmed)];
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
  lines.push('A price is confirmed only when the sheet amount and the sostor.com amount are the same integer number of cents. Supply items that are not on those sheets are confirmed only when the current sostor.com SKU price equals the stored sostor.com amount. Nothing else is marked confirmed.');
  lines.push('');
  lines.push('## Mismatches');
  lines.push('');
  if (!mismatches.length) lines.push('None.');
  for (const row of mismatches) {
    lines.push('- `' + row.part + '` ' + row.name + ': sheet ' + money(row.sheet) + ', sostor.com ' + money(row.sostor) + '. ' + row.reason);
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

main().catch((error) => { console.error(error); process.exit(1); });
