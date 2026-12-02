// Free in-person installation is offered only when the postal code starts with N.
// Trim spaces and ignore letter case. Province is not part of this check.
var InstallationEligibility = (function () {
  var eligibleCopy = 'Free installation by Soteria for postal codes starting with N (Southwestern Ontario)';
  var ineligibleCopy = "Shipping only: installation isn't available outside postal codes starting with N";

  function normalizePostal(value) {
    return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function installationEligible(postal) {
    var code = normalizePostal(postal);
    if (!/^[ABCEGHJ-NPRSTVXY]/.test(code)) return false;
    return code.charAt(0) === 'N';
  }

  function postalFsa(postal) {
    return normalizePostal(postal).slice(0, 3);
  }

  var api = { normalizePostal: normalizePostal, installationEligible: installationEligible, postalFsa: postalFsa, eligibleCopy: eligibleCopy, ineligibleCopy: ineligibleCopy };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
