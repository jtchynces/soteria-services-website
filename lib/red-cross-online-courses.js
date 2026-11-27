const fs = require('fs');
const path = require('path');
const { checkoutEnabled } = require('./env-flag');

const ACCESS_NOTE = "You'll receive course access within 24 hours of payment";

const courses = [
  ['crc-online-dogs-cats', 'First Aid for Dogs & Cats', 'English & French'],
  ['crc-online-opioid', 'First Aid for Opioid Poisoning', 'English & French'],
  ['crc-online-pfa-self-care', 'Psychological First Aid – Self-Care', 'English & French'],
  ['crc-online-pfa-caring', 'Psychological First Aid – Caring for Others', 'English & French'],
  ['crc-online-whmis-2015', 'WHMIS 2015', 'English & French'],
  ['crc-online-bloodborne', 'Bloodborne Pathogens', 'English & French'],
  ['crc-online-bear-travelling', 'Bear Aware: Travelling in Bear Country', 'English & French'],
  ['crc-online-bear-working', 'Bear Aware: Working in Bear Country', 'English & French'],
  ['crc-online-confined', 'Confined Space Awareness', 'English & French'],
  ['crc-online-ppe', 'Personal Protective Equipment (PPE) Awareness', 'English & French'],
  ['crc-online-fire', 'Fire Safety', 'English & French'],
  ['crc-online-lockout', 'Lockout/Tagout', 'English & French'],
  ['crc-online-medical-terminology', 'Medical Terminology', 'English only'],
  ['crc-online-h2s', 'H2S Awareness', 'English only'],
  ['crc-online-tdg', 'Transportation of Dangerous Goods', 'English only'],
  ['crc-online-tdg-energy', 'Transportation of Dangerous Goods – Energy Services', 'English only']
];

function priceFile() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../config/red-cross-online-courses.json'), 'utf8'));
}

function officialPrice(id) {
  const amount = (priceFile().prices_cents || {})[id];
  return Number.isInteger(amount) && amount >= 50 ? amount : null;
}

function publicCourses() {
  const purchasable = checkoutEnabled();
  return courses.map(([id, name, language]) => {
    const amount = officialPrice(id);
    if (amount == null) throw new Error('Missing sell price for ' + id);
    return {
      id,
      category: 'Online Courses',
      subcategory: 'Canadian Red Cross',
      tag: 'Canadian Red Cross',
      name,
      language,
      description: 'Offered by Soteria Services as an authorized reseller. Language: ' + language + '.',
      amount,
      currency: 'cad',
      tax_behavior: 'taxable',
      inventory_status: purchasable ? 'available' : 'quote_required',
      image: '',
      image_url: '',
      mode: purchasable ? 'buy_now' : 'request_quote',
      enabled: true,
      price_verified: true,
      checkout_verified: purchasable,
      fulfillment_verified: purchasable,
      shipping_verified: purchasable,
      checkout_before_tax_confirmation: false,
      shippable: false
    };
  });
}

function isRedCrossCourse(product) {
  const id = String(product && product.id || '');
  const tag = String(product && product.tag || '').trim().toLowerCase();
  return id.startsWith('crc-online-') || tag === 'canadian red cross';
}

function readStudents(item) {
  if (!item || !Array.isArray(item.participants) || item.participants.length !== item.quantity) {
    throw new Error('Enter a first name, last name, and email for each course seat.');
  }
  return item.participants.map((person) => {
    const firstName = String(person && (person.firstName || person.first_name) || '').trim();
    const lastName = String(person && (person.lastName || person.last_name) || '').trim();
    const email = String(person && person.email || '').trim();
    if (!firstName || !lastName || firstName.length > 80 || lastName.length > 80 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a first name, last name, and email for each course seat.');
    }
    return { firstName, lastName, email };
  });
}

function rosterLines(entries) {
  return entries.map((entry) => [entry.courseId, entry.firstName + ' ' + entry.lastName, entry.email].join(' | '));
}

function studentMetadata(entries) {
  const full = rosterLines(entries).join('\n');
  const metadata = {};
  let rest = full;
  for (let index = 1; index <= 20 && rest; index += 1) {
    metadata['course_students_' + String(index).padStart(2, '0')] = rest.slice(0, 500);
    rest = rest.slice(500);
  }
  if (rest) metadata.course_students_overflow = 'order_notes';
  if (full) metadata.course_access = 'yes';
  return { metadata, overflow: rest, full };
}

module.exports = { publicCourses, isRedCrossCourse, priceFile, officialPrice, readStudents, studentMetadata, ACCESS_NOTE };
