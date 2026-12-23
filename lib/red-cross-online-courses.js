const fs = require('fs');
const path = require('path');
const { checkoutEnabled } = require('./env-flag');

const ACCESS_NOTE = "You'll receive course access within 24 hours of payment";

const ONLINE_GROUPS = [
  { id: 'community-safety', label: 'Community Safety' },
  { id: 'mental-health', label: 'Mental Health' },
  { id: 'workplace-safety', label: 'Workplace Safety' },
  { id: 'industrial-safety', label: 'Industrial Safety' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'remote-wilderness', label: 'Remote & Wilderness Safety' }
];

const courses = [
  ['crc-online-dogs-cats', 'First Aid for Dogs & Cats', 'English & French', 'community-safety', 'This online course teaches pet first aid, including how to check a dog or cat\'s vital signs, respond to choking and cardiac emergencies with CPR, care for wounds, and help during a seizure. It takes about an hour and ends with a Canadian Red Cross certificate of completion.', 'Pet owners, sitters, and groomers who want to help a dog or cat in an emergency.'],
  ['crc-online-opioid', 'First Aid for Opioid Poisoning', 'English & French', 'community-safety', 'This 1-hour online course teaches how to recognize opioid poisoning, respond with Check, Call, Care, and give intranasal or intramuscular naloxone. It also covers reducing stigma, an introduction to CPR, and self-care after helping someone. Successful participants receive a certificate of completion.', 'Anyone 16 or older, including community members, families, workplaces, and school staff. No previous first aid training is required.'],
  ['crc-online-pfa-self-care', 'Psychological First Aid – Self-Care', 'English & French', 'mental-health', 'This self-paced online course helps you understand how stress, loss, trauma, and grief can affect you, using the Red Cross Look, Listen, Link, Live model. It takes about 45 to 90 minutes and ends with a printable certificate of completion.', 'A stand-alone course for youth, workplaces, and professional responders, and for people preparing for the in-class Psychological First Aid course.'],
  ['crc-online-pfa-caring', 'Psychological First Aid – Caring for Others', 'English & French', 'mental-health', 'This self-paced online course helps you understand how stress, loss, trauma, and grief affect others, and how to offer support using the Look, Listen, Link, Live model. It takes about 45 to 90 minutes and ends with a printable certificate of completion.', 'Youth, workplaces, and professional responders who want to support someone in distress.'],
  ['crc-online-whmis-2015', 'WHMIS 2015', 'English & French', 'workplace-safety', 'This online WHMIS course covers safe work practices with hazardous products, including labels, Safety Data Sheets, and the role of WHMIS in protecting workers. The current Red Cross online WHMIS course is about 2 hours and ends with a printable certificate. Employers still need to provide workplace-specific training.', 'Every worker who works with, or near, a hazardous product.'],
  ['crc-online-bloodborne', 'Bloodborne Pathogens', 'English & French', 'healthcare', 'This 3–4 hour online course covers how to prevent exposure to blood and body fluids at work and how to respond if an exposure happens. Successful completion includes a printable certificate.', 'People who may be exposed to blood or body fluids at work, including health care, emergency response, public safety, laundry, and housekeeping.'],
  ['crc-online-bear-travelling', 'Bear Aware: Travelling in Bear Country', 'English & French', 'remote-wilderness', 'This 1–2 hour online course covers bear habits and behaviour, how to prevent encounters, and what to do if you meet or are attacked by a bear. Successful completion includes a printable certificate.', 'Anyone travelling or camping where bears may be present.'],
  ['crc-online-bear-working', 'Bear Aware: Working in Bear Country', 'English & French', 'remote-wilderness', 'This 2–3 hour online course covers field safety, setting up and maintaining a secure camp, and general information about bears. Successful completion includes a printable certificate.', 'Anyone working in bear country.'],
  ['crc-online-confined', 'Confined Space Awareness', 'English & French', 'industrial-safety', 'This 2–3 hour awareness course covers the risks of confined spaces, how those risks are controlled, and the documentation a workplace needs. It does not replace employer-provided site-specific training. Successful completion includes a printable certificate.', 'Employees in a workplace that has a confined space.'],
  ['crc-online-ppe', 'Personal Protective Equipment (PPE) Awareness', 'English & French', 'workplace-safety', 'This 1–2 hour online course explains why personal protective equipment matters and the types of PPE used at work. Successful completion includes a printable certificate.', 'Workers who need PPE to work safely.'],
  ['crc-online-fire', 'Fire Safety', 'English & French', 'workplace-safety', 'This 1–2 hour online course covers employer and worker fire safety responsibilities, fire prevention, and how to respond if a fire starts. Successful completion includes a printable certificate.', 'Workers, supervisors, and managers.'],
  ['crc-online-lockout', 'Lockout/Tagout', 'English & French', 'industrial-safety', 'This 1.5–3 hour online course covers hazardous energy control: isolating energy, locking and tagging controls, checking that equipment is de-energized, and clearing danger points before re-energizing. Successful completion includes a printable certificate.', 'Workers who install, maintain, service, or repair equipment.'],
  ['crc-online-medical-terminology', 'Medical Terminology', 'English only', 'healthcare', 'This 12–24 hour online course covers the language of medicine, anatomy, and physiology, including how to analyze, spell, pronounce, and read medical terms and abbreviations. Successful completion includes a printable certificate.', 'Health care professionals and anyone who wants to understand medical language.'],
  ['crc-online-h2s', 'H2S Awareness', 'English only', 'industrial-safety', 'This 1-hour online course explains the properties of hydrogen sulphide, how exposure is controlled, and what to do if exposure happens. Successful completion includes a printable certificate. People with rescue duties also need further workplace-specific training.', 'Workers at risk of H2S exposure.'],
  ['crc-online-tdg', 'Transportation of Dangerous Goods', 'English only', 'industrial-safety', 'This 5–9 hour online course covers the TDG Act and regulations, handling dangerous goods, and emergency response. The certificate is valid for 3 years and must be signed by the employer.', 'People who handle, offer for transport, or transport dangerous goods.'],
  ['crc-online-tdg-energy', 'Transportation of Dangerous Goods – Energy Services', 'English only', 'industrial-safety', 'This 5–9 hour online course covers the TDG Act and regulations for receiving, handling, transporting, and shipping dangerous goods in energy services, including emergency response. The certificate is valid for 3 years and must be signed by the employer.', 'People who handle or transport dangerous goods in energy services.']
];

function priceFile() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../config/red-cross-online-courses.json'), 'utf8'));
}

function officialPrice(id) {
  const amount = (priceFile().prices_cents || {})[id];
  return Number.isInteger(amount) && amount >= 50 ? amount : null;
}

function groupLabel(id) {
  const group = ONLINE_GROUPS.find((item) => item.id === id);
  return group ? group.label : '';
}

function publicCourses() {
  const purchasable = checkoutEnabled();
  return courses.map(([id, name, language, onlineGroup, description, audience]) => {
    const amount = officialPrice(id);
    if (amount == null) throw new Error('Missing sell price for ' + id);
    return {
      id,
      category: 'Online Courses',
      subcategory: 'Canadian Red Cross',
      tag: 'Canadian Red Cross',
      name,
      language,
      description,
      audience,
      online_group: onlineGroup,
      online_group_label: groupLabel(onlineGroup),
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

module.exports = { publicCourses, isRedCrossCourse, priceFile, officialPrice, readStudents, studentMetadata, ACCESS_NOTE, ONLINE_GROUPS };
