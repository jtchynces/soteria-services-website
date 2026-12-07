const defaults = require('../config/business');

function clean(value) {
  return String(value == null ? '' : value).trim();
}

function sameAsList(value) {
  const source = Array.isArray(value) ? value : clean(value).split(',');
  return source.map(clean).filter(Boolean);
}

// Schema email stays the published business address. COMPANY_EMAIL is the
// operational contact default and is not copied into JSON-LD.
function loadBusinessProfile() {
  return {
    email: 'josh@soteriaservices.net',
    googleBusinessProfileUrl: clean(process.env.GOOGLE_BUSINESS_PROFILE_URL) || clean(defaults.googleBusinessProfileUrl),
    streetAddress: clean(process.env.COMPANY_STREET_ADDRESS) || clean(defaults.streetAddress),
    postalCode: clean(process.env.COMPANY_POSTAL_CODE) || clean(defaults.postalCode),
    sameAs: sameAsList(process.env.COMPANY_SAME_AS).concat(sameAsList(defaults.sameAs))
  };
}

module.exports = { loadBusinessProfile };
