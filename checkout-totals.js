var CheckoutTotals = (function () {
  function hstLib() {
    if (typeof Hst !== 'undefined') return Hst;
    return require('./lib/hst');
  }

  function shippingConfig() {
    if (typeof ShippingConfig !== 'undefined') return ShippingConfig;
    return require('./config/shipping');
  }

  function quoteShippingFn() {
    if (typeof quoteShipping === 'function') return quoteShipping;
    return require('./lib/shipping').quoteShipping;
  }

  function escapeText(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function previewShipping(items, choice) {
    const config = shippingConfig();
    if (choice === 'install') {
      return {
        amountCents: Number(config.fulfilment.install.shippingCents) || 0,
        quoteRequired: false,
        label: config.fulfilment.install.label,
        source: 'install',
        placeholder: false,
        note: ''
      };
    }
    const shippable = (items || []).filter((item) => item && item.shippable !== false);
    if (!shippable.length) {
      return { amountCents: 0, quoteRequired: false, label: '', source: 'none', placeholder: false, note: '' };
    }
    const quoted = quoteShippingFn()(items, { country: 'CA' });
    if (quoted.status === 'quote_required') {
      return {
        amountCents: 0,
        quoteRequired: true,
        label: quoted.label || 'Shipping quote required',
        source: 'quote',
        placeholder: false,
        message: quoted.note || '',
        note: ''
      };
    }
    const configuredFlat = Number(config.fulfilment.ship.shippingCents) || 0;
    const priced = quoted.status === 'priced' ? quoted.amountCents : null;
    const amountCents = Number.isInteger(priced) ? priced : configuredFlat;
    return {
      amountCents,
      quoteRequired: false,
      label: quoted.label || config.fulfilment.ship.label,
      source: 'flat',
      placeholder: Boolean(quoted.placeholder),
      note: quoted.status === 'priced' ? (quoted.note || '') : ''
    };
  }

  function linesOf(items) {
    const tax = hstLib();
    return (items || []).map((item) => ({
      amountCents: Number(item && item.amount != null ? item.amount : item && item.amountCents) || 0,
      quantity: Number(item && item.quantity) || 0,
      taxable: tax.taxable(item)
    }));
  }

  function summarizeCheckout(items, options) {
    const settings = options || {};
    const choice = settings.fulfilment === 'install' ? 'install' : 'ship';
    const preview = previewShipping(items, choice);
    let shippingCents = preview.amountCents;
    let shippingLabel = settings.shippingLabel || preview.label || '';
    let shippingSource = preview.source;
    let shippingNote = preview.note || '';
    const quoteRequired = preview.quoteRequired;
    if (choice !== 'install' && !quoteRequired && Number.isInteger(settings.shippingCents) && settings.shippingCents >= 0) {
      shippingCents = settings.shippingCents;
      shippingSource = settings.shippingSource || 'selected';
      if (settings.shippingLabel) shippingLabel = settings.shippingLabel;
      if (shippingSource !== 'flat') shippingNote = '';
    }
    const installationCents = Number(settings.installationCents) || 0;
    const lines = linesOf(items);
    const tax = hstLib().summarize(lines.concat(installationCents > 0 ? [{ amountCents: installationCents, quantity: 1, taxable: true }] : []), quoteRequired ? 0 : shippingCents, 0);
    const itemSubtotal = lines.reduce((sum, line) => sum + line.amountCents * line.quantity, 0);
    const chargedShipping = quoteRequired ? 0 : shippingCents;
    return {
      itemSubtotal,
      shippingCents: chargedShipping,
      shippingLabel,
      shippingQuoteRequired: quoteRequired,
      shippingSource,
      shippingNote: quoteRequired ? '' : shippingNote,
      shippingPlaceholder: shippingSource === 'flat' ? preview.placeholder : false,
      itemTax: tax.itemTax,
      shippingTax: quoteRequired ? 0 : tax.shippingTax,
      shippingTaxable: quoteRequired ? false : tax.shippingTaxable,
      installationCents,
      installationTax: tax.installationTax,
      taxCents: tax.taxCents,
      taxableItems: lines.some((line) => line.taxable && line.amountCents * line.quantity > 0),
      total: itemSubtotal + chargedShipping + installationCents + tax.taxCents
    };
  }

  function moneyText(cents, format) {
    return (format || function (value) { return '$' + (Number(value) / 100).toFixed(2); })(cents);
  }

  function row(key, label, cents, format) {
    return '<p data-summary="' + key + '" data-cents="' + cents + '"><span>' + label + '</span><strong>' + moneyText(cents, format) + '</strong></p>';
  }

  function markup(summary, format) {
    const itemTax = summary.taxableItems || summary.itemTax > 0 ? row('item-hst', 'HST on items (13%)', summary.itemTax, format) : '';
    if (summary.shippingQuoteRequired) {
      return '<div class="summary-list" data-cart-summary>'
        + row('subtotal', 'Item subtotal', summary.itemSubtotal, format)
        + itemTax
        + '<p data-summary="shipping" data-cents="0"><span>Shipping</span><strong>Quote required</strong></p>'
        + '<p>This order needs a shipping quote before checkout.</p>'
        + '</div>';
    }
    const shippingLabel = summary.shippingSource === 'selected' && summary.shippingLabel
      ? 'Shipping (' + escapeText(summary.shippingLabel) + ')'
      : 'Shipping';
    const showShippingTax = summary.shippingTaxable || (summary.shippingCents === 0 && summary.taxableItems);
    const shippingNote = summary.shippingNote
      ? '<p class="summary-note" data-shipping-note>' + escapeText(summary.shippingNote) + '</p>'
      : '';
    return '<div class="summary-list" data-cart-summary>'
      + row('subtotal', 'Item subtotal', summary.itemSubtotal, format)
      + row('shipping', shippingLabel, summary.shippingCents, format)
      + itemTax
      + (showShippingTax ? row('shipping-hst', 'HST on shipping (13%)', summary.shippingTax, format) : '')
      + '<p class="summary-total" data-summary="total" data-cents="' + summary.total + '"><span>Total</span><strong>' + moneyText(summary.total, format) + '</strong></p>'
      + '</div>'
      + shippingNote;
  }

  return { previewShipping, summarizeCheckout, markup };
})();

if (typeof module !== 'undefined') module.exports = CheckoutTotals;
