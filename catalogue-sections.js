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
  'gloves & ppe': true,
  'bandages & tape': true,
  'burn products & accessories': true,
  'burn first aid & accessories': true,
  'compress bandages': true,
  'cpr': true,
  'cpr prompt': true,
  'cpr manikins': true,
  'manikins & supplies': true,
  'miscellaneous': true,
  'dental office supplies': true,
  'wheelchairs & evacuation chairs': true,
  'stryker': true,
  'physio aed': true,
  'all prestan': true,
  'aeds': true,
  'aed trainers': true,
  'training supplies': true,
  'replacement parts': true,
  'aed cabinets & accessories': true,
  'other safety supplies': true,
  'fire safety': true,
  'first aid room & clinic supplies': true,
  'emergency preparedness & rescue': true,
  'biohazard & infection control': true
};

var SHOP_CATEGORIES = [
  { slug: 'aeds', label: 'AEDs' },
  { slug: 'aed-pads-batteries', label: 'AED Pads & Batteries' },
  { slug: 'aed-cabinets-accessories', label: 'AED Cabinets & Accessories' },
  { slug: 'first-aid-kits-refills', label: 'First Aid Kits & Refills' },
  { slug: 'first-aid-supplies', label: 'First Aid Supplies' },
  { slug: 'burn-first-aid-accessories', label: 'Burn First Aid & Accessories' },
  { slug: 'gloves-ppe', label: 'Gloves & PPE' },
  { slug: 'cpr-manikins', label: 'CPR Manikins' },
  { slug: 'aed-trainers', label: 'AED Trainers' },
  { slug: 'training-supplies', label: 'Training Supplies' },
  { slug: 'replacement-parts', label: 'Replacement Parts' },
  { slug: 'wheelchairs-evacuation-chairs', label: 'Wheelchairs & Evacuation Chairs' },
  { slug: 'dental-office-supplies', label: 'Dental Office Supplies' },
  { slug: 'fire-safety', label: 'Fire Safety' },
  { slug: 'first-aid-room-clinic-supplies', label: 'First Aid Room & Clinic Supplies' },
  { slug: 'emergency-preparedness-rescue', label: 'Emergency Preparedness & Rescue' },
  { slug: 'biohazard-infection-control', label: 'Biohazard & Infection Control' }
];

var SHOP_SLUG_ALIASES = {
  'aed devices': 'aeds',
  'aed sales': 'aeds',
  aeds: 'aeds',
  'aed pads & batteries': 'aed-pads-batteries',
  'aed accessories': 'aed-cabinets-accessories',
  'aed cabinets & accessories': 'aed-cabinets-accessories',
  'first aid kits': 'first-aid-kits-refills',
  'first aid kits & refills': 'first-aid-kits-refills',
  'first aid supplies': 'first-aid-supplies',
  'bandages & tape': 'first-aid-supplies',
  'compress bandages': 'first-aid-supplies',
  miscellaneous: 'other-safety-supplies',
  'fire safety': 'fire-safety',
  'first aid room & clinic supplies': 'first-aid-room-clinic-supplies',
  'emergency preparedness & rescue': 'emergency-preparedness-rescue',
  'biohazard & infection control': 'biohazard-infection-control',
  'burn products & accessories': 'burn-first-aid-accessories',
  'burn first aid & accessories': 'burn-first-aid-accessories',
  gloves: 'gloves-ppe',
  ppe: 'gloves-ppe',
  'gloves & ppe': 'gloves-ppe',
  'prestan manikins': 'cpr-manikins',
  'prestan training kits': 'cpr-manikins',
  'prestan equipment': 'cpr-manikins',
  'all prestan': 'cpr-manikins',
  'cpr manikins': 'cpr-manikins',
  'prestan aed trainers': 'aed-trainers',
  'prestan aed trainer parts': 'aed-trainers',
  'aed trainers': 'aed-trainers',
  'prestan bags & cases': 'training-supplies',
  'prestan lungs & face shields': 'training-supplies',
  'prestan face shields & masks': 'training-supplies',
  'training supplies': 'training-supplies',
  'prestan parts & replacements': 'replacement-parts',
  'replacement parts': 'replacement-parts',
  'wheelchairs & evacuation chairs': 'wheelchairs-evacuation-chairs',
  'dental office supplies': 'dental-office-supplies',
  'other safety supplies': 'other-safety-supplies',
  stryker: 'aeds',
  'physio aed': 'aed-trainers'
};

var SHOP_GROUP_SLUGS = {
  aeds: 'aeds',
  'aed-accessories': 'aed-pads-batteries',
  prestan: 'cpr-manikins',
  supplies: ''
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
    return ['aed devices', 'aed pads & batteries', 'aed accessories', 'aed sales', 'aeds', 'aed cabinets & accessories'].includes(categoryOf(product));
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
  shopCategories: SHOP_CATEGORIES,
  shopSlugForCategory(value) {
    var key = String(value || '').trim().toLowerCase();
    if (!key) return '';
    for (var i = 0; i < SHOP_CATEGORIES.length; i++) {
      if (SHOP_CATEGORIES[i].slug === key || SHOP_CATEGORIES[i].label.toLowerCase() === key) return SHOP_CATEGORIES[i].slug;
    }
    if (key === 'other-safety-supplies' || key === 'other safety supplies') return 'other-safety-supplies';
    return SHOP_SLUG_ALIASES[key] || '';
  },
  shopCategoryBySlug(slug) {
    var key = String(slug || '').trim().toLowerCase();
    for (var i = 0; i < SHOP_CATEGORIES.length; i++) {
      if (SHOP_CATEGORIES[i].slug === key) return SHOP_CATEGORIES[i];
    }
    return null;
  },
  shopSlugForGroup(group) {
    var key = String(group || '').trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(SHOP_GROUP_SLUGS, key)) return SHOP_GROUP_SLUGS[key];
    return CatalogueSections.shopSlugForCategory(key);
  },
  isAedDeviceProduct(product) {
    if (!product) return false;
    if (product.category_id === 'aed-devices' || product.installation_group === 'aed') return true;
    var category = categoryOf(product);
    return category === 'aeds' || category === 'aed devices' || category === 'aed sales' || category === 'stryker';
  },
  isEquipmentProduct(product) {
    if (CatalogueSections.isSupplierTrainingCourse(product)) return false;
    return CatalogueSections.isEquipmentCategory(product && product.category);
  },
  // Checkout adjustments stored as catalogue rows. They are not shop products.
  isInternalNonProduct(product) {
    const id = String(product && product.id || '');
    if (id === 'sos-web-deposit' || id === 'sos-web-travel' || id === 'sos-web-discount' || id === 'sos-web-commission') return true;
    if (id === 'deposit' || id === 'travel-expense' || id === 'discount-of-5' || id === 'commission-on-sale') return true;
    const name = String(product && product.name || '').trim().toLowerCase();
    const part = String(product && product.part_number || '').trim().toUpperCase();
    if (part === 'DEPOSIT' && name === 'deposit') return true;
    if (part === 'TRAVEL' && name === 'travel expense') return true;
    if (part === 'DISCOUNT' && name === 'discount of 5%') return true;
    if (part === 'COMMISSION' && name === 'commission on sale') return true;
    return false;
  },
  // Known out of stock only. Unknown, missing, and in-stock text do not match.
  // app.js cart() and quote-cart.js repeat this pattern where this object may be absent.
  knownOutOfStock(product) {
    var text = (String(product && product.inventory_status || '') + ' ' + String(product && product.stock_label || ''))
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return /\bout of stock\b|\bunavailable\b|\bsold out\b/.test(text);
  },
  productActionKind(product) {
    var ready = /soteria ready/i.test(String(product && product.category || '') + ' ' + String(product && product.name || ''));
    var discovery = !!product && (product.mode === 'inquiry_only' || product.mode === 'discovery_call');
    var priced = !!product && product.price_verified === true && Number(product.amount) > 0 && !product.contact_for_pricing;
    var redCross = CatalogueSections.isRedCrossCourse(product);
    var blocked = CatalogueSections.knownOutOfStock(product);
    if (redCross) return !discovery && priced && product.mode === 'buy_now' && !blocked ? 'cart' : 'quote';
    var heldCourse = CatalogueSections.isTrainingProduct(product) || CatalogueSections.isSupplierTrainingCourse(product);
    if (heldCourse) return discovery ? 'discovery' : 'quote';
    if (!ready && !discovery && priced && !blocked) return 'cart';
    if (discovery) return 'discovery';
    return 'quote';
  },
  DESCRIPTION_FOLD: 240,
  imageBox(product) {
    var width = Number(product && product.image_width);
    var height = Number(product && product.image_height);
    if (!Number.isInteger(width) || width < 1) width = 640;
    if (!Number.isInteger(height) || height < 1) height = 480;
    return { width: width, height: height };
  },
  productImageMarkup(product, esc) {
    var encode = esc || function (value) { return String(value || ''); };
    var kind = product && product.image_placeholder || '';
    var src = product && product.image || '';
    if (!src) {
      src = '/assets/placeholders/default.svg';
      kind = kind || 'default';
    }
    var alt = kind ? ((product && (product.image_alt || product.name)) || 'Product') + ' placeholder' : (product && (product.name || 'Product'));
    var mark = kind ? ' data-image-placeholder="' + encode(kind) + '"' : '';
    var box = CatalogueSections.imageBox(product);
    return '<img class="product-image' + (kind ? ' is-placeholder' : '') + '" loading="lazy" src="' + encode(src) + '" alt="' + encode(alt) + '" width="' + box.width + '" height="' + box.height + '"' + mark + '>';
  },
  productSectionCrumb(product) {
    var category = String(product && product.category || '').trim().toLowerCase();
    var id = String(product && product.id || '');
    var tag = String(product && product.tag || '').trim().toLowerCase();
    if (tag === 'canadian red cross' || id.indexOf('crc-online-') === 0 || category === 'online courses') {
      return { href: '/online-courses', label: 'Online Courses' };
    }
    if (category === 'first aid training' || id.indexOf('soteria-training-') === 0 || (product && product.training_source)) {
      return { href: '/courses', label: 'Training' };
    }
    return { href: '/shop', label: 'Shop' };
  },
  productBreadcrumbMarkup(product, esc) {
    var encode = esc || function (value) { return String(value || ''); };
    var section = CatalogueSections.productSectionCrumb(product);
    var category = String(product && product.category || '').trim();
    var name = String(product && product.name || '').trim() || 'Product';
    var categorySlug = section.href === '/shop' ? CatalogueSections.shopSlugForCategory(category) : '';
    var categoryHref = section.href === '/shop' && category ? '/shop?category=' + encodeURIComponent(categorySlug || category) : section.href;
    var categoryCrumb = category && category.toLowerCase() !== section.label.toLowerCase()
      ? '<a href="' + categoryHref + '" data-link>' + encode(category) + '</a>'
      : '';
    return '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/" data-link>Home</a><a href="' + section.href + '" data-link>' + encode(section.label) + '</a>' + categoryCrumb + '<span aria-current="page">' + encode(name) + '</span></nav>';
  },
  productSpecsMarkup(product, esc) {
    var encode = esc || function (value) { return String(value || ''); };
    var specs = Array.isArray(product && product.specs) ? product.specs : [];
    var items = [];
    for (var i = 0; i < specs.length; i++) {
      var text = String(specs[i] || '').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      text = text
        .replace(/SOS Emergency Response Technologies/gi, '')
        .replace(/\bSOS Technologies\b/gi, '')
        .replace(/https?:\/\/(?:www\.)?sostor\.com\S*/gi, '')
        .replace(/\bsostor\.com\b/gi, '')
        .replace(/\bsostor\b/gi, '')
        .replace(/supplied through/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      if (text) items.push('<li>' + encode(text) + '</li>');
    }
    if (!items.length) return '';
    return '<section class="product-specs"><h2>Specifications</h2><ul>' + items.join('') + '</ul></section>';
  },
  courseImageMarkup(product, esc) {
    if (CatalogueSections.isTrainingProduct(product) || CatalogueSections.isRedCrossCourse(product)) return '';
    return CatalogueSections.productImageMarkup(product, esc);
  },
  courseDetailsMarkup(product, esc) {
    var encode = esc || function (value) { return String(value || ''); };
    if (!product || CatalogueSections.isTrainingProduct(product)) return '';
    var audience = String(product.audience || '').replace(/\s+/g, ' ').trim();
    if (!audience) return '';
    return '<p><strong>Who it\'s for:</strong> ' + encode(audience) + '</p>';
  },
  productDescriptionMarkup(product, esc, compact) {
    var encode = esc || function (value) { return String(value || ''); };
    var text = String(product && product.description || '').trim();
    if (CatalogueSections.isTrainingProduct(product) || CatalogueSections.isRedCrossCourse(product) || text.length <= CatalogueSections.DESCRIPTION_FOLD) return '<p>' + encode(text) + '</p>';
    var lead = text.slice(0, 160).replace(/\s+\S*$/, '');
    return '<p>' + encode(lead) + '…</p><details class="product-contents' + (compact ? ' compact' : '') + '"><summary>What\'s inside</summary><p>' + encode(text) + '</p></details>';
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
