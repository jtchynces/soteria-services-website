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
  ['crc-online-dogs-cats', 'First Aid for Dogs & Cats', 'English & French', 'community-safety', 'Learn how to check a dog or cat\'s vital signs, respond to breathing and cardiac emergencies, care for wounds, help during a seizure, and support everyday pet health.', 'Pet owners, sitters, and anyone who wants to help a dog or cat in an emergency.'],
  ['crc-online-opioid', 'First Aid for Opioid Poisoning', 'English & French', 'community-safety', 'Learn how to recognize opioid poisoning and respond, including how naloxone is used, plus practical harm-reduction steps.', 'Community members, workplaces, and anyone who may need to respond to an opioid emergency.'],
  ['crc-online-pfa-self-care', 'Psychological First Aid – Self-Care', 'English & French', 'mental-health', 'Learn how stress, loss, and grief can affect you, and how to build a practical self-care plan.', 'Anyone who wants practical tools for looking after their own well-being during stressful times.'],
  ['crc-online-pfa-caring', 'Psychological First Aid – Caring for Others', 'English & French', 'mental-health', 'Learn how to recognize distress in others and offer calm, practical support without judgment.', 'Caregivers, workplaces, and community members who want to support someone in distress.'],
  ['crc-online-whmis-2015', 'WHMIS 2015', 'English & French', 'workplace-safety', 'Learn how to work safely with hazardous products, including labels, safety data sheets, and the role of WHMIS in the workplace.', 'Workers who handle hazardous products, or who work near them.'],
  ['crc-online-bloodborne', 'Bloodborne Pathogens', 'English & French', 'healthcare', 'Learn how bloodborne pathogens spread, how to prevent exposure at work, and what to do if an exposure happens.', 'People who may be exposed to blood or body fluids at work, including health care, emergency response, and cleaning roles.'],
  ['crc-online-bear-travelling', 'Bear Aware: Travelling in Bear Country', 'English & French', 'remote-wilderness', 'Learn bear habits, how to prevent encounters, and what to do if you meet a bear while travelling or camping.', 'Anyone travelling, camping, or spending time where bears may be present.'],
  ['crc-online-bear-working', 'Bear Aware: Working in Bear Country', 'English & French', 'remote-wilderness', 'Learn field safety, camp setup, and bear awareness for people who work where bears may be present.', 'People who work in the field or at camps in bear country.'],
  ['crc-online-confined', 'Confined Space Awareness', 'English & French', 'industrial-safety', 'Awareness-level training on confined-space risks, how those risks are controlled, and the records a workplace needs. This does not replace site-specific training.', 'Employees in workplaces that have a confined space.'],
  ['crc-online-ppe', 'Personal Protective Equipment (PPE) Awareness', 'English & French', 'workplace-safety', 'Learn why personal protective equipment matters and the main types of PPE used at work.', 'Workers who need PPE to work safely.'],
  ['crc-online-fire', 'Fire Safety', 'English & French', 'workplace-safety', 'Learn workplace fire prevention, employer and worker responsibilities, and how to respond if a fire starts.', 'Workers, supervisors, and managers who need a clear understanding of workplace fire safety.'],
  ['crc-online-lockout', 'Lockout/Tagout', 'English & French', 'industrial-safety', 'Learn the basics of isolating hazardous energy, locking and tagging equipment, and checking that it is safe before work begins.', 'Workers whose duties involve installation, maintenance, service, or repair.'],
  ['crc-online-medical-terminology', 'Medical Terminology', 'English only', 'healthcare', 'Learn the language of medicine, including how to read, spell, and understand common medical terms, anatomy, and physiology.', 'Health care professionals and anyone who wants to understand medical language.'],
  ['crc-online-h2s', 'H2S Awareness', 'English only', 'industrial-safety', 'Learn the properties of hydrogen sulphide, how exposure is controlled, and what to do if exposure happens.', 'Workers at risk of H2S exposure. Rescue roles still need further workplace-specific training.'],
  ['crc-online-tdg', 'Transportation of Dangerous Goods', 'English only', 'industrial-safety', 'Learn the rules for handling, offering, and transporting dangerous goods, including emergency response basics.', 'People who handle, offer for transport, or transport dangerous goods.'],
  ['crc-online-tdg-energy', 'Transportation of Dangerous Goods – Energy Services', 'English only', 'industrial-safety', 'Learn transportation of dangerous goods requirements as they apply to energy services work.', 'People who handle or transport dangerous goods in energy services.']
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
