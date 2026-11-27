/**
 * Optional AED installation at checkout.
 *
 * Eligibility is only the postal code: installationEligible() in
 * installation-eligibility.js. A Canadian postal code that starts with N,
 * after trimming and ignoring case, is free in-person installation.
 * Any other code is shipping only.
 *
 * The shipping charge for each choice lives in config/shipping.js fulfilment.
 * AED installation itself is $0. First aid kit installation stays off.
 */

module.exports = {
  offers: {
    aed: {
      enabled: true,
      priceCents: 0,
      label: 'Free in-person installation by Soteria (we deliver and install)',
      description: 'Free installation by Soteria for postal codes starting with N (Southwestern Ontario). AED pad serial numbers are recorded on site at installation.'
    },
    first_aid_kit: {
      enabled: false,
      priceCents: null,
      label: 'First aid kit installation',
      description: ''
    }
  }
};
