function categoryOf(product) {
  return String(product && product.category || '').trim().toLowerCase();
}

function tagOf(product) {
  return String(product && product.tag || '').trim().toLowerCase();
}

var SUPPLIER_TRAINING_IDS = {
  'sos-web-ert': true,
  'sos-web-whmis': true,
  'sos-web-sfarec': true,
  'sos-web-on-line': true,
  'sos-web-fr': true,
  'sos-web-fire': true,
  'sos-web-emr': true,
  'sos-web-efa': true,
  'sos-web-cpr': true,
  'sos-web-280-sv-s21bls': true
};

var EQUIPMENT_CATEGORIES = {
  'first aid kits': true,
  'first aid kits & refills': true,
  'first aid supplies': true,
  'workplace first aid supplies': true,
  'workplace safety': true,
  'workplace safety equipment': true,
  'ppe': true,
  'gloves': true,
  'bandages & tape': true,
  'burn products & accessories': true,
  'compress bandages': true,
  'cpr': true,
  'cpr prompt': true,
  'manikins & supplies': true,
  'miscellaneous': true,
  'dental office supplies': true,
  'wheelchairs & evacuation chairs': true,
  'stryker': true,
  'physio aed': true,
  'all prestan': true
};

var CatalogueSections = {
  isSupplierTrainingCourse(product) {
    const tag = tagOf(product);
    if (tag === 'sos' || tag === '[sos]') return true;
    return !!SUPPLIER_TRAINING_IDS[String(product && product.id || '')];
  },
  isRedCrossCourse(product) {
    if (tagOf(product) === 'canadian red cross') return true;
    return String(product && product.id || '').indexOf('crc-online-') === 0;
  },
  isAedPageProduct(product) {
    if (CatalogueSections.isSupplierTrainingCourse(product)) return false;
    return ['aed devices', 'aed pads & batteries', 'aed accessories', 'aed sales'].includes(categoryOf(product));
  },
  isTrainingProduct(product) {
    if (!product || product.training_suppressed) return false;
    if (String(product.id || '') === 'first-aid-training-seat') return false;
    if (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product)) return false;
    return categoryOf(product) === 'first aid training';
  },
  isEquipmentCategory(category) {
    const value = String(category || '').trim().toLowerCase();
    return /^prestan\b/i.test(value) || !!EQUIPMENT_CATEGORIES[value];
  },
  isEquipmentProduct(product) {
    if (CatalogueSections.isSupplierTrainingCourse(product)) return false;
    return CatalogueSections.isEquipmentCategory(product && product.category);
  },
  productActionKind(product) {
    var ready = /soteria ready/i.test(String(product && product.category || '') + ' ' + String(product && product.name || ''));
    var discovery = !!product && (product.mode === 'inquiry_only' || product.mode === 'discovery_call');
    var priced = !!product && product.price_verified === true && Number(product.amount) > 0 && !product.contact_for_pricing;
    if (!ready && !discovery && priced) return 'cart';
    if (discovery) return 'discovery';
    return 'quote';
  },
  productAction(product, esc, quoteUrl) {
    var encode = esc || function (value) { return String(value || ''); };
    var hrefFor = quoteUrl || function (item) { return '/request-quote?product=' + encodeURIComponent(item && item.id || ''); };
    var kind = CatalogueSections.productActionKind(product);
    if (kind === 'cart') return '<button class="btn" type="button" data-quote-add="' + encode(product.id) + '">Add to Cart</button>';
    if (kind === 'discovery') return '<a class="btn" href="' + hrefFor(product) + '" data-link>Book a Discovery Call</a>';
    return '<a class="btn" href="' + hrefFor(product) + '" data-link>Request a Quote</a>';
  }
};

if (typeof module !== 'undefined') module.exports = CatalogueSections;
