// Public address helper. The Canada Post developer key never belongs here.
var AddressComplete = (function () {
  function scriptUrl(key) {
    var value = String(key || '').trim();
    if (!value) return '';
    return 'https://ws1.postescanada-canadapost.ca/js/addresscomplete-2.30.min.js?key=' + encodeURIComponent(value);
  }

  function canadianPostal(value) {
    return /^[ABCEGHJ-NPRSTVXY]\d[A-Z]\d[A-Z]\d$/.test(String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
  }

  var api = { scriptUrl: scriptUrl, canadianPostal: canadianPostal };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
