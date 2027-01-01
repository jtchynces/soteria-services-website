const AedInline = (() => {
  const UPGRADES = ['Silver', 'Gold', 'Complete'];

  function encode(value, esc) {
    if (typeof esc === 'function') return esc(value);
    return String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function moneyText(cents, money) {
    if (typeof money === 'function') return money(cents);
    return '$' + ((Number(cents) || 0) / 100).toFixed(2);
  }

  function catalogApi() {
    if (typeof AedCatalog !== 'undefined') return AedCatalog;
    if (typeof require === 'function') {
      try { return require('./aed-catalog'); } catch (error) { return null; }
    }
    return null;
  }

  function sectionsApi() {
    if (typeof CatalogueSections !== 'undefined') return CatalogueSections;
    if (typeof require === 'function') {
      try { return require('./catalogue-sections'); } catch (error) { return null; }
    }
    return null;
  }

  function knownOutOfStock(product) {
    const sections = sectionsApi();
    if (sections && typeof sections.knownOutOfStock === 'function') {
      return sections.knownOutOfStock(product);
    }
    const text = (String(product && product.inventory_status || '') + ' ' + String(product && product.stock_label || ''))
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return /\bout of stock\b|\bunavailable\b|\bsold out\b/.test(text);
  }

  function categoryName(product) {
    return String(product && product.category || '').trim().toLowerCase();
  }

  function isDevice(product) {
    if (!product || product.enabled === false) return false;
    const catalog = catalogApi();
    if (catalog) {
      try {
        if (catalog.build([product]).aeds.length) return true;
      } catch (error) {}
    }
    if (product.category_id === 'aed-devices' || product.installation_group === 'aed') return true;
    return ['aed devices', 'aed sales', 'aeds', 'physio aed', 'stryker'].includes(categoryName(product));
  }

  function canConfigure(product) {
    return isDevice(product) && product.enabled !== false && !knownOutOfStock(product);
  }

  function cartAction(product) {
    const sections = sectionsApi();
    if (sections && typeof sections.productActionKind === 'function') {
      return sections.productActionKind(product) === 'cart';
    }
    return product && product.price_verified === true && Number(product.amount) > 0 && !product.contact_for_pricing;
  }

  function addonAmount(product) {
    if (!product || product.price_verified !== true || product.contact_for_pricing) return null;
    const amount = Number(product.amount);
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
  }

  function listedAddon(product) {
    if (!product || !product.id) return false;
    const category = categoryName(product);
    if (category === 'aed pads & batteries' || category === 'aed accessories' || category === 'aed cabinets & accessories') return true;
    const catalog = catalogApi();
    if (catalog) {
      try {
        if (catalog.build([product]).accessories.length) return true;
      } catch (error) {}
    }
    return false;
  }

  function compatiblePair(device, accessory) {
    const catalog = catalogApi();
    if (!catalog || !device || !accessory) return false;
    if (typeof catalog.compatibleListed === 'function') return catalog.compatibleListed(device, accessory);
    return catalog.compatible(device, accessory);
  }

  function purchasableAddon(product) {
    return !!(product && product.enabled !== false && !knownOutOfStock(product) && listedAddon(product));
  }

  function compatibleAddons(device, products) {
    const list = Array.isArray(products) ? products : [];
    if (!device) return [];
    return list.filter((item) => item && item.id !== device.id && purchasableAddon(item) && compatiblePair(device, item));
  }

  function groupLabel(product) {
    const name = String(product && product.name || '');
    const catalog = catalogApi();
    const group = catalog ? catalog.exclusiveGroup(product) : String(product && product.exclusive_group || '');
    if (group === 'pads' || /\b(pads?|electrodes?|padz)\b/i.test(name)) return 'Spare Pads';
    if (/\bbatter/i.test(name)) return 'Spare Battery';
    if (/\b(case|bag)\b/i.test(name)) return 'Carry Case';
    if (/\bcabinet\b/i.test(name)) return 'Wall Cabinet / Storage';
    if (/\bsign/i.test(name)) return 'Signage';
    if (/\bkit\b/i.test(name)) return 'Ready / Fast Response Kit';
    return 'Compatible add-ons';
  }

  function groupedAddons(device, products) {
    const groups = [];
    const index = new Map();
    for (const addon of compatibleAddons(device, products)) {
      const label = groupLabel(addon);
      if (!index.has(label)) {
        const entry = { id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label, exclusive: '', items: [] };
        index.set(label, entry);
        groups.push(entry);
      }
      const entry = index.get(label);
      const catalog = catalogApi();
      const exclusive = catalog ? catalog.exclusiveGroup(addon) : String(addon.exclusive_group || '');
      if (exclusive) entry.exclusive = exclusive;
      entry.items.push(addon);
    }
    return groups;
  }

  function normalizeUpgrade(value) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    if (!text || /^none$/i.test(text) || /no upgrade/i.test(text) || /^bronze\b/i.test(text)) return '';
    return UPGRADES.find((tier) => tier.toLowerCase() === text.toLowerCase()) || '';
  }

  function readyLabel(upgrade) {
    const tier = normalizeUpgrade(upgrade);
    if (tier) return 'Soteria Ready: Bronze (included) — Upgrade requested: ' + tier;
    return 'Soteria Ready: Bronze (included)';
  }

  function quantityOf(value) {
    const catalog = catalogApi();
    if (catalog && typeof catalog.quantity === 'function') return catalog.quantity(value);
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= 99 ? number : 1;
  }

  function optionMarkup(addon, group, esc, money) {
    const exclusive = !!group.exclusive;
    const name = exclusive ? 'aed-addon-' + group.exclusive : 'aed-addon-' + addon.id;
    const type = exclusive ? 'radio' : 'checkbox';
    const price = addonAmount(addon);
    const priceText = price == null ? 'Price on request' : '+' + moneyText(price, money);
    return '<label class="aed-inline-option"><input type="' + type + '" name="' + encode(name, esc) + '" value="' + encode(addon.id, esc) + '" data-aed-addon="' + encode(addon.id, esc) + '" data-aed-addon-price="' + (price == null ? '' : price) + '"> <span>' + encode(addon.name, esc) + ' <strong>' + encode(priceText, esc) + '</strong></span></label>';
  }

  function groupsMarkup(device, products, esc, money) {
    const groups = groupedAddons(device, products);
    if (!groups.length) return '<p class="aed-inline-note">No compatible add-ons are listed for this AED right now. You can still continue with the AED on its own.</p>';
    return groups.map((group) => {
      const none = group.exclusive
        ? '<label class="aed-inline-option"><input type="radio" name="aed-addon-' + encode(group.exclusive, esc) + '" value="" data-aed-addon-none="' + encode(group.exclusive, esc) + '" checked> <span>None</span></label>'
        : '';
      return '<fieldset class="aed-inline-group"><legend>' + encode(group.label, esc) + '</legend>' + none + group.items.map((addon) => optionMarkup(addon, group, esc, money)).join('') + '</fieldset>';
    }).join('');
  }

  function readyMarkup(esc) {
    return '<section class="aed-ready-block" id="soteria-ready-block"><h2>Soteria Ready</h2><p>Includes Soteria Ready Bronze: <strong>Bronze (included)</strong> at no extra cost. We track your pad and battery expiry dates and email you reorder reminders. Replacement pads and batteries are not included.</p><p><a href="/soteria-ready" data-link>Compare Soteria Ready tiers</a></p><div class="field"><label for="soteria-ready-upgrade">Request a Soteria Ready upgrade</label><select id="soteria-ready-upgrade" name="soteria-ready-upgrade"><option value="" selected>No upgrade — Bronze (included)</option>' + UPGRADES.map((tier) => '<option value="' + encode(tier, esc) + '">Request ' + encode(tier, esc) + ' upgrade</option>').join('') + '</select></div><p class="aed-inline-note">An upgrade request is quoted after purchase. It does not change today\'s checkout price.</p></section>';
  }

  function purchaseMarkup(product, ctx) {
    const options = ctx || {};
    const esc = options.esc;
    const money = options.money;
    const products = options.products || [];
    const image = options.image || '';
    const facts = options.facts || '';
    const price = options.price || '';
    const availability = options.availability || '';
    const course = options.course || '';
    const stock = options.stock || '';
    const amount = Number(product && product.amount) || 0;
    const cart = cartAction(product);
    const totalText = addonAmount(product) == null && !(product && product.price_verified === true && amount > 0) ? 'Price on request' : moneyText(amount, money);
    const action = cart
      ? '<button class="btn" type="button" data-aed-inline-add="' + encode(product.id, esc) + '">Add to Cart</button>'
      : '<button class="btn" type="button" data-aed-inline-quote="' + encode(product.id, esc) + '">Request a Quote</button>';
    return '<div class="product-purchase" id="aed-inline-config" data-aed-id="' + encode(product.id, esc) + '" data-aed-price="' + amount + '">' + image + '<h2>' + encode(product.name, esc) + '</h2><p><span class="pill">' + encode(product.category, esc) + '</span>' + stock + '</p>' + facts + price + availability + course + '<div class="aed-inline-options">' + groupsMarkup(product, products, esc, money) + '</div>' + readyMarkup(esc) + '<p class="aed-inline-total" id="aed-inline-total" aria-live="polite">Package total: <strong>' + encode(totalText, esc) + '</strong></p><label class="quote-quantity">Quantity <input type="number" min="1" max="99" value="1" data-quote-card-quantity aria-label="Quantity for ' + encode(product.name, esc) + '"></label><div class="actions">' + action + '</div></div>';
  }

  function selectedUpgrade(root) {
    const select = root && root.querySelector ? root.querySelector('[name="soteria-ready-upgrade"]') : null;
    return normalizeUpgrade(select && select.value);
  }

  function selectedAddons(root, device, products) {
    const allowed = new Map(compatibleAddons(device, products).map((item) => [item.id, item]));
    const chosen = [];
    if (!root || typeof root.querySelectorAll !== 'function') return chosen;
    Array.from(root.querySelectorAll('[data-aed-addon]:checked')).forEach((input) => {
      const addon = allowed.get(input.value || input.dataset.aedAddon);
      if (addon) chosen.push(addon);
    });
    return chosen;
  }

  function selection(root, device, products) {
    const qtyInput = root && root.querySelector ? root.querySelector('[data-quote-card-quantity]') : null;
    const quantity = quantityOf(qtyInput && qtyInput.value);
    const upgrade = selectedUpgrade(root);
    const ready = { included: 'Bronze', upgrade, label: readyLabel(upgrade) };
    const addons = selectedAddons(root, device, products);
    const items = [{ productId: device.id, quantity, soteriaReady: ready }].concat(addons.map((addon) => ({ productId: addon.id, quantity: 1 })));
    const deviceAmount = addonAmount(device);
    const addonTotal = addons.reduce((sum, addon) => sum + (addonAmount(addon) || 0), 0);
    const priced = deviceAmount != null || addons.some((addon) => addonAmount(addon) != null);
    const total = (deviceAmount || 0) * quantity + addonTotal;
    return { items, addons, quantity, upgrade, ready, total, priced };
  }

  function quoteDetails(device, chosen) {
    const lines = [
      'AED package quote',
      'AED: ' + (device && device.name || 'AED') + ' x ' + (chosen && chosen.quantity || 1),
      'Add-ons: ' + (chosen && chosen.addons && chosen.addons.length ? chosen.addons.map((addon) => addon.name).join(', ') : 'none'),
      chosen && chosen.ready ? chosen.ready.label : readyLabel('')
    ];
    return lines.join('\n');
  }

  function quoteHref(device, chosen) {
    const params = new URLSearchParams();
    params.set('service', 'AED Sales');
    params.set('product', device && device.name || '');
    params.set('details', quoteDetails(device, chosen));
    if (chosen && chosen.ready && chosen.ready.upgrade) params.set('ready', chosen.ready.upgrade);
    return '/request-quote?' + params.toString();
  }

  function updateTotal(root, device, products, money) {
    const box = root && root.querySelector ? root.querySelector('#aed-inline-total') : (typeof document !== 'undefined' ? document.getElementById('aed-inline-total') : null);
    if (!box || !device) return;
    const current = selection(root || (typeof document !== 'undefined' ? document.getElementById('aed-inline-config') : null), device, products);
    box.innerHTML = 'Package total: <strong>' + (current.priced ? moneyText(current.total, money) : 'Price on request') + '</strong>';
  }

  return {
    UPGRADES,
    isDevice,
    canConfigure,
    cartAction,
    compatibleAddons,
    quoteHref,
    quoteDetails,
    groupedAddons,
    groupLabel,
    normalizeUpgrade,
    readyLabel,
    purchaseMarkup,
    selection,
    updateTotal,
    addonAmount
  };
})();
if (typeof module !== 'undefined') module.exports = AedInline;
if (typeof window !== 'undefined') window.AedInline = AedInline;
