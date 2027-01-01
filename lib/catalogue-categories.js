// Public category names.
// Incoming AED, Prestan, and supply labels are first folded to the catalogue
// labels, then mapped onto the shop categories used by /shop.

const SUPPLY_PRODUCT_TYPES = new Set([
  'Miscellaneous',
  'First Aid Supplies',
  'First Aid Kits & Refills',
  'Bandages & Tape',
  'Burn Products & Accessories',
  'CPR',
  'Gloves',
  'CPR Prompt',
  'Manikins & Supplies',
  'Dental Office Supplies',
  'Compress Bandages',
  'Physio AED',
  'Wheelchairs & Evacuation Chairs',
  'Stryker',
  'PPE'
]);

const CANONICAL_CASE = {
  'aed devices': 'AED Devices',
  'aed pads & batteries': 'AED Pads & Batteries',
  'aed accessories': 'AED Accessories',
  'prestan face shields & masks': 'Prestan Face Shields & Masks',
  'prestan parts & replacements': 'Prestan Parts & Replacements',
  'prestan bags & cases': 'Prestan Bags & Cases',
  'prestan aed trainer parts': 'Prestan AED Trainer Parts',
  'prestan aed trainers': 'Prestan AED Trainers',
  'prestan manikins': 'Prestan Manikins',
  'prestan lungs & face shields': 'Prestan Lungs & Face Shields',
  'prestan training kits': 'Prestan Training Kits',
  'supplier training courses (sos)': 'Training courses',
  'first aid training': 'First Aid Training',
  'online courses': 'Online Courses',
  'aed sales': 'AED Sales'
};

const PASSTHROUGH = new Set([
  'first aid training',
  'online courses',
  'aed sales',
  'aed devices',
  'aed pads & batteries',
  'aed accessories',
  'training materials',
  'event medical deposit',
  'consulting / readiness assessment deposit',
  'soteria pulse inquiry',
  'supplier training courses (sos)'
]);

const ALIASES = {
  'workplace safety': 'First Aid Supplies',
  'workplace safety equipment': 'First Aid Supplies',
  'workplace first aid supplies': 'First Aid Supplies',
  'workplace first aid supply': 'First Aid Supplies',
  'first aid supplies': 'First Aid Supplies',
  'first aid kits': 'First Aid Kits & Refills',
  'first aid kit': 'First Aid Kits & Refills',
  'first aid kits & refills': 'First Aid Kits & Refills',
  'first aid kits and refills': 'First Aid Kits & Refills',
  ppe: 'PPE',
  'personal protective equipment': 'PPE',
  'personal protective equipment (ppe)': 'PPE'
};

const PRESTAN_ALIASES = new Set(['all prestan', 'prestan equipment', 'prestan']);

const SUPPLIER_TRAINING_IDS = new Set([
  'sos-web-ert',
  'sos-web-whmis',
  'sos-web-sfarec',
  'sos-web-on-line',
  'sos-web-fr',
  'sos-web-fire',
  'sos-web-emr',
  'sos-web-efa',
  'sos-web-cpr',
  'sos-web-280-sv-s21bls'
]);

const COURSE_CATEGORIES = new Set([
  'online courses',
  'training courses',
  'first aid training',
  'training materials',
  'event medical deposit',
  'consulting / readiness assessment deposit',
  'soteria pulse inquiry'
]);

const SHOP_CATEGORIES = [
  { slug: 'aeds', label: 'AEDs', summary: 'AED devices and packages.' },
  { slug: 'aed-pads-batteries', label: 'AED Pads & Batteries', summary: 'Replacement pads, electrodes, and batteries for AEDs.' },
  { slug: 'aed-cabinets-accessories', label: 'AED Cabinets & Accessories', summary: 'Cabinets, signage, wall mounts, cases, and AED prep or ready kits.' },
  { slug: 'first-aid-kits-refills', label: 'First Aid Kits & Refills', summary: 'Workplace first aid kits, cabinets, and refill packs.' },
  { slug: 'first-aid-supplies', label: 'First Aid Supplies', summary: 'Bandages, dressings, instruments, and related first aid supplies.' },
  { slug: 'burn-first-aid-accessories', label: 'Burn First Aid & Accessories', summary: 'Burn dressings, gels, blankets, and burn kits.' },
  { slug: 'gloves-ppe', label: 'Gloves & PPE', summary: 'Gloves, masks, gowns, eyewear, and other personal protective equipment.' },
  { slug: 'cpr-manikins', label: 'CPR Manikins', summary: 'CPR training manikins and manikin training kits.' },
  { slug: 'aed-trainers', label: 'AED Trainers', summary: 'AED trainers and trainer parts.' },
  { slug: 'training-supplies', label: 'Training Supplies', summary: 'Face shields, lung bags, CPR masks, barriers, and manikin bags.' },
  { slug: 'replacement-parts', label: 'Replacement Parts', summary: 'Replacement parts for CPR manikins.' },
  { slug: 'wheelchairs-evacuation-chairs', label: 'Wheelchairs & Evacuation Chairs', summary: 'Wheelchairs, transport chairs, and evacuation chairs.' },
  { slug: 'dental-office-supplies', label: 'Dental Office Supplies', summary: 'Supplies for dental offices.' },
  { slug: 'fire-safety', label: 'Fire Safety', summary: 'Fire extinguishers, cabinets, brackets, and extinguisher signage.' },
  { slug: 'first-aid-room-clinic-supplies', label: 'First Aid Room & Clinic Supplies', summary: 'Exam-room furniture, linens, paper goods, and clinic fixtures.' },
  { slug: 'emergency-preparedness-rescue', label: 'Emergency Preparedness & Rescue', summary: 'Rescue tools, emergency rations, lighting, and traffic-control gear.' },
  { slug: 'biohazard-infection-control', label: 'Biohazard & Infection Control', summary: 'Biohazard bags, infectious waste supplies, and spill control.' }
];

const FALLBACK_SHOP_CATEGORY = { slug: 'other-safety-supplies', label: 'Other Safety Supplies', summary: 'Workplace safety items that sit outside the other shop categories.' };

const SHOP_LABELS = new Set(SHOP_CATEGORIES.map((item) => item.label));

const FIRST_AID_SUBCATEGORIES = [
  'Bandages & Dressings',
  'Tape',
  'Splints & Immobilization',
  'Instruments',
  'Cold & Hot Packs',
  'Eye & Skin Care',
  'Medications & Ointments',
  'Trauma & Bleeding Control'
];

const LEGACY_CATEGORY_SLUGS = {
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
  cpr: 'training-supplies',
  'cpr prompt': 'replacement-parts',
  'manikins & supplies': 'cpr-manikins',
  stryker: 'aeds',
  'physio aed': 'aed-trainers'
};

const LEGACY_GROUPS = {
  aeds: 'aeds',
  'aed-accessories': 'aed-pads-batteries',
  prestan: 'cpr-manikins',
  supplies: ''
};

function norm(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function nameKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAthleticUtilityBox(name) {
  const key = nameKey(name);
  return key.startsWith('athletic standard') && key.includes('utility box');
}

function prestanCategory(name, description) {
  const head = String(name || description || '').split(';')[0];
  const h = head.toLowerCase();
  if (h.includes('carry bag')) return 'Prestan Bags & Cases';
  if (/\btake2\b|family pack/.test(h)) return 'Prestan Training Kits';
  if (/aed trainer|ultratrainer/.test(h) && !/\bremote\b|language module|dongle|cable|replacement|\bstorage\b/.test(h)) {
    return 'Prestan AED Trainers';
  }
  const part = /lung|replacement|\bassembly\b|upgrade|\bclicker\b|\bmonitor\b|\bpiston\b|\bshirt\b|\baccessory\b|\bcable\b|skin replacement|torso skin|face skin|\bfoam\b|\bplate\b|\bframe\b|diaper|ear pin|ventilation/;
  if (/\bmanikins?\b/.test(h) && !part.test(h)) return 'Prestan Manikins';
  if (/lung|face-shield|face shield/.test(h)) return 'Prestan Lungs & Face Shields';
  if (/practice shield|rescue mask|face mask|adaptor|adapter/.test(h)) return 'Prestan Face Shields & Masks';
  if (/aed trainer|ultratrainer|training pad/.test(h)) return 'Prestan AED Trainer Parts';
  return 'Prestan Parts & Replacements';
}

function isSupplyBucket(key) {
  return PRESTAN_ALIASES.has(key) || Object.prototype.hasOwnProperty.call(ALIASES, key) || key === 'ppe';
}

function legacyCategory(product) {
  if (isAthleticUtilityBox(product && product.name)) return 'First Aid Kits & Refills';
  const id = String(product && product.id || '');
  const raw = String(product && product.category || '').trim();
  const key = norm(raw);
  if (SUPPLIER_TRAINING_IDS.has(id) || key === 'supplier training courses (sos)') return 'Training courses';
  if (PASSTHROUGH.has(key)) return CANONICAL_CASE[key] || raw;
  if (CANONICAL_CASE[key] && key.startsWith('prestan')) return CANONICAL_CASE[key];
  const type = String(product && product.product_type || '').trim();
  if (SUPPLY_PRODUCT_TYPES.has(type) && (isSupplyBucket(key) || !key || SUPPLY_PRODUCT_TYPES.has(raw))) return type;
  if (PRESTAN_ALIASES.has(key)) return prestanCategory(product && product.name, product && product.description);
  if (ALIASES[key]) return ALIASES[key];
  if (CANONICAL_CASE[key]) return CANONICAL_CASE[key];
  if (SUPPLY_PRODUCT_TYPES.has(raw)) return raw;
  return raw;
}

function blobOf(product) {
  return [product && product.name, product && product.description, product && product.brand, product && product.model, product && product.part_number]
    .map((value) => String(value || ''))
    .join(' ')
    .toLowerCase();
}

function nameOf(product) {
  return String(product && product.name || '').toLowerCase();
}

function isCourseCategory(category) {
  return COURSE_CATEGORIES.has(norm(category));
}

function isCourseLike(product, legacy) {
  if (isCourseCategory(legacy)) return true;
  const name = String(product && product.name || '').trim();
  if (/^(standard first aid training|training program|cpr training|emergency first aid training)$/i.test(name)) return true;
  if (/\b(manikin|shield|mask|shirt|pad|kit|lung|bag|trainer)\b/i.test(name)) return false;
  return /^(.*\b)?(course|training program|first aid training|recertification)\b/i.test(name) && !/\b(aed|cpr training manikin)\b/i.test(name);
}

function isAedTrainerPart(name, legacy) {
  if (legacy === 'Prestan AED Trainer Parts') return true;
  if (/carry bag/.test(name)) return false;
  return /trainer|ultratrainer/.test(name) && /\b(remote|language module|dongle|cable|replacement|storage|training pad|pad set|tray)\b/.test(name);
}

function isAedTrainer(name, legacy) {
  if (legacy === 'Prestan AED Trainers' || legacy === 'Physio AED') return true;
  if (/carry bag|instructor kit|manikin/.test(name)) return false;
  if (/lifepak\s*cr\+?\s*trainer|\baed trainers?\b|ultratrainer/.test(name)) return true;
  return false;
}

function isAedPadOrBattery(name, brand, legacy) {
  if (/training pad|kneeling pad/.test(name)) return false;
  if (legacy === 'AED Pads & Batteries') return true;
  const text = (name + ' ' + brand).toLowerCase();
  if (/coin cell|alkaline battery|battery acid/.test(text)) return false;
  if (/\b(pads?|electrodes?|padz|pad-pak|pad\/battery)\b/.test(text) && /(aed|defib|heartstart|zoll|philips|stryker|defibtech|heartsine|mediana|cardiac science|lifeline|powerheart|survivalink|onsite|frx)/.test(text)) return true;
  if (/\bbatter/.test(text) && /(aed|heartstart|zoll|philips|stryker|defibtech|heartsine|mediana|cardiac science|lifeline|powerheart|surepower|aviation battery|onsite|frx)/.test(text)) return true;
  if (/surepower|charger/.test(text) && /zoll|aed/.test(text)) return true;
  return false;
}

function isAedDevice(product, text, legacy) {
  if (legacy === 'AED Devices' || legacy === 'AED Sales') return true;
  if (legacy === 'Stryker' && /lp\s*1000|lifepak|defibrillat|\baed\b/.test(text)) return true;
  if (/\btrainer\b/.test(text)) return false;
  if (/\b(pads?|electrodes?|batter(?:y|ies)|cabinet|sign|case|bag|pouch|prep kit)\b/.test(nameOf(product) + ' ' + String(product && product.description || '').toLowerCase()) && !/\b(aed|defibrillator)\b/.test(nameOf(product))) return false;
  if (/monitor\/defibrillator|defibrillator/.test(text) && /zoll|stryker|physio|lifepak/.test(text)) return true;
  return /\b(defibrillator|aed)\b/.test(nameOf(product) + ' ' + String(product && product.model || '').toLowerCase()) && /(zoll|philips|heartstart|defibtech|stryker|mediana|heartsine|cardiac science|lifepak|lifeline|powerheart)/.test(text);
}

function isAedAccessory(text, legacy) {
  if (/carry bag/.test(text) && /trainer/.test(text)) return false;
  if (legacy === 'AED Accessories') return true;
  if (/fire extinguisher/.test(text)) return false;
  if (/(aed|defib).{0,40}(cabinet|sign|wall mount|bracket|case|bag|prep kit|ready kit|rescue kit)/.test(text)) return true;
  if (/(cabinet|sign|wall mount|bracket|carry case|carry bag|prep kit|ready kit).{0,40}(aed|defib)/.test(text)) return true;
  if (/carry bag/.test(text) && /trainer/.test(text)) return false;
  if (/zoll 3 soft carry case|hearton a16 carry bag|soft carry case|battery in this convenient pouch|battery pouch/.test(text) && /(aed|zoll|philips|defib|heartstart|lifeline|stryker|mediana)/.test(text)) return true;
  return false;
}

function isBurn(name, legacy) {
  if (legacy === 'Burn Products & Accessories') return true;
  return /water-?jel|burnfree|burn dressing|burn sheet|burn kit|burn pad|2nd skin|second skin|bactigras|jelonet|burn blanket|polysporin burn|fire blanket/.test(name);
}

function isDental(text, legacy) {
  if (legacy === 'Dental Office Supplies' && /dental|tooth|oral/.test(text)) return true;
  return /\bdental\b/.test(text);
}

function isWheelchair(text, legacy) {
  if (legacy === 'Wheelchairs & Evacuation Chairs') return true;
  return /wheelchair|evacuation chair|transport chair|glider chair|emergency safety chair/.test(text);
}

function isGloveOrPpe(text, legacy, name) {
  if (legacy === 'Gloves' || legacy === 'PPE') return true;
  if (/\bgloves?\b|finger cots?|glove holder/.test(name)) return true;
  if (/n95|kn95|face masks?|3 ply mask|surgical mask|isolation gown|shoe covers?|safety glasses|goggles|hard hat|earplug|ear plug|earmuff|headband, nrr|safety vest|traffic vest|reflective vest|toe caps?|half silicon mask|neoprene apron|lens clean|lens tissue|anti-fog|cotton sleeves/.test(name)) return true;
  if (/face shield, (full|3\/4)/.test(name)) return true;
  return false;
}

function isManikin(text, legacy, name) {
  if (/skeleton/.test(name)) return false;
  if (legacy === 'Prestan Manikins' || legacy === 'Prestan Training Kits') return true;
  if (/instructor kit/.test(name)) return true;
  if (/\b(replacement|lung bags?|filters? & lungs|head pack|torso assembly|face skin|torso skin|piston|training shirt|upgrade kit)\b/.test(name)) return false;
  if (/diversity kit|training manikin/.test(name) && /manikin/.test(name)) return true;
  return /\bmanikins?\b|qcpr|little anne|little junior|little baby|take2|family pack|susie\/simon/.test(name) && !/bag for manikin/.test(name);
}

function isReplacementPart(text, legacy, name) {
  if (/diversity kit|training manikin|\bmanikins?\b/.test(name) && !/replacement|assembly|skin|shirt|clicker for|lung|upgrade kit/.test(name)) return false;
  if (legacy === 'Prestan Parts & Replacements' || legacy === 'CPR Prompt') return true;
  if (legacy === 'Manikins & Supplies' && /lung|filter/.test(name)) return true;
  if (/filters? & lungs|lung bags for actar|torso assembly|head assembly|compression assembly|head pack|clicker|manikin upgrade|upgrade kit|training shirt|a\/c body|extra a\/c head/.test(name)) return true;
  return false;
}

function isTrainingSupply(text, legacy, name) {
  if (['Prestan Bags & Cases', 'Prestan Lungs & Face Shields', 'Prestan Face Shields & Masks'].includes(legacy)) return true;
  if (/bag for manikin|carry bag for prestan|cpr barrier|cpr shield|cpr mask|cpr training face mask|pocket mask|faceshield with|rescue mask|practice shield|lung bag|training shield|infant cpr mask|1-way filter for cpr|home learning system/.test(name)) return true;
  if (legacy === 'CPR' && /mask|shield|barrier|filter|bag|board|prompt|resq/.test(name)) return true;
  return false;
}

function isKit(text, legacy, name) {
  if (legacy === 'First Aid Kits & Refills') return true;
  if (isAthleticUtilityBox(name)) return true;
  if (/first aid cabinet|1st aid cabinet|metal cabinet|steel cabinet|cabinet without lock/.test(name) && !/fire|instrument|extinguisher/.test(name)) return true;
  if (/\b(first aid kit|refill kit|csa type|regulation \d|unitized|office kit|sports deluxe)\b/.test(name)) return true;
  return false;
}

function firstAidSubcategory(product) {
  const name = nameOf(product);
  const text = blobOf(product);
  if (/tourniquet|hemostatic|combat application|pressure bandage|israeli bandage|bleed/.test(name)) return 'Trauma & Bleeding Control';
  if (/cold pack|hot pack|ice pack|cold\/hot|instant cold|instant hot|hand warmer/.test(name)) return 'Cold & Hot Packs';
  if (/\btape\b/.test(name) && !/barricade|caution/.test(name)) return 'Tape';
  if (/splint|immobil|collar|stifneck|traction|finger splint|head immobil/.test(name) && !/splinter/.test(name)) return 'Splints & Immobilization';
  if (/eye wash|eyewash|eye wash|eye\/skin|eye dressing|eye pad|tears naturale|visine|lens|irrigat/.test(name) || /eye wash|eyewash/.test(text)) return 'Eye & Skin Care';
  if (/ointment|polysporin|bacitracin|aspirin|naloxone|allerject|epipen|glucose|antibiotic|cepacol|after bite|sting stop|insect repellent|sunscreen|sun protect|medication|tablet|vicks|burn cream/.test(name)) return 'Medications & Ointments';
  if (/bandage|dressing|gauze|compress|tegaderm|telfa|steri-strip|closure|abdominal pad|combine pad|non-adherent|triangular/.test(name)) return 'Bandages & Dressings';
  if (/scissor|forcep|tweezer|splinter|stethoscope|sphyg|blood pressure|thermometer|otoscope|ophthalmoscope|oximeter|penlight|instrument|airway|bvm|resuscitator|cannula|catheter|syringe|needle/.test(name)) return 'Instruments';
  if (/alcohol wipe|antiseptic|bzk|povidone|iodine|hydrogen peroxide|saline|wound clean|skin prep|new skin|aloe|hand cleanser/.test(name)) return 'Eye & Skin Care';
  return 'Bandages & Dressings';
}

function rehomeSafetyItem(name) {
  if (/deluxe skeleton|cpr rsq|rsq assist/.test(name)) return 'Training Supplies';
  if (/umbilical cord clamp/.test(name)) return 'First Aid Supplies';
  if (/lithium coin cell|coin cell battery/.test(name)) return 'Replacement Parts';
  if (/security seals?/.test(name)) return 'First Aid Kits & Refills';
  if (/fire extinguisher/.test(name)) return 'Fire Safety';
  if (/biohazard|infectious waste|red z|fluid control solidifier|sharps|waste receptacle/.test(name)) return 'Biohazard & Infection Control';
  if (/exam table paper|examination table paper|drape sheet|bed sheet|plastic fitted sheets|pillow|mattress, foam|rollaway cot|recovery couch|treatment chair|revolving stool|privacy screen|balance beam|luxo|opthalmoscope halogen bulb|ophthalmoscope halogen bulb|facial tissue|kleenex, case|toilet tissue|paper towel|drinking flat cups|paper cone cups|paper cup dispenser|dispenser pump|thermostatic mixing valve|first aid station|report all accidents|wall bracket for use with s14582/.test(name)) {
    return 'First Aid Room & Clinic Supplies';
  }
  if (/flashlight|food rations|purified drinking|waterproof matches|matches waterproof|light stick|whistle|wax flares|traffic cones|traffic flag|window punch|seat belt cutter|blanket storage bag|waterproof case|fastrap|propak|restraint strap|restraining strap|fast-stick belt loop|hip holster/.test(name)) {
    return 'Emergency Preparedness & Rescue';
  }
  return '';
}

function classifyShopProduct(product) {
  const legacy = legacyCategory(product || {});
  if (isCourseLike(product, legacy) || isCourseCategory(legacy)) {
    if (legacy === 'CPR' || SUPPLIER_TRAINING_IDS.has(String(product && product.id || ''))) {
      return { category: 'Training courses', subcategory: '', legacy };
    }
    return { category: isCourseCategory(legacy) ? legacy : 'Training courses', subcategory: '', legacy };
  }
  const text = blobOf(product);
  const name = nameOf(product);
  if (isAedTrainer(name, legacy) || isAedTrainerPart(name, legacy)) {
    return { category: 'AED Trainers', subcategory: isAedTrainerPart(name, legacy) ? 'AED Trainer Parts' : '', legacy };
  }
  if (/training pad|uni-padz training|training electrodes/.test(name)) return { category: 'AED Trainers', subcategory: 'AED Trainer Parts', legacy };
  if (isAedPadOrBattery(name, String(product && product.brand || ''), legacy)) return { category: 'AED Pads & Batteries', subcategory: '', legacy };
  if (isAedDevice(product, text, legacy)) return { category: 'AEDs', subcategory: '', legacy };
  if (isAedAccessory(text, legacy)) return { category: 'AED Cabinets & Accessories', subcategory: '', legacy };
  if (isBurn(name, legacy)) return { category: 'Burn First Aid & Accessories', subcategory: '', legacy };
  if (isDental(text, legacy) && legacy === 'Dental Office Supplies') return { category: 'Dental Office Supplies', subcategory: '', legacy };
  if (isWheelchair(text, legacy)) return { category: 'Wheelchairs & Evacuation Chairs', subcategory: '', legacy };
  if (isReplacementPart(text, legacy, name)) return { category: 'Replacement Parts', subcategory: '', legacy };
  if (isManikin(text, legacy, name)) return { category: 'CPR Manikins', subcategory: '', legacy };
  if (isTrainingSupply(text, legacy, name)) return { category: 'Training Supplies', subcategory: '', legacy };
  if (isGloveOrPpe(text, legacy, name)) return { category: 'Gloves & PPE', subcategory: '', legacy };
  if (isKit(text, legacy, name)) return { category: 'First Aid Kits & Refills', subcategory: '', legacy };
  if (legacy === 'Dental Office Supplies') return { category: 'Dental Office Supplies', subcategory: '', legacy };
  if (legacy === 'Bandages & Tape' || legacy === 'Compress Bandages' || legacy === 'First Aid Supplies') {
    return { category: 'First Aid Supplies', subcategory: firstAidSubcategory(product), legacy };
  }
  if (legacy === 'Miscellaneous' || legacy === 'CPR' || legacy === 'Manikins & Supplies' || legacy === 'Other Safety Supplies' || !legacy) {
    const rehoused = rehomeSafetyItem(name);
    if (rehoused) {
      return { category: rehoused, subcategory: rehoused === 'First Aid Supplies' ? firstAidSubcategory(product) : '', legacy };
    }
    if (/bandage|dressing|gauze|tape|splint|eye wash|eyewash|eye\/skin|ointment|forcep|scissor|cold pack|hot pack|tourniquet|surgitube|tubular gauze|new skin|cotton balls|tongue depressor|adhesive remover/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: firstAidSubcategory(product), legacy };
    }
    if (/stretcher|crutch|walker|collar|airway|bvm|oxygen|resuscit|non-rebreather|nasal can|cannula|finger\/toe guard/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: firstAidSubcategory(product), legacy };
    }
    if (/syringe|needle|catheter|angiocath|insyte|iv |blood collection|vacutainer|venipuncture|butterfly|lancet|glucose|contour|onetouch|ascensia|uristix|urinalysis|urinalsis|hemoccult|hemocult|chemstrip|ecg |electrode|glucolet|integra/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: 'Instruments', legacy };
    }
    if (/stethoscope|sphyg|blood pressure|diagnostix|aneroid|thermometer|thermoscan|otoscope|ophthalmoscope|probe cover|bp unit|cuff & bladder/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: 'Instruments', legacy };
    }
    if (/cepacol|aspirin|deep cold rub|aloe vera|athlete|after bite|sting stop|insect repellent|sunscreen|sun protect|tears naturale|off!|pill holder|hand warmer/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: firstAidSubcategory(product), legacy };
    }
    if (/sanitizer|disinfectant|wipe|bleach|cavi|hand cleanser|skin cleanser|con mask|oxygen mask/.test(name)) {
      return { category: 'Gloves & PPE', subcategory: '', legacy };
    }
    if (/fire blanket/.test(name)) {
      return { category: 'Burn First Aid & Accessories', subcategory: '', legacy };
    }
    if (/eye wash|eyewash|gravityflow|bottlepod|neutraliser/.test(name)) {
      return { category: 'First Aid Supplies', subcategory: 'Eye & Skin Care', legacy };
    }
    if (/nylon soft pack|obstetrical kit/.test(name)) {
      return { category: 'First Aid Kits & Refills', subcategory: '', legacy };
    }
    return { category: 'Other Safety Supplies', subcategory: '', legacy };
  }
  if (SHOP_LABELS.has(legacy)) return { category: legacy, subcategory: legacy === 'First Aid Supplies' ? firstAidSubcategory(product) : '', legacy };
  return { category: FALLBACK_SHOP_CATEGORY.label, subcategory: '', legacy };
}

function canonicalCategory(product) {
  return classifyShopProduct(product).category;
}

function shopSubcategory(product) {
  return classifyShopProduct(product).subcategory || '';
}

function categoryForMerge(existing, priced) {
  const pricedCategory = canonicalCategory(priced || {});
  const withType = { ...(existing || {}), product_type: (existing && existing.product_type) || (priced && priced.product_type) || '' };
  const existingCategory = canonicalCategory(withType);
  const key = norm(existing && existing.category);
  if (!key) return pricedCategory || existingCategory;
  if (PRESTAN_ALIASES.has(key) || ALIASES[key] || (key === 'ppe' && pricedCategory && pricedCategory !== 'Gloves & PPE' && pricedCategory !== 'PPE')) {
    return pricedCategory || existingCategory;
  }
  return existingCategory;
}

function shopCategoryBySlug(slug) {
  const key = String(slug || '').trim().toLowerCase();
  return SHOP_CATEGORIES.find((item) => item.slug === key) || null;
}

function shopSlugForCategory(value) {
  const key = norm(value);
  if (!key) return '';
  const direct = SHOP_CATEGORIES.find((item) => item.slug === key || norm(item.label) === key);
  if (direct) return direct.slug;
  if (key === FALLBACK_SHOP_CATEGORY.slug || key === norm(FALLBACK_SHOP_CATEGORY.label)) return FALLBACK_SHOP_CATEGORY.slug;
  return LEGACY_CATEGORY_SLUGS[key] || '';
}

function shopSlugForGroup(group) {
  const key = String(group || '').trim().toLowerCase();
  if (!key) return '';
  if (Object.prototype.hasOwnProperty.call(LEGACY_GROUPS, key)) return LEGACY_GROUPS[key];
  return shopSlugForCategory(key);
}

module.exports = {
  SUPPLY_PRODUCT_TYPES,
  SUPPLIER_TRAINING_IDS,
  SHOP_CATEGORIES,
  FALLBACK_SHOP_CATEGORY,
  FIRST_AID_SUBCATEGORIES,
  canonicalCategory,
  categoryForMerge,
  prestanCategory,
  isAthleticUtilityBox,
  legacyCategory,
  classifyShopProduct,
  shopSubcategory,
  shopCategoryBySlug,
  shopSlugForCategory,
  shopSlugForGroup,
  isCourseCategory
};
