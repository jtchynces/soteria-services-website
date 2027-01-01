// Public details for JSON-LD. Josh can fill the empty values in this one file.
// A matching environment variable overrides the file during the static build.
// The published company telephone is stamped in lib/structured-data.js.
// An arbitrary profile telephone is not copied into JSON-LD.
var SoteriaBusinessDefaults = {
  email: 'josh@soteriaservices.net',
  googleBusinessProfileUrl: '',
  streetAddress: '',
  postalCode: '',
  sameAs: [
    'https://www.linkedin.com/company/soteria-services',
    'https://www.facebook.com/p/Soteria-Services-61587248365823/'
  ]
};

var SoteriaBusiness = Object.assign(
  {},
  SoteriaBusinessDefaults,
  (typeof SoteriaBusinessOverrides === 'object' && SoteriaBusinessOverrides) ? SoteriaBusinessOverrides : {}
);

if (typeof module !== 'undefined' && module.exports) module.exports = SoteriaBusinessDefaults;
