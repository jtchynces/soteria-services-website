/**
 * Shipping rules for catalogue orders.
 *
 * The active flat rule is tiered by item subtotal. A priced order under
 * $20 CAD uses the small-parcel rate. An order of $20 or more keeps the
 * $19.99 SOS pass-through, and so does a shipment with no priced subtotal.
 * Items without a recorded weight use that same subtotal tier: they do not
 * get a separate weight-based flat price. On an order of $20 or more the
 * shopper-facing note states the subtotal rule before the missing-weight note.
 * Canada Post live rates still replace this flat charge when a parcel has
 * weight, dimensions, and a destination.
 *
 * Each rule can apply to a product or a category and use one of these
 * customerPays values:
 * - free: the customer is not charged. The business absorbs the carrier cost.
 * - flat_per_order: one amount for the whole order.
 * - per_item: an amount times quantity, from the rule or from product.shipping.perItemCents.
 * - weight_size: uses product.shipping weight and dimensions (Prestan records include both).
 *   No rate card is configured, so activating this asks for a shipping quote instead of inventing a price.
 * - quote: large or unusual items skip instant checkout and request a shipping quote.
 *
 * Only rules with active: true are used. The placeholder below is the only active rule.
 * Switch rules by editing this file. Checkout reads it on the server.
 */

var ShippingConfig = (function () {
const fulfilment = {
  install: {
    id: 'install',
    label: 'Free in-person installation by Soteria (we deliver and install)',
    shippingCents: 0
  },
  ship: {
    id: 'ship',
    label: 'Ship it to my address',
    shippingCents: 1999,
    smallOrderCents: 599,
    smallOrderBelowCents: 2000
  }
};

return {
  country: 'CA',
  currency: 'cad',
  fulfilment: fulfilment,
  rules: [
    {
      id: 'placeholder-flat-per-order',
      active: true,
      placeholder: true,
      customerPays: 'flat_per_order',
      amountCents: fulfilment.ship.shippingCents,
      smallOrderCents: fulfilment.ship.smallOrderCents,
      smallOrderBelowCents: fulfilment.ship.smallOrderBelowCents,
      label: 'Canada shipping (placeholder flat rate)',
      description: 'Orders of $20 or more ship at the standard $19.99 SOS rate. Orders under $20 ship at the $5.99 small-parcel rate. Items without a recorded weight use the rate for that subtotal. Shipping and Ontario HST are included in the cart total and charged at checkout.'
    },
    {
      id: 'example-aed-free-to-customer',
      active: false,
      appliesTo: { installation_group: 'aed' },
      customerPays: 'free',
      absorbedByBusiness: true,
      label: 'AED shipping included',
      description: 'Example only. Free shipping to the customer, with the carrier cost absorbed by the business.'
    },
    {
      id: 'example-per-item',
      active: false,
      appliesTo: { category_id: 'prestan-parts' },
      customerPays: 'per_item',
      amountCents: 0,
      label: 'Per-item shipping',
      description: 'Example only. Set amountCents, or set product.shipping.perItemCents, before activating.'
    },
    {
      id: 'example-prestan-weight-size',
      active: false,
      appliesTo: { catalogue: 'prestan' },
      customerPays: 'weight_size',
      label: 'Weight and size shipping',
      description: 'Example only. Uses the weight and dimensions stored on the product. No rate card is configured, so checkout asks for a shipping quote.'
    },
    {
      id: 'example-large-item-quote',
      active: false,
      appliesTo: { shippingClass: 'bulky' },
      customerPays: 'quote',
      label: 'Shipping quote required',
      description: 'Example only. Set product.shipping.shippingClass to "bulky" and activate this rule to block instant checkout.'
    }
  ]
};
})();
if (typeof module !== 'undefined') module.exports = ShippingConfig;
