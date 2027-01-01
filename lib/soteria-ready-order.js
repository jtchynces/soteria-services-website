const UPGRADES = ['Silver', 'Gold', 'Complete'];

function normalizeUpgrade(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  if (/^none$/i.test(text) || /no upgrade/i.test(text) || /^bronze\b/i.test(text)) return '';
  const match = UPGRADES.find((tier) => tier.toLowerCase() === text.toLowerCase() || new RegExp('\\b' + tier + '\\b', 'i').test(text));
  return match || '';
}

function readyLabel(upgrade) {
  const tier = normalizeUpgrade(upgrade);
  if (tier) return 'Soteria Ready: Bronze (included) — Upgrade requested: ' + tier;
  return 'Soteria Ready: Bronze (included)';
}

function readUpgrade(input) {
  if (input == null) return '';
  if (typeof input === 'string') return normalizeUpgrade(input);
  if (typeof input === 'object') return normalizeUpgrade(input.upgrade || input.tier || input.requested || '');
  return '';
}

function isAedProduct(product) {
  if (!product) return false;
  if (product.category_id === 'aed-devices' || product.category === 'AED Devices' || product.category === 'AEDs' || product.installation_group === 'aed') return true;
  try {
    const AedCatalog = require('../aed-catalog');
    return AedCatalog.build([product]).aeds.length > 0;
  } catch (error) {
    return false;
  }
}

function resolveOrderReady(body, items) {
  const rows = Array.isArray(items) ? items : [];
  const hasAed = rows.some((item) => isAedProduct(item && (item.product || item)));
  if (!hasAed) return null;
  const upgrade = readUpgrade(body && (body.soteriaReady || body.soteria_ready));
  return {
    included: 'Bronze',
    upgrade,
    label: readyLabel(upgrade)
  };
}

function checkoutLineWithReady(description, ready, product) {
  const base = String(description || '');
  if (!ready || !isAedProduct(product)) return base;
  const next = [base, ready.label].filter(Boolean).join('. ');
  return next.slice(0, 500);
}

module.exports = {
  UPGRADES,
  normalizeUpgrade,
  readyLabel,
  readUpgrade,
  isAedProduct,
  resolveOrderReady,
  checkoutLineWithReady
};
