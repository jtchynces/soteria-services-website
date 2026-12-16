// Canadian Red Cross course info sheets.
// Browser and Node. Match published courses by name or slug. Do not invent courses.
var CourseSheets = (function () {
  var LINK_TEXT = 'Download course info sheet (PDF)';
  var FILES = {
    oxygen: '/assets/course-sheets/oxygen-therapy.pdf',
    responder: '/assets/course-sheets/first-responder.pdf',
    emr: '/assets/course-sheets/emergency-medical-responder.pdf',
    bls: '/assets/course-sheets/basic-life-support.pdf',
    program: '/assets/course-sheets/first-aid-cpr-program.pdf'
  };

  function compact(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/\//g, ' ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function has(text, phrase) {
    return (' ' + text + ' ').indexOf(' ' + phrase + ' ') !== -1;
  }

  function fields(product) {
    var name = compact(product && product.name);
    var id = compact([product && product.id, product && product.slug].filter(Boolean).join(' '));
    return { name: name, id: id, rawId: String(product && product.id || '') };
  }

  function isCourseRecord(product) {
    if (!product || typeof product !== 'object') return false;
    var category = compact(product.category);
    if (category === 'cpr' || category === 'cpr prompt' || category === 'manikins and supplies') return false;
    if (product.training_source) return true;
    if (category.indexOf('training') !== -1 || category.indexOf('course') !== -1) return true;
    return String(product.id || '').indexOf('soteria-training-') === 0;
  }

  function isOxygen(name, id) {
    return has(name, 'oxygen therapy') || has(id, 'oxygen therapy') || has(name, 'oxygen and airways') || has(id, 'oxygen and airways');
  }

  function isEmr(name, id, rawId) {
    if (has(name, 'emergency medical responder') || has(id, 'emergency medical responder')) return true;
    if (name === 'emr' || id === 'emr' || has(id, 'soteria training emr')) return true;
    return /(^|-)emr$/.test(rawId);
  }

  function isFirstResponder(name, id) {
    if (has(name, 'emergency medical responder') || has(id, 'emergency medical responder')) return false;
    return has(name, 'first responder') || has(id, 'first responder');
  }

  function isBls(name, id) {
    if (has(name, 'basic life support') || has(id, 'basic life support')) return true;
    if (name === 'bls' || id === 'bls') return true;
    return /(^| )bls( |$)/.test(name) || /(^| )bls( |$)/.test(id);
  }

  function isFirstAidProgram(name, id) {
    var phrases = [
      'standard first aid',
      'emergency first aid',
      'basic first aid',
      'intermediate first aid',
      'blended first aid',
      'basic emergency first aid',
      'intermediate standard first aid'
    ];
    for (var i = 0; i < phrases.length; i++) {
      if (has(name, phrases[i]) || has(id, phrases[i])) return true;
    }
    return false;
  }

  function isStandaloneCpr(name, id) {
    var exact = {
      cpr: true,
      'cpr aed': true,
      'cpr and aed': true,
      'cpr c': true,
      'cpr level c': true,
      'cpr aed level c': true,
      'basic cpr': true,
      'emergency cpr': true,
      'cpr aed training': true,
      'cpr and aed training': true,
      'cpr hcp': true,
      'cpr for health care providers': true
    };
    if (exact[name] || exact[id]) return true;
    return /^cpr( and aed| aed| level c| c)?$/.test(name);
  }

  function sheetFor(product) {
    if (!isCourseRecord(product)) return '';
    var data = fields(product);
    if (isOxygen(data.name, data.id)) return FILES.oxygen;
    if (isEmr(data.name, data.id, data.rawId)) return FILES.emr;
    if (isFirstResponder(data.name, data.id)) return FILES.responder;
    if (isBls(data.name, data.id)) return FILES.bls;
    if (isFirstAidProgram(data.name, data.id) || isStandaloneCpr(data.name, data.id)) return FILES.program;
    return '';
  }

  function encodeAttr(value, esc) {
    if (typeof esc === 'function') return esc(value);
    return String(value || '').replace(/[&<>"']/g, function (mark) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[mark];
    });
  }

  function linkMarkup(href, esc) {
    if (!href) return '';
    return '<p class="course-sheet"><a href="' + encodeAttr(href, esc) + '" target="_blank" rel="noopener noreferrer">' + LINK_TEXT + '</a></p>';
  }

  function linkHtml(product, esc) {
    return linkMarkup(sheetFor(product), esc);
  }

  function programLinkHtml(esc) {
    return linkMarkup(FILES.program, esc);
  }

  return {
    LINK_TEXT: LINK_TEXT,
    FILES: FILES,
    sheetFor: sheetFor,
    linkHtml: linkHtml,
    programLinkHtml: programLinkHtml,
    programHref: FILES.program
  };
})();

if (typeof module !== 'undefined') module.exports = CourseSheets;
