const config = typeof ShippingConfig !== 'undefined' ? ShippingConfig : require('../config/shipping');

function moneyLabel(cents) {
  const amount = Number(cents) / 100;
  if (!Number.isFinite(amount)) return '$0.00';
  if (amount === Math.trunc(amount)) return '$' + String(Math.trunc(amount));
  return '$' + amount.toFixed(2);
}

function orderSubtotalCents(items) {
  return (items || []).reduce((sum, item) => {
    if (!item) return sum;
    const unit = Number(item.amount != null ? item.amount : item.amountCents) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + unit * quantity;
  }, 0);
}

function lacksRecordedWeight(item) {
  const kg = Number(item && item.shipping && item.shipping.weight_kg);
  return !(kg > 0);
}

function flatPassThrough(flat, items, goods) {
  const standard = Number(flat.amountCents) || 0;
  const small = Number(flat.smallOrderCents);
  const below = Number(flat.smallOrderBelowCents);
  const subtotal = orderSubtotalCents(items);
  const tierReady = Number.isInteger(small) && small >= 0 && Number.isInteger(below) && below > 0;
  const smallOrder = tierReady && subtotal > 0 && subtotal < below;
  const missingWeight = (goods || []).some(lacksRecordedWeight);
  const weightNote = missingWeight ? ' Items without weights use this rate.' : '';
  if (!smallOrder) {
    const pricedStandard = tierReady && subtotal >= below;
    const note = pricedStandard
      ? 'Orders of ' + moneyLabel(below) + ' or more ship at the standard ' + moneyLabel(standard) + ' rate.' + weightNote
      : 'Standard SOS shipping is ' + moneyLabel(standard) + '.';
    return {
      amountCents: standard,
      label: pricedStandard ? note : (flat.label || 'Canada shipping (placeholder flat rate)'),
      note: note
    };
  }
  const note = 'Orders under ' + moneyLabel(below) + ' ship at the ' + moneyLabel(small) + ' small-parcel rate.' + weightNote;
  return { amountCents: small, label: note, note: note };
}

function applies(rule, items) {
  const target = rule.appliesTo;
  if (!target) return true;
  return items.some((item) => {
    return Object.entries(target).every(([key, value]) => {
      if (key === 'shippingClass') return item.shipping && item.shipping.shippingClass === value;
      return item[key] === value;
    });
  });
}

function quoteShipping(items, destination) {
  const goods = (items || []).filter((item) => item && item.catalogue && item.shippable !== false);
  if (!goods.length) {
    return { status: 'not_required', amountCents: 0, currency: config.currency, strategy: 'none', placeholder: false, label: '', note: '' };
  }
  const country = String((destination && destination.country) || config.country || 'CA').trim().toUpperCase();
  if (country !== 'CA') {
    return {
      status: 'unavailable',
      amountCents: 0,
      currency: config.currency,
      strategy: 'none',
      placeholder: false,
      label: 'Canada only',
      note: 'Orders ship within Canada only.'
    };
  }

  const active = (config.rules || []).filter((rule) => rule.active && applies(rule, goods));
  const quoteRule = active.find((rule) => rule.customerPays === 'quote' || rule.customerPays === 'weight_size');
  if (quoteRule) {
    return {
      status: 'quote_required',
      amountCents: 0,
      currency: config.currency,
      strategy: quoteRule.customerPays,
      placeholder: false,
      label: quoteRule.label,
      note: quoteRule.customerPays === 'weight_size'
        ? 'Weight and size are stored on the product, but no rate card is configured. Request a shipping quote.'
        : quoteRule.description
    };
  }

  const perItem = active.find((rule) => rule.customerPays === 'per_item');
  if (perItem) {
    const amountCents = goods.reduce((sum, item) => {
      const each = Number(item.shipping && item.shipping.perItemCents);
      const rate = Number.isInteger(each) ? each : Number(perItem.amountCents) || 0;
      return sum + rate * (Number(item.quantity) || 1);
    }, 0);
    return {
      status: 'priced',
      amountCents,
      currency: config.currency,
      strategy: 'per_item',
      placeholder: false,
      label: perItem.label,
      note: perItem.description
    };
  }

  const flat = active.find((rule) => rule.customerPays === 'flat_per_order');
  if (flat) {
    const tier = flatPassThrough(flat, items, goods);
    return {
      status: 'priced',
      amountCents: tier.amountCents,
      currency: config.currency,
      strategy: 'flat_per_order',
      placeholder: Boolean(flat.placeholder),
      label: tier.label,
      note: tier.note
    };
  }

  const free = active.find((rule) => rule.customerPays === 'free');
  if (free) {
    return {
      status: 'priced',
      amountCents: 0,
      currency: config.currency,
      strategy: 'free',
      placeholder: false,
      label: free.label,
      note: free.description || 'Shipping is included. The business absorbs the carrier cost.',
      absorbedByBusiness: true
    };
  }

  return {
    status: 'quote_required',
    amountCents: 0,
    currency: config.currency,
    strategy: 'none',
    placeholder: false,
    label: 'Shipping quote required',
    note: 'No active shipping rule matched this order.'
  };
}

if (typeof module !== 'undefined') module.exports = { quoteShipping };
