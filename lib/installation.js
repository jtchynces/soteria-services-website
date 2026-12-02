const rules = require('../config/installation');
const shippingConfig = require('../config/shipping');
const { installationEligible, normalizePostal, postalFsa, eligibleCopy, ineligibleCopy } = require('../installation-eligibility');

function offerIfConfigured(offer, group) {
  if (!offer || offer.enabled !== true) return null;
  if (offer.priceCents === null || offer.priceCents === undefined || !Number.isInteger(Number(offer.priceCents)) || Number(offer.priceCents) < 0) return null;
  return {
    available: true,
    group,
    priceCents: Number(offer.priceCents),
    label: offer.label,
    description: offer.description || '',
    currency: 'cad'
  };
}

function hasAed(products) {
  return (products || []).some((product) => product && product.installation_group === 'aed');
}

function quoteInstallation(products, address) {
  const unavailable = { available: false, priceCents: null, label: '', description: '', currency: 'cad', group: '' };
  const postal = address && (address.postal || address.postalCode);
  if (!installationEligible(postal)) return unavailable;
  if (hasAed(products)) return offerIfConfigured(rules.offers.aed, 'aed') || unavailable;
  if ((products || []).some((product) => product && product.installation_group === 'first_aid_kit')) {
    return offerIfConfigured(rules.offers.first_aid_kit, 'first_aid_kit') || unavailable;
  }
  return unavailable;
}

function shipRateCents() {
  return Number(shippingConfig.fulfilment.ship.shippingCents) || 0;
}

function installShippingCents() {
  return Number(shippingConfig.fulfilment.install.shippingCents) || 0;
}

function resolveFulfilment(products, input) {
  const body = input || {};
  const postal = body.postal || body.postalCode || '';
  const eligible = installationEligible(postal);
  const wantsInstall = body.fulfilment === 'install' || body.installationRequested === true;
  const aed = hasAed(products);
  if (wantsInstall && (!eligible || !aed)) {
    return { rejected: true, error: 'Installation is not available for this postal code.' };
  }
  if (wantsInstall) {
    return {
      rejected: false,
      choice: 'install',
      eligible: true,
      shippingCents: installShippingCents(),
      installationCents: 0,
      label: shippingConfig.fulfilment.install.label,
      placeholder: false
    };
  }
  return {
    rejected: false,
    choice: 'ship',
    eligible,
    shippingCents: aed || (products || []).some((product) => product && product.shippable !== false && product.catalogue) ? shipRateCents() : 0,
    installationCents: 0,
    label: shippingConfig.fulfilment.ship.label,
    placeholder: true
  };
}

const REVIEW_FLAG = 'installation requested but address not eligible, review';

function reviewFulfilment(requestedInstall, stripePostal) {
  const eligible = installationEligible(stripePostal);
  const fsa = postalFsa(stripePostal);
  if (requestedInstall && !eligible) {
    return {
      markedYes: false,
      line: 'Fulfilment: Shipped',
      flag: REVIEW_FLAG
    };
  }
  if (requestedInstall && eligible) {
    return {
      markedYes: true,
      line: 'Fulfilment: Free in-person installation (postal code ' + fsa + ')',
      flag: ''
    };
  }
  return { markedYes: false, line: 'Fulfilment: Shipped', flag: '' };
}

function publicInstallationConfig() {
  const aed = rules.offers.aed;
  const kit = rules.offers.first_aid_kit;
  return {
    eligibleCopy,
    ineligibleCopy,
    fulfilment: shippingConfig.fulfilment,
    aed: {
      enabled: Boolean(aed && aed.enabled && aed.priceCents !== null && aed.priceCents !== undefined),
      priceCents: aed && Number.isInteger(aed.priceCents) ? aed.priceCents : null,
      label: aed ? aed.label : '',
      description: aed ? aed.description : ''
    },
    firstAidKit: {
      enabled: Boolean(kit && kit.enabled && kit.priceCents !== null && kit.priceCents !== undefined)
    }
  };
}

function stripeShippingPostal(session) {
  const shipping = (session && (session.shipping_details || (session.collected_information && session.collected_information.shipping_details))) || {};
  const address = shipping.address || {};
  return address.postal_code || address.postalCode || '';
}

function checkoutReview(session) {
  const metadata = (session && session.metadata) || {};
  const requested = metadata.fulfilment === 'install' || metadata.installation_requested === 'yes';
  return reviewFulfilment(requested, stripeShippingPostal(session));
}

module.exports = {
  quoteInstallation,
  resolveFulfilment,
  reviewFulfilment,
  installationEligible,
  normalizePostal,
  postalFsa,
  publicInstallationConfig,
  stripeShippingPostal,
  checkoutReview,
  REVIEW_FLAG
};
