// Public details for JSON-LD. Josh can fill the empty values in this one file.
// A matching environment variable overrides the file during the static build.
// Telephone is intentionally absent: the marketing site does not publish a phone number.
var SoteriaBusinessDefaults = {
  email: 'josh@soteriaservices.net',
  googleBusinessProfileUrl: '',
  streetAddress: '',
  postalCode: '',
  sameAs: []
};

var SoteriaBusiness = Object.assign(
  {},
  SoteriaBusinessDefaults,
  (typeof SoteriaBusinessOverrides === 'object' && SoteriaBusinessOverrides) ? SoteriaBusinessOverrides : {}
);

if (typeof module !== 'undefined' && module.exports) module.exports = SoteriaBusinessDefaults;
