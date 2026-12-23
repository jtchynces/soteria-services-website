const fs = require('fs');
const path = require('path');
const sections = require('../catalogue-sections');

const MATCH = {
  'soteria-training-basic-first-aid': [
    'basic first aid',
    'emergency first aid',
    'emergency first aid training',
    'basic first aid formerly emergency first aid',
    'basic first aid training',
    'basic emergency first aid'
  ],
  'soteria-training-intermediate-first-aid': [
    'intermediate first aid',
    'standard first aid',
    'standard 1st aid',
    'standard first aid training',
    'intermediate first aid formerly standard first aid',
    'intermediate first aid training',
    'intermediate standard first aid and cpr'
  ],
  'soteria-training-basic-life-support': [
    'basic life support',
    'bls',
    'basic life support bls',
    'bls basic life support',
    'basic life support training'
  ],
  'soteria-training-blended-first-aid': [
    'blended first aid',
    'blended first aid for standard intermediate',
    'blended first aid for standard or intermediate',
    'blended intermediate standard first aid'
  ],
  'soteria-training-oxygen-and-airways': ['oxygen and airways'],
  'soteria-training-first-responder': ['first responder'],
  'soteria-training-emr': ['emr', 'emr emergency medical responder', 'emergency medical responder']
};

function file() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../config/soteria-training.json'), 'utf8'));
}

function compactName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\//g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function courses() {
  return file().courses.map((course) => ({
    ...course,
    contact_for_pricing: course.contact_for_pricing === true || !Number.isInteger(course.amount_cents),
    show_hst: course.show_hst === true,
    match: MATCH[course.id] || [compactName(course.name)]
  }));
}

function matches(name, course) {
  return course.match.includes(compactName(name));
}

function eligible(product) {
  if (!product || product.enabled === false) return false;
  if (product.id === 'first-aid-training-seat') return false;
  if (sections.isSupplierTrainingCourse(product) || sections.isRedCrossCourse(product)) return false;
  // Catalogue ids belong to SOS, Prestan, or AED rows. A Soteria course match is a database row.
  if (/^sos-/i.test(String(product.id || ''))) return false;
  if (['sos', 'prestan', 'aed'].includes(String(product.catalogue || ''))) return false;
  return true;
}

const DETAIL_FIELDS = ['learns', 'audience', 'duration', 'prerequisites', 'certification', 'delivery', 'group_booking'];

function copyCourseDetails(product, course) {
  for (const field of DETAIL_FIELDS) {
    const value = String(course && course[field] || '').trim();
    if (value) product[field] = value;
    else delete product[field];
  }
}

function blankCourse(course) {
  const contact = course.contact_for_pricing === true;
  const product = {
    id: course.id,
    category: 'First Aid Training',
    name: course.name,
    description: course.description,
    amount: contact ? 0 : course.amount_cents,
    currency: 'cad',
    tax_behavior: 'taxable',
    inventory_status: 'quote_required',
    image: '',
    image_url: '',
    mode: 'request_quote',
    enabled: true,
    price_verified: !contact,
    contact_for_pricing: contact,
    price_note: !contact && course.show_hst ? '+ HST' : undefined,
    checkout_verified: false,
    fulfillment_verified: false,
    shipping_verified: false,
    checkout_before_tax_confirmation: false,
    shippable: false,
    training_source: 'config'
  };
  copyCourseDetails(product, course);
  return product;
}

function applyTo(product, course) {
  product.name = course.name;
  product.description = course.description;
  product.category = 'First Aid Training';
  product.currency = product.currency || 'cad';
  product.shippable = false;
  product.training_source = 'database';
  copyCourseDetails(product, course);
  if (course.contact_for_pricing) {
    product.amount = 0;
    product.price_verified = false;
    product.contact_for_pricing = true;
    delete product.price_note;
    product.mode = 'request_quote';
    product.checkout_verified = false;
    return;
  }
  product.amount = course.amount_cents;
  product.price_verified = true;
  product.contact_for_pricing = false;
  if (course.show_hst) product.price_note = '+ HST';
  else delete product.price_note;
  product.mode = 'request_quote';
  product.checkout_verified = false;
}

function overlayTraining(products) {
  const list = (Array.isArray(products) ? products : []).map((product) => ({ ...product }));
  const claimed = new Set();
  for (const course of courses()) {
    const match = list.find((product) => !claimed.has(product.id) && eligible(product) && matches(product.name, course));
    if (!match) {
      list.push(blankCourse(course));
      continue;
    }
    claimed.add(match.id);
    applyTo(match, course);
    for (const extra of list) {
      if (extra.id === match.id || claimed.has(extra.id) || !eligible(extra) || !matches(extra.name, course)) continue;
      claimed.add(extra.id);
      extra.training_suppressed = true;
    }
  }
  for (const product of list) {
    if (product.training_source === 'config' || claimed.has(product.id) || !eligible(product)) continue;
    if (String(product.category || '').trim().toLowerCase() !== 'first aid training') continue;
    product.training_suppressed = true;
  }
  return list;
}

module.exports = { courses, overlayTraining, compactName, blankCourse, DETAIL_FIELDS };
