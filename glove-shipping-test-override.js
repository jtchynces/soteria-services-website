/**
 * TEMPORARY LIVE-CHECKOUT TEST OVERRIDE
 *
 * Lets the owner place one live test order of "Pair Cotton Knit Gloves w/Dots"
 * (`sos-web-ctglove`) without the $19.99 flat-rate shipping charge.
 *
 * $0 shipping applies only when every item in the order is that product.
 * Any other product, and any cart that mixes the gloves with another item,
 * keeps the normal shipping calculation (the $19.99 flat rate when Canada
 * Post does not return a rate). HST is then charged only on the gloves:
 * 1 x $0.50 + $0.07 HST = $0.57 CAD, and HST on shipping is $0.
 *
 * Revert this in one commit after the test order by deleting this file and
 * the call sites marked "TEMPORARY LIVE-CHECKOUT TEST OVERRIDE":
 *   - lib/shipping.js
 *   - lib/canada-post.js
 *   - lib/commerce.js
 *   - quote-cart.js
 *   - index.html (the script tag)
 *   - server.js (the publicFiles entry)
 *   - scripts/deploy-assets.js (the rootFiles entry)
 *   - scripts/validate-build.js (the syntax-check entry)
 *   - scripts/test-glove-shipping-override.js
 */

const TEST_PRODUCT_ID = 'sos-web-ctglove';

function itemId(item) {
  return String(item && (item.id || item.productId) || '');
}

function gloveOnlyOrder(items) {
  const list = Array.isArray(items) ? items.filter((item) => item && typeof item === 'object') : [];
  if (!list.length) return false;
  return list.every((item) => itemId(item) === TEST_PRODUCT_ID);
}

function zeroQuote(currency) {
  return {
    status: 'priced',
    amountCents: 0,
    currency: currency || 'cad',
    strategy: 'free',
    placeholder: false,
    label: 'Shipping',
    note: 'TEMPORARY LIVE-CHECKOUT TEST OVERRIDE: $0 shipping for an order of only Pair Cotton Knit Gloves w/Dots.',
    absorbedByBusiness: true,
    testOverride: true
  };
}

function zeroCharge() {
  return {
    source: 'test-override',
    quoteRequired: false,
    amountCents: 0,
    services: [{
      code: 'flat',
      name: 'Shipping',
      priceCents: 0,
      expectedDelivery: '',
      transitDays: ''
    }],
    fallbackReason: '',
    message: '',
    placeholder: false,
    serviceCode: 'flat',
    serviceName: 'Shipping',
    testOverride: true
  };
}

const GloveShippingTestOverride = { TEST_PRODUCT_ID, gloveOnlyOrder, zeroQuote, zeroCharge };

if (typeof module !== 'undefined' && module.exports) module.exports = GloveShippingTestOverride;
