const expansionSeo = {
  '/medical-services': ['Medical Services in Chatham-Kent and Southwestern Ontario | Soteria Services', 'Plan event medical coverage and remote medical coverage with Soteria Services in Wallaceburg, Chatham-Kent, and Southwestern Ontario.'],
  '/remote-medical-services': ['Remote & Industrial Medical Services | Soteria Services', 'Explore remote medical coverage, rotational staffing inquiries and response planning for industrial and northern sites.'],
  '/emergency-management': ['Emergency Management in Wallaceburg and Southwestern Ontario | Soteria Services', 'Develop emergency plans, run exercises, and strengthen emergency operations with Soteria Services in Wallaceburg, Chatham-Kent, and Southwestern Ontario.'],
  '/health-safety': ['Workplace Health and Safety in Wallaceburg, Chatham-Kent | Soteria Services', 'Close workforce training gaps with WHMIS, TDG, PPE and workplace readiness support from Soteria Services in Wallaceburg and Southwestern Ontario.'],
  '/corporate-training': ['Corporate First Aid Training | Soteria Services', 'Request workplace first aid and CPR training for your organization.'],
  '/medical-coverage-request': ['Request Medical Coverage | Soteria Services', 'Request event or remote medical coverage for your organization.'],
  '/about': ['About Soteria Services | Wallaceburg, Ontario', 'Founded in 2017, Soteria Services is a Canadian emergency preparedness, health and safety, and training company headquartered in Wallaceburg, Ontario. We help organizations protect their people through practical training, equipment, and planning.'],
  '/shop': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse available AEDs, first aid equipment and workplace safety products.'],
  '/shop-equipment': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse available AEDs, first aid equipment and workplace safety products.'],
  '/soteria-ready': ['Soteria Ready | Preparedness Service Packages', 'Request a tailored Soteria Ready equipment inspection and preparedness service quote.'],
  '/online-courses': ['Online Courses | Soteria Services', 'Explore online training inquiries through Soteria Services.']
};
if (typeof FirstAidTrainingCopy !== 'undefined') {
  expansionSeo['/courses'] = [FirstAidTrainingCopy.TITLE, FirstAidTrainingCopy.DESCRIPTION];
}

function trustStripMarkup() {
  if (typeof TrustStrip === 'undefined' || !TrustStrip || typeof TrustStrip.html !== 'function') return '';
  return TrustStrip.html();
}

function expansionPage(title, summary, sections, cta, href) {
  return hero(esc(title), esc(summary), 'Contact Us') + '<section class="section"><div class="grid two">' + sections.map(section => '<article><h2>' + esc(section[0]) + '</h2><p>' + esc(section[1]) + '</p></article>').join('') + '</div><div class="actions"><a class="btn" href="' + href + '" data-link>' + esc(cta) + '</a></div></section>';
}

function quoteTurnstileMarkup() {
  const settings = typeof siteSettings === 'undefined' ? null : siteSettings;
  const key = settings && settings.turnstileSiteKey ? String(settings.turnstileSiteKey).trim() : '';
  if (!key) return '';
  const safe = typeof esc === 'function' ? esc(key) : String(key).replace(/[&<>"']/g, '');
  if (typeof document !== 'undefined' && document.head && typeof document.createElement === 'function' && typeof document.getElementById === 'function' && !document.getElementById('cf-turnstile-script')) {
    const script = document.createElement('script');
    script.id = 'cf-turnstile-script';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
  return '<div class="cf-turnstile" data-sitekey="' + safe + '"></div>';
}

function quoteGuardMarkup(id) {
  return '<div class="quote-hp" aria-hidden="true"><label for="' + id + '">Website</label><input id="' + id + '" name="company_website" type="text" tabindex="-1" autocomplete="off" value=""></div><input type="hidden" name="formRenderedAt" value="' + Date.now() + '">' + quoteTurnstileMarkup();
}

function quoteGuardBody(source) {
  const read = source && typeof source.get === 'function' ? (key) => source.get(key) : (key) => (source ? source[key] : '');
  const body = {};
  const website = read('company_website');
  const rendered = read('formRenderedAt');
  const token = read('cf-turnstile-response') || read('turnstileToken');
  if (website) body.company_website = website;
  if (rendered) body.formRenderedAt = rendered;
  if (token) body.turnstileToken = token;
  return body;
}

function businessInquiry(kind) {
  const medical = kind === 'medical';
  const fields = medical
    ? [['project','Project or event name'],['location','Location'],['dates','Dates'],['participants','Number of participants or workers'],['operations','Nature of operations and medical risks'],['hours','Coverage hours and staffing requirements'],['qualifications','Required medical qualifications'],['infrastructure','Existing medical infrastructure and evacuation arrangements']]
    : [['location','Training location'],['course','Requested course'],['participants','Number of participants'],['dates','Preferred dates'],['renewal','Certification renewal deadlines'],['requirements','Additional training requirements']];
  const serviceType = medical ? '<div class="field"><label for="business-serviceType">Service type</label><select id="business-serviceType" name="serviceType"><option>Event Medical</option><option>Remote Medical</option></select></div>' : '';
  return hero(medical?'Request Medical Coverage':'Corporate Training Inquiry', medical?'Tell us about your event or worksite.':'Plan workplace training for your team.', 'Contact Us') + (medical?'':trustStripMarkup()) + '<section class="section"><form id="business-inquiry" class="card" data-kind="'+kind+'">' + quoteGuardMarkup('business-website') + '<div class="form-grid"><div class="field"><label for="business-name">Contact name</label><input id="business-name" name="name" required></div><div class="field"><label for="business-org">Organization</label><input id="business-org" name="organization" required></div><div class="field"><label for="business-email">Email</label><input id="business-email" type="email" name="email" required></div><div class="field"><label for="business-phone">Phone</label><input id="business-phone" type="tel" name="phone" required></div>' + serviceType + fields.map(([name,label])=>'<div class="field"><label for="business-'+name+'">'+label+'</label><input id="business-'+name+'" name="'+name+'"></div>').join('') + '</div><div class="actions"><button class="btn" type="submit">Submit Inquiry</button></div><div id="business-inquiry-message" role="status"></div></form></section>';
}

function equipmentCategory(category) { return CatalogueSections.isEquipmentCategory(category); }
function publicShopProduct(product) {
  if (!product || product.enabled === false) return false;
  if (CatalogueSections.isInternalNonProduct(product)) return false;
  if (/pulse/i.test([product.name, product.category, product.id].join(' '))) return false;
  if (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product) || CatalogueSections.isTrainingProduct(product)) return false;
  return CatalogueSections.isEquipmentProduct(product) || CatalogueSections.isAedPageProduct(product);
}
function categoryAnchor(label) {
  return 'cat-' + String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
function shopCategoryLabels(inventory) {
  const labels = new Map();
  for (const product of inventory) {
    const label = String(product.category || '').trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (!labels.has(key)) labels.set(key, label);
  }
  return [...labels.values()].sort((a, b) => a.localeCompare(b, 'en'));
}
const SHOP_PAGE_SIZE = 48;
let shopResultPage = 1;
function shopCategoryName(product) {
  return String(product && product.category || '').trim().toLowerCase();
}
function isPrestanTrainingProduct(product) {
  if (/^prestan\b/i.test(shopCategoryName(product))) return true;
  return isTrainingManikinProduct(product);
}
function isTrainingManikinProduct(product) {
  const category = shopCategoryName(product);
  if (category !== 'manikins & supplies' && category !== 'cpr prompt') return false;
  const name = String(product && product.name || '');
  if (/skeleton/i.test(name)) return false;
  return /manikin|cpr prompt|little anne|actar/i.test([name, product && product.description, product && product.category].join(' '));
}
function isShopAedProduct(product) {
  return ['aed devices', 'aed sales', 'aed pads & batteries', 'aed accessories', 'physio aed', 'stryker'].includes(shopCategoryName(product));
}
function isMenuAedProduct(product) {
  return ['aed devices', 'aed sales', 'physio aed', 'stryker'].includes(shopCategoryName(product));
}
function isFirstAidKitProduct(product) {
  const category = shopCategoryName(product);
  return category === 'first aid kits' || category === 'first aid kits & refills';
}
function isCourseOrService(product) {
  if (typeof CatalogueSections !== 'undefined' && (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product) || CatalogueSections.isTrainingProduct(product))) return true;
  const category = shopCategoryName(product);
  if (category === 'training courses' || category === 'first aid training' || category === 'online courses') return true;
  if (/soteria ready|event medical|consulting/.test(category)) return true;
  const name = String(product && product.name || '').trim();
  const description = String(product && product.description || '').trim();
  if (!description || description === name) return /\b(course|training program|first aid training|cpr training|recertification)\b/i.test(name);
  return false;
}
function isOtherSupply(product) {
  if (!publicShopProduct(product)) return false;
  if (isShopAedProduct(product) || isFirstAidKitProduct(product) || isPrestanTrainingProduct(product) || isCourseOrService(product)) return false;
  return true;
}
const SHOP_GROUPS = {
  aeds: {
    id: 'aeds',
    heading: 'AEDs',
    summary: 'AED devices and packages.',
    matches: isMenuAedProduct
  },
  'aed-accessories': {
    id: 'aed-accessories',
    heading: 'AED Accessories',
    summary: 'AED pads, batteries, and accessories.',
    matches(product) {
      const category = shopCategoryName(product);
      return category === 'aed pads & batteries' || category === 'aed accessories';
    }
  },
  prestan: {
    id: 'prestan',
    heading: 'Prestan Training',
    summary: 'Prestan manikins, trainers, and training supplies.',
    matches: isPrestanTrainingProduct
  },
  supplies: {
    id: 'supplies',
    heading: 'Other Supplies',
    summary: 'First aid and workplace safety supplies.',
    matches: isOtherSupply
  }
};
function shopGroup(search) {
  const id = String(new URLSearchParams(search || '').get('group') || '').trim().toLowerCase();
  return SHOP_GROUPS[id] || null;
}
const shopDefaultHeading = { title: 'Shop Equipment', summary: 'Explore available AEDs, supplies and safety equipment.' };
function shopViewHeading(category, group) {
  if (!category && group) return { title: group.heading, summary: group.summary };
  return shopDefaultHeading;
}
function syncShopHeading(category, group) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const view = shopViewHeading(category, group);
  const title = document.querySelector('#app h1');
  if (title) {
    title.textContent = view.title;
    const summary = title.nextElementSibling;
    if (summary && String(summary.tagName || '').toUpperCase() === 'P') summary.textContent = view.summary;
  }
  if (typeof document.title === 'string') document.title = (group && !category ? group.heading : 'Shop AEDs and First Aid Equipment') + ' | Soteria Services';
}
function markShopGroupCanonical(group) {
  if (!group || typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const href = 'https://www.soteriaservices.net/shop?group=' + encodeURIComponent(group.id);
  const link = document.querySelector('link[rel="canonical"]');
  if (link && link.setAttribute) link.setAttribute('href', href);
  const og = document.querySelector('meta[property="og:url"]');
  if (og && og.setAttribute) og.setAttribute('content', href);
  syncShopHeading('', group);
}
function shopResultSections(items) {
  const groups = new Map();
  for (const product of items) {
    const label = String(product.category || 'Other').trim() || 'Other';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(product);
  }
  return [...groups.entries()].map(([label, groupItems]) => '<section class="shop-category" id="' + esc(categoryAnchor(label)) + '"><h2><a href="#' + esc(categoryAnchor(label)) + '">' + esc(label) + '</a></h2><div class="grid three">' + groupItems.map(productCard).join('') + '</div></section>').join('');
}
function shopResultsMarkup(inventory, query, category, group, page) {
  const q = String(query || '').trim().toLowerCase();
  const selected = String(category || '').trim().toLowerCase();
  const matches = inventory.filter((product) => {
    const label = String(product.category || '').trim().toLowerCase();
    if (selected && label !== selected) return false;
    if (!selected && group && !group.matches(product)) return false;
    if (!q) return true;
    return [product.name, product.description, product.category, product.part_number].some((value) => String(value || '').toLowerCase().includes(q));
  });
  if (!matches.length) return '<p>No matching products. Contact us for assistance.</p>';
  const paginate = !!(group && !selected);
  const size = paginate ? SHOP_PAGE_SIZE : matches.length;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const current = Math.min(Math.max(Number(page) || 1, 1), pages);
  const start = (current - 1) * size;
  const visible = matches.slice(start, start + size);
  const sections = shopResultSections(visible);
  if (!paginate || pages === 1) return sections;
  const from = start + 1;
  const to = start + visible.length;
  const prevDisabled = current > 1 ? '' : ' disabled';
  const nextDisabled = current < pages ? '' : ' disabled';
  return sections + '<div class="actions shop-pager" aria-label="Product pages"><button class="btn secondary" type="button" data-shop-page="' + (current - 1) + '"' + prevDisabled + '>Previous</button><span>Showing ' + from + '–' + to + ' of ' + matches.length + '</span><button class="btn secondary" type="button" data-shop-page="' + (current + 1) + '"' + nextDisabled + '>Next</button></div>';
}
function paintShopResults() {
  const results = document.getElementById('shop-results');
  if (!results) return;
  const query = document.getElementById('shop-search') ? document.getElementById('shop-search').value : '';
  const category = document.getElementById('shop-category') ? document.getElementById('shop-category').value : '';
  const group = category ? null : shopGroup(location.search);
  syncShopHeading(category, group);
  results.innerHTML = shopResultsMarkup(products().filter(publicShopProduct), query, category, group, shopResultPage);
}
function shopPackagePrompt(group) {
  if (group && group.id === 'aeds') return '<p class="aed-package-link"><a href="/aed-configurator" data-link>Build an AED Package</a></p>';
  if (group) return '';
  return '<div class="actions"><a class="btn" href="/aed-configurator" data-link>Build an AED Package</a></div>';
}
function shopEquipment() {
  const inventory = products().filter(publicShopProduct);
  const categories = shopCategoryLabels(inventory);
  const requested = new URLSearchParams(location.search).get('category') || '';
  const selected = categories.find((category) => category.toLowerCase() === requested.trim().toLowerCase()) || '';
  const group = selected ? null : shopGroup(location.search);
  shopResultPage = 1;
  if (group) markShopGroupCanonical(group);
  const view = shopViewHeading(selected, group);
  return hero(view.title, view.summary, 'Contact Us') + '<section class="section"><div class="form-grid"><div class="field"><label for="shop-search">Search products</label><input id="shop-search" type="search" placeholder="Search equipment"></div><div class="field"><label for="shop-category">Category</label><select id="shop-category"><option value="">All categories</option>' + categories.map(category => '<option value="'+esc(category)+'" '+(category===selected?'selected':'')+'>'+esc(category)+'</option>').join('') + '</select></div></div>' + shopPackagePrompt(group) + '<div id="shop-results" style="margin-top:24px">' + shopResultsMarkup(inventory, '', selected, group) + '</div></section>';
}

const crcLoginNote = 'After purchase, you\'ll receive an email with instructions to log in to your course.';
const crcAccessNote = 'You\'ll receive course access within 24 hours of payment';
const crcRefundNote = 'Online courses are non-refundable.';
function redCrossCourses() { return products().filter(product => product.category === 'Online Courses' && product.tag === 'Canadian Red Cross'); }
function redCrossCard(course) {
  return '<article class="card service-card">' + (typeof CatalogueSections !== 'undefined' ? CatalogueSections.productImageMarkup(course, esc) : '') + '<div><span class="pill">Canadian Red Cross</span><h3><a href="' + productPath(course) + '" data-link>' + esc(course.name) + '</a></h3><p>' + esc(course.language) + '</p><p><strong>' + money(course.amount) + '</strong></p><p>' + esc(crcLoginNote) + '</p><p>' + esc(crcAccessNote) + '</p><p>' + esc(crcRefundNote) + '</p>' + (typeof CourseSheets !== 'undefined' ? CourseSheets.linkHtml(course, esc) : '') + '</div><label class="quote-quantity">Seats <input type="number" min="1" max="99" value="1" data-quote-card-quantity aria-label="Seats for ' + esc(course.name) + '"></label><div class="actions">' + CatalogueSections.productAction(course, esc, typeof quoteUrl === 'function' ? quoteUrl : undefined) + '</div></article>';
}
function redCrossSection() {
  const courses = redCrossCourses();
  return '<section class="section" id="canadian-red-cross-online-courses"><h2>Canadian Red Cross Online Courses</h2><p>Soteria Services is an authorized training partner and reseller of the Canadian Red Cross. These online courses are offered as an authorized reseller.</p><p>' + esc(crcRefundNote) + '</p><div class="grid three">' + (courses.length ? courses.map(redCrossCard).join('') : '<p>Contact us for current course availability.</p>') + '</div></section>';
}
function trainingCatalog() {
  const courses = products().filter(p => CatalogueSections.isTrainingProduct(p) && p.tag !== 'Canadian Red Cross');
  const catalog = expansionPage('Training & Courses', 'First aid, CPR and workplace training for individuals and organizations.', [
    ['First aid and CPR', 'Ask about emergency first aid, standard first aid, CPR/AED and basic life support options.'],
    ['Corporate training', 'Discuss group bookings and training at your workplace where appropriate.'],
    ['Workplace safety', 'Ask about available online and in-person safety courses. Course availability, certification and provider details are confirmed before booking.']
  ], 'Request Corporate Training', '/corporate-training');
  const serviceArea = FirstAidTrainingCopy.cardHtml(esc);
  const page = catalog.replace('<section class="section">', serviceArea + '<section class="section">') + '<section class="section"><h2>Online Courses</h2><p>Explore online course availability and enrollment inquiries.</p><a class="btn secondary" href="/online-courses" data-link>Canadian Red Cross Online Courses</a><h2>Available Training</h2><div class="grid three">' + (courses.length ? courses.map(productCard).join('') : '<p>Contact us for current courses and dates.</p>') + '</div></section>';
  return page.replace('</section>', '</section>' + trustStripMarkup());
}

function onlineCourses() {
  const courses = products().filter(product => product.category === 'Online Courses' && product.tag !== 'Canadian Red Cross' && !CatalogueSections.isSupplierTrainingCourse(product));
  const form = courses.length?'<form id="online-course-inquiry" class="card"><h2>Request Enrollment</h2>'+quoteGuardMarkup('online-website')+'<div class="form-grid"><div class="field"><label for="online-course">Course</label><select id="online-course" name="course">'+courses.map(course=>'<option value="'+esc(course.id)+'">'+esc(course.name)+'</option>').join('')+'</select></div><div class="field"><label for="online-language">Preferred language</label><select id="online-language" name="language"><option>English</option><option>French</option></select></div><div class="field"><label for="online-name">Participant name</label><input id="online-name" name="name" required maxlength="150"></div><div class="field"><label for="online-email">Participant email</label><input id="online-email" name="email" type="email" required maxlength="254"></div><div class="field"><label for="online-org">Organization</label><input id="online-org" name="organization" maxlength="150"></div><div class="field"><label for="online-phone">Phone</label><input id="online-phone" name="phone" type="tel" maxlength="50"></div></div><button class="btn" type="submit">Request Enrollment</button><div id="online-inquiry-message" role="status"></div></form>':'';
  return hero('Online Courses','Request online training and confirm enrollment with Soteria.','Contact Us')+trustStripMarkup()+redCrossSection()+'<section class="section"><p>Enrollment is arranged by Soteria. Course and language availability are confirmed before enrollment; access is confirmed afterward. '+esc(crcRefundNote)+'</p><div class="grid three">'+(courses.length?courses.map(productCard).join(''):'<p>Contact us for current course availability.</p>')+'</div>'+form+'</section>';
}

function readyPrefill() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    return JSON.parse(sessionStorage.getItem('soteria-ready-prefill') || 'null');
  } catch (error) { return null; }
}
function readyMark(on) {
  return on
    ? '<td class="ready-yes"><span aria-hidden="true">✓</span><span class="visually-hidden">Included</span></td>'
    : '<td><span class="visually-hidden">Not included</span></td>';
}
function readyComparisonTable() {
  const rows = [
    ['Pad and battery expiry tracking with reorder reminder emails', [1, 1, 1, 1]],
    ['Yearly AED and first aid kit inspection', [0, 1, 1, 1]],
    ['Inspection report and certificate', [0, 1, 1, 1]],
    ['Monthly inspections and reports', [0, 0, 1, 1]],
    ['Priority service', [0, 0, 1, 1]],
    ['Inventory tracking', [0, 0, 1, 1]],
    ['Yearly preparedness review', [0, 0, 1, 1]],
    ['Additional equipment and preparedness categories (fire extinguishers, eyewash, naloxone and more)', [0, 0, 0, 1]]
  ];
  const head = '<thead><tr><th scope="col">Feature</th><th scope="col">Bronze</th><th scope="col">Silver</th><th scope="col">Gold</th><th scope="col">Complete</th></tr></thead>';
  const body = rows.map((row) => '<tr><th scope="row">' + esc(row[0]) + '</th>' + row[1].map(readyMark).join('') + '</tr>').join('');
  const price = '<tr><th scope="row">Price</th><td>Free with AED purchase</td><td>Request a quote</td><td>Request a quote</td><td>Request a quote</td></tr>';
  return '<div class="table-wrap ready-compare"><table><caption>Soteria Ready package comparison</caption>' + head + '<tbody>' + body + price + '</tbody></table></div>';
}
function soteriaReady() {
  const prefill = readyPrefill();
  const fromAed = !!(prefill && prefill.fromAedOrder);
  const tiers = fromAed ? [
    ['Silver', 'Annual AED and first aid kit inspections, a report and certificate.'],
    ['Gold', 'Monthly inspections and reports, priority service, inventory tracking and an annual preparedness review.'],
    ['Complete', 'Gold services plus additional equipment and preparedness categories for review.']
  ] : [
    ['Bronze', 'Included with every AED purchase. Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.'],
    ['Silver', 'Annual AED and first aid kit inspections, a report and certificate.'],
    ['Gold', 'Monthly inspections and reports, priority service, inventory tracking and an annual preparedness review.'],
    ['Complete', 'Gold services plus additional equipment and preparedness categories for review.']
  ];
  const equipment = ['Fire extinguishers','Bleeding control kits','Eyewash stations','Oxygen kits','Naloxone kits','Emergency lighting','Exit maps','Emergency contacts','Emergency preparedness review'];
  return hero('Soteria Ready','Preparedness services tailored to your locations and equipment.','Contact Us')+'<section class="section"><div class="grid two">'+tiers.map(tier=>'<article><h2>'+esc(tier[0])+'</h2><p>'+esc(tier[1])+'</p><p><a href="#ready-inquiry">Request a quote</a></p></article>').join('')+'</div>'+readyComparisonTable()+'<p>Scope, pricing and service arrangements are confirmed in writing. Services do not guarantee legal compliance.</p><p>Includes Soteria Ready Bronze: Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.</p><form id="ready-inquiry" class="card"><h2>Request a Soteria Ready Quote</h2>'+quoteGuardMarkup('ready-website')+'<input type="hidden" name="aedModel" value="'+esc(fromAed?prefill.aedModels||'':'')+'"><input type="hidden" name="orderReference" value="'+esc(fromAed?prefill.reference||'':'')+'"><div class="form-grid"><div class="field"><label for="ready-tier">Package</label><select id="ready-tier" name="tier">'+tiers.map(tier=>'<option>'+esc(tier[0])+'</option>').join('')+'</select></div>'+[['aeds','Number of AEDs'],['kits','Number of first aid kits'],['buildings','Number of buildings'],['locations','Number of locations']].map(([name,label])=>'<div class="field"><label for="ready-'+name+'">'+label+'</label><input id="ready-'+name+'" name="'+name+'" type="number" min="0" max="10000" value="0"></div>').join('')+'<div class="field"><label for="ready-location">Service location</label><input id="ready-location" name="location" required maxlength="200"></div><div class="field"><label for="ready-name">Name</label><input id="ready-name" name="name" required maxlength="150"></div><div class="field"><label for="ready-organization">Organization</label><input id="ready-organization" name="organization" maxlength="150"></div><div class="field"><label for="ready-email">Email</label><input id="ready-email" name="email" type="email" required maxlength="254"></div><div class="field"><label for="ready-phone">Phone</label><input id="ready-phone" name="phone" type="tel" maxlength="50"></div><div class="field full"><label for="ready-needs">Additional needs</label><textarea id="ready-needs" name="needs" maxlength="2000"></textarea></div></div><fieldset><legend>Additional equipment and preparedness</legend>'+equipment.map((item,index)=>'<label><input type="checkbox" name="equipment" value="'+esc(item)+'"> '+esc(item)+'</label>').join(' ')+'</fieldset><button class="btn" type="submit">Request Quote</button><div id="ready-message" role="status"></div></form></section>';
}

const expansionRoutes = {
  '/admin/supplier': () => supplierAdminPage(),
  '/shop': shopEquipment,
  '/shop-equipment': shopEquipment,
  '/courses': trainingCatalog,
  '/online-courses': onlineCourses,
  '/soteria-ready': soteriaReady,
  '/medical-services': () => serviceOfferingPage(medicalServicesPage),
  '/emergency-management': () => serviceOfferingPage(emergencyManagementPage),
  '/health-safety': () => serviceOfferingPage(healthSafetyPage),
  '/corporate-training': () => businessInquiry('training'),
  '/medical-coverage-request': () => businessInquiry('medical'),
  '/about': aboutPage
};

function aboutPhoneLink() {
  if (typeof companyPhoneMarkup === 'function') return companyPhoneMarkup('about-cta-phone');
  return '<a class="contact-link about-cta-phone" data-company-phone href="tel:+15483782140">548-378-2140</a>';
}

function serviceEmailAddress() {
  if (typeof setting === 'function') {
    const email = String(setting('company_email') || '').trim();
    if (email) return email;
  }
  return 'josh@soteriaservices.net';
}

function serviceEmailLink() {
  const email = serviceEmailAddress();
  const shown = typeof safeEmailText === 'function' ? safeEmailText(email) : esc(email);
  return '<a class="contact-link about-cta-email" href="mailto:' + esc(email) + '">' + shown + '</a>';
}

function serviceOfferCard(offer) {
  return '<article class="card service-offer"><h2>' + esc(offer.title) + '</h2><p>' + esc(offer.summary) + '</p><h3>Who it\'s for</h3><p>' + esc(offer.who) + '</p><h3>What you get</h3><p>' + esc(offer.deliverable) + '</p></article>';
}

function serviceHowItWorks(steps) {
  return '<section class="section" id="how-it-works"><h2>How it works</h2><ol class="service-steps">' + steps.map((step, index) => '<li><strong>' + (index + 1) + '. ' + esc(step[0]) + '</strong><p>' + esc(step[1]) + '</p></li>').join('') + '</ol></section>';
}

function serviceRelatedLinks(intro, links) {
  return '<section class="section" id="related-services"><h2>Related services</h2><p>' + esc(intro) + '</p><div class="service-related">' + links.map((link) => '<a class="btn secondary" href="' + link[1] + '" data-link>' + esc(link[0]) + '</a>').join('') + '</div></section>';
}

function serviceCtaBanner(heading, summary) {
  return '<section class="about-cta" id="service-cta"><div class="about-cta-inner"><h2>' + esc(heading) + '</h2><p>' + esc(summary) + '</p><p class="about-cta-phone-line"><span>Phone</span> ' + aboutPhoneLink() + '</p><p class="about-cta-phone-line"><span>Email</span> ' + serviceEmailLink() + '</p><div class="actions"><a class="btn" href="/request-quote" data-link>Request a Quote</a></div></div></section>';
}

function serviceNotes(notes) {
  return '<section class="section service-notes" id="service-notes"><h2>Notes</h2><ul>' + notes.map((note) => '<li>' + esc(note) + '</li>').join('') + '</ul></section>';
}

function serviceOfferingPage(page) {
  const grid = page.offers.length === 3 ? 'three' : 'two';
  return hero(esc(page.title), esc(page.hero), 'Contact Us')
    + '<section class="section" id="service-offers"><div class="grid ' + grid + '">' + page.offers.map(serviceOfferCard).join('') + '</div></section>'
    + serviceHowItWorks(page.steps)
    + serviceRelatedLinks(page.relatedIntro, page.related)
    + serviceCtaBanner(page.ctaHeading, page.ctaSummary)
    + serviceNotes(page.notes);
}

const emergencyManagementPage = {
  title: 'Emergency Management',
  hero: 'Develop practical emergency response plans, test them with exercises, and strengthen emergency operations for your organization.',
  offers: [
    {
      title: 'Planning and assessment',
      summary: 'We develop emergency plans, hazard and risk assessments, business continuity plans, and preparedness programs that match your sites and operations.',
      who: 'Organizations and communities that need a written plan for emergencies, hazards, and continuity.',
      deliverable: 'A written plan tailored to your site, with assessment findings and recommended next steps.'
    },
    {
      title: 'Exercises and improvement',
      summary: 'We test and strengthen your emergency response with tabletop and functional exercises, after-action reviews, and improvement planning.',
      who: 'Teams that need to practise their plans and capture what to improve.',
      deliverable: 'An exercise, an after-action review, and an improvement plan your team can act on.'
    },
    {
      title: 'Emergency operations',
      summary: 'We build incident management procedures and emergency operations centre arrangements so response roles and coordination are clear.',
      who: 'Organizations that coordinate emergency response through incident management or an operations centre.',
      deliverable: 'Documented incident management procedures and emergency operations centre guidance.'
    },
    {
      title: 'IMS and EMO training',
      summary: 'We support IMS and EMO training for organizations preparing staff for incident management and emergency management roles.',
      who: 'Organizations that want staff prepared for incident management system and emergency management office responsibilities.',
      deliverable: 'A training arrangement scoped to your team, with official course delivery confirmed against the required authorization.'
    }
  ],
  steps: [
    ['Tell us about your needs', 'Share your organization, sites, and the preparedness work you need.'],
    ['We assess and recommend', 'We review current plans and recommend planning, exercises, or operations support.'],
    ['We deliver and document', 'We complete the agreed work and document the plan, findings, or exercise results.']
  ],
  relatedIntro: 'Medical coverage, workplace safety, equipment programs, and training sit on their own pages.',
  related: [
    ['Medical Services', '/medical-services'],
    ['Safety and Consulting', '/health-safety'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Ready to strengthen your emergency preparedness?',
  ctaSummary: 'Request a quote for planning, exercises, or emergency operations support.',
  notes: [
    'Official IMS and EMO course delivery is subject to the required authorization and permissions.',
    'Our services do not guarantee legal compliance.'
  ]
};

const medicalServicesPage = {
  title: 'Medical Services',
  hero: 'Plan medical support for your event or remote operation, then confirm coverage after we review your request.',
  offers: [
    {
      title: 'Event coverage',
      summary: 'We provide event first aid coverage, medical standby, incident documentation, AED availability, first aid station setup, planning, and post-event summaries.',
      who: 'Organizers of festivals, sporting events, concerts, community gatherings, workplace events, private events, training events, and public gatherings.',
      deliverable: 'Coverage planning, first aid station setup, incident documentation, and a post-event summary.'
    },
    {
      title: 'Remote medical coverage',
      summary: 'We arrange remote medical coverage for a site away from your main workplace.',
      who: 'Organizations that need medical coverage at a remote worksite.',
      deliverable: 'A coverage review based on the location, dates, and crew size, with availability and scope confirmed after the request.'
    }
  ],
  steps: [
    ['Tell us about your needs', 'Share the site, the dates, and how many people are expected.'],
    ['We assess and recommend', 'We review the request and recommend event or remote medical coverage.'],
    ['We deliver and document', 'We confirm arrangements after the request and document the coverage provided.']
  ],
  relatedIntro: 'Emergency planning, workplace safety, preparedness programs, and training are covered separately.',
  related: [
    ['Emergency Management', '/emergency-management'],
    ['Safety and Consulting', '/health-safety'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Ready to plan medical coverage?',
  ctaSummary: 'Request a quote for event coverage or remote medical coverage.',
  notes: [
    'Submitting a request does not confirm coverage.',
    'Availability and scope are confirmed after the request.',
    'This page does not confirm coverage.'
  ]
};

const healthSafetyPage = {
  title: 'Occupational Health & Safety',
  hero: 'Identify and close workforce training gaps, and strengthen workplace equipment and readiness.',
  offers: [
    {
      title: 'Workplace training',
      summary: 'We deliver workplace training in WHMIS, transportation of dangerous goods, PPE, fire safety, lockout/tagout, and confined space awareness.',
      who: 'Workplaces that need staff trained in these safety topics.',
      deliverable: 'Training sessions covering the workplace topics you need.'
    },
    {
      title: 'Training needs',
      summary: 'We assess training needs, workplace emergency procedures, and practical safety program support.',
      who: 'Organizations that need a clear picture of workforce training gaps and workplace procedures.',
      deliverable: 'A findings and recommendations report covering training needs, emergency procedures, and safety program support.'
    },
    {
      title: 'Equipment and readiness',
      summary: 'We support AED program development, first aid supplies, and compliance support for workplace readiness.',
      who: 'Workplaces building or maintaining first aid and AED readiness.',
      deliverable: 'AED program recommendations, first aid supply guidance, and compliance support.'
    }
  ],
  steps: [
    ['Tell us about your needs', 'Share your workplace, workforce, and the training or readiness support you need.'],
    ['We assess and recommend', 'We identify training gaps and recommend workplace training, procedures, or equipment support.'],
    ['We deliver and document', 'We complete the agreed training or readiness work and document what was delivered.']
  ],
  relatedIntro: 'Use these pages for emergency planning, medical coverage, equipment programs, and first aid training.',
  related: [
    ['Emergency Management', '/emergency-management'],
    ['Medical Services', '/medical-services'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Ready to close workforce training gaps?',
  ctaSummary: 'Request a quote for workplace training, training needs, or equipment and readiness support.',
  notes: [
    'Awareness courses are distinct from regulated certifications.',
    'Availability and qualifications are confirmed before booking.',
    'Our services do not guarantee legal compliance.'
  ]
};

function aboutPage() {
  const intro = 'Founded in 2017, Soteria Services is a Canadian emergency preparedness, health and safety, and training company headquartered in Wallaceburg, Ontario. We help businesses, industries, communities, and organizations protect their people, strengthen operational resilience, and prepare for emergencies through professional training, specialized equipment, consulting, and emergency response solutions. From everyday workplace safety to complex emergency preparedness, Soteria Services is your trusted partner in building safer, more resilient organizations.';
  const oneStop = 'We are a one-stop shop for emergency management, health and safety, and event medical and remote medical services: emergency action plans, trained personnel through first aid, CPR and AED training, first aid kits and AEDs, and business continuity plans.';
  const sections = [
    ['First aid and CPR/AED training', 'We provide first aid and CPR/AED training, including in-person First Aid and CPR training on request for companies and workplaces. Emergency management courses are part of the same work.'],
    ['AEDs, first aid kits, and safety supplies', 'We sell AEDs, first aid kits, and safety supplies online. Orders ship within Canada.'],
    ['Consulting', 'We offer emergency preparedness consulting for workplaces and organizations, including emergency management planning and health and safety consulting.'],
    ['One place for preparedness', oneStop],
    ['Soteria Ready', 'Soteria Ready offers preparedness services tailored to your locations and equipment. Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included. Other packages can include inspections, reports, and an annual preparedness review. Scope, pricing, and service arrangements are confirmed in writing.'],
    ['Who we serve', 'We work with workplaces, organizations, and community groups in Southwestern Ontario, including Chatham-Kent. In-person first aid and CPR training is available on request for companies and workplaces in southwestern Ontario, and we can travel further on request.'],
    ['Our purpose', 'Soteria Services exists because emergency preparedness should never be an afterthought. We help organizations protect their people through practical training, equipment, and planning.'],
    ['Be prepared.', 'Prepared Today. Protected Tomorrow. Our aim is planning and forethought, so that when the time comes you do not have to stress, because you are prepared and everything is already in place.']
  ];
  const articles = sections.map(section => {
    const paragraphs = Array.isArray(section[1]) ? section[1] : [section[1]];
    return '<article><h2>' + esc(section[0]) + '</h2>' + paragraphs.map(paragraph => '<p>' + esc(paragraph) + '</p>').join('') + '</article>';
  }).join('');
  const cta = '<section class="about-cta" id="about-cta"><div class="about-cta-inner"><h2>Is Your Organization Ready for an Emergency?</h2><p>Let us help you protect your people, strengthen your preparedness, and build a safer workplace.</p><p class="about-cta-phone-line"><span>Phone</span> ' + aboutPhoneLink() + '</p><div class="actions"><a class="btn" href="/request-quote" data-link>Request a Quote</a><a class="btn secondary" href="/contact" data-link>Speak With Our Team</a></div></div></section>';
  return hero(esc('About Soteria Services'), esc(intro), 'Contact Us') + '<section class="section" id="about-soteria"><p>' + esc('Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.') + '</p><div class="grid two">' + articles + '</div></section>' + cta;
}

document.addEventListener('input', event => {
  if (!['shop-search', 'shop-category'].includes(event.target.id)) return;
  shopResultPage = 1;
  paintShopResults();
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'online-course-inquiry') return;
  event.preventDefault();
  const form=event.target, data=new FormData(form), button=form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const course=products().find(product=>product.category==='Online Courses' && product.id===data.get('course'));
  if (!course) return setMessage('online-inquiry-message','<p class="notice" role="alert">This course is no longer available.</p>');
  button.disabled=true;
  try {
    const response=await fetch('/api/quote-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),organization:data.get('organization'),phone:data.get('phone'),serviceInterest:'Online course inquiry',message:'Course: '+course.name+' ['+course.id+']\nPreferred language: '+data.get('language'),...quoteGuardBody(data)})});
    const result=await jsonResponse(response);
    if (!response.ok) throw new Error(result.error||'Your inquiry could not be submitted.');
    setMessage('online-inquiry-message','<p class="notice">Your enrollment inquiry was received. Enrollment and access are not yet confirmed.</p>'); if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead('course_inquiry'); form.reset();
  } catch(error) { setMessage('online-inquiry-message','<p class="notice" role="alert">'+esc(error.message||'Your inquiry could not be submitted.')+'</p>'); }
  finally { button.disabled=false; }
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'ready-inquiry') return;
  event.preventDefault();
  const form = event.target, data = new FormData(form), button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  const fields = ['tier','aeds','kits','buildings','locations','location','needs'];
  const message = ['Soteria Ready package inquiry', ...fields.map(field=>field+': '+String(data.get(field)||'')), 'Additional equipment: '+data.getAll('equipment').join(', ')].join('\n');
  try {
    const response = await fetch('/api/quote-request', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ name:data.get('name'), organization:data.get('organization'), email:data.get('email'), phone:data.get('phone'), serviceInterest:'Soteria Ready', tier:data.get('tier'), deliveryLocation:data.get('location'), aedModel:data.get('aedModel'), orderReference:data.get('orderReference'), message, ...quoteGuardBody(data) }) });
    const result = await jsonResponse(response);
    if (!response.ok) throw new Error(result.error || 'Your request could not be submitted.');
    setMessage('ready-message','<p class="notice">Your request was received. Soteria Services will follow up.</p>'); if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead('quote'); form.reset();
  } catch (error) { setMessage('ready-message','<p class="notice" role="alert">'+esc(error.message||'Your request could not be submitted.')+'</p>'); }
  finally { button.disabled = false; }
});
document.addEventListener('change', event => {
  if (event.target.id === 'shop-category') event.target.dispatchEvent(new Event('input', { bubbles: true }));
});
document.addEventListener('click', event => {
  const button = event.target && event.target.closest && event.target.closest('[data-shop-page]');
  if (!button || button.disabled) return;
  const next = Number(button.getAttribute('data-shop-page'));
  if (!Number.isInteger(next) || next < 1) return;
  event.preventDefault();
  shopResultPage = next;
  paintShopResults();
  const results = document.getElementById('shop-results');
  if (results && results.scrollIntoView) results.scrollIntoView();
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'business-inquiry') return;
  event.preventDefault();
  const form = event.target, data = Object.fromEntries(new FormData(form)), button = form.querySelector('button[type="submit"]');
  const medical = form.dataset.kind === 'medical';
  const message = Object.entries(data).filter(([key, value]) => !['name','organization','email','phone','company_website','formRenderedAt','cf-turnstile-response','turnstileToken'].includes(key) && value).map(([key, value]) => key + ': ' + value).join('\n');
  button.disabled = true;
  try {
    const response = await fetch('/api/quote-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, serviceInterest: medical ? 'Event Medical' : 'First Aid Training', message }) });
    const result = await jsonResponse(response);
    if (!response.ok) throw new Error(result.error || 'Your inquiry could not be submitted.');
    setMessage('business-inquiry-message', '<p class="notice">Your inquiry was received. Soteria Services will follow up.</p>');
    if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead(medical ? 'contact' : 'course_inquiry');
    form.reset();
  } catch (error) {
    setMessage('business-inquiry-message', '<p class="notice" role="alert">' + esc(error.message) + '</p>');
  } finally { button.disabled = false; }
});
