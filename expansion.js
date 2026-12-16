const expansionSeo = {
  '/medical-services': ['Medical Services Ontario | Soteria Services', 'Request event, industrial and remote medical coverage for organizations and communities.'],
  '/remote-medical-services': ['Remote & Industrial Medical Services | Soteria Services', 'Explore remote medical coverage, rotational staffing inquiries and response planning for industrial and northern sites.'],
  '/emergency-management': ['Emergency Management Consulting Ontario | Soteria Services', 'Emergency response planning, preparedness assessments, exercises and incident management support for organizations and communities.'],
  '/health-safety': ['Workplace Health & Safety Training | Soteria Services', 'Workplace safety training and consultation inquiries, including WHMIS, PPE and emergency preparedness.'],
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
function shopResultsMarkup(inventory, query, category) {
  const q = String(query || '').trim().toLowerCase();
  const selected = String(category || '').trim().toLowerCase();
  const matches = inventory.filter((product) => {
    if (selected && String(product.category || '').trim().toLowerCase() !== selected) return false;
    if (!q) return true;
    return [product.name, product.description, product.category, product.part_number].some((value) => String(value || '').toLowerCase().includes(q));
  });
  if (!matches.length) return '<p>No matching products. Contact us for assistance.</p>';
  const groups = new Map();
  for (const product of matches) {
    const label = String(product.category || 'Other').trim() || 'Other';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(product);
  }
  return [...groups.entries()].map(([label, items]) => '<section class="shop-category" id="' + esc(categoryAnchor(label)) + '"><h2><a href="#' + esc(categoryAnchor(label)) + '">' + esc(label) + '</a></h2><div class="grid three">' + items.map(productCard).join('') + '</div></section>').join('');
}
function shopEquipment() {
  const inventory = products().filter(publicShopProduct);
  const categories = shopCategoryLabels(inventory);
  const requested = new URLSearchParams(location.search).get('category') || '';
  const selected = categories.find((category) => category.toLowerCase() === requested.trim().toLowerCase()) || '';
  return hero('Shop Equipment', 'Explore available AEDs, supplies and safety equipment.', 'Contact Us') + '<section class="section"><div class="form-grid"><div class="field"><label for="shop-search">Search products</label><input id="shop-search" type="search" placeholder="Search equipment"></div><div class="field"><label for="shop-category">Category</label><select id="shop-category"><option value="">All categories</option>' + categories.map(category => '<option value="'+esc(category)+'" '+(category===selected?'selected':'')+'>'+esc(category)+'</option>').join('') + '</select></div></div><div class="actions"><a class="btn secondary" href="/courses" data-link>All courses</a></div><div id="shop-results" style="margin-top:24px">' + shopResultsMarkup(inventory, '', selected) + '</div></section>';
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
    ? '<td>Yes<span class="visually-hidden">, included</span></td>'
    : '<td><span aria-hidden="true">—</span><span class="visually-hidden">Not included</span></td>';
}
function readyComparisonTable() {
  const rows = [
    ['Pad and battery expiry tracking with reorder reminder emails', [1, 1, 1, 1]],
    ['Yearly AED and first aid kit inspection', [0, 1, 0, 0]],
    ['Monthly inspections and reports', [0, 0, 1, 1]],
    ['Inspection report and certificate', [0, 1, 1, 1]],
    ['Priority service', [0, 0, 1, 1]],
    ['Inventory tracking', [0, 0, 1, 1]],
    ['Yearly preparedness review', [0, 0, 1, 1]],
    ['Additional equipment and preparedness categories (fire extinguishers, bleeding control kits, eyewash, oxygen, naloxone, emergency lighting, exit maps etc.)', [0, 0, 0, 1]]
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
  '/medical-services': () => expansionPage('Medical Services', 'Medical coverage inquiries for events, industrial operations and remote worksites.', [
    ['Event coverage', content('event-medical-services').body || 'Coverage can be discussed for festivals, sporting events, concerts, community gatherings and corporate events.'],
    ['Remote medical coverage', 'Request remote medical coverage for a site away from your main workplace. Share the location, dates and crew size. Sending a request does not confirm that coverage is available.'],
    ['What to include', 'Tell Soteria the site, the dates and how many people are expected. Soteria will follow up.'],
    ['Service arrangements', 'Availability and scope are confirmed by Soteria after the request. This page does not confirm coverage.']
  ], 'Request Medical Coverage', '/medical-coverage-request'),
  '/emergency-management': () => expansionPage('Emergency Management', 'Practical preparedness and response planning for organizations and communities.', [
    ['Planning and assessment', 'Discuss emergency plans, hazard and risk assessments, business continuity and preparedness program development.'],
    ['Exercises and improvement', 'Explore tabletop and functional exercises, after-action reviews and improvement planning.'],
    ['Emergency operations', 'Discuss incident management procedures and emergency operations centre development.'],
    ['IMS and EMO training', 'Interest in future training is welcome. Official course delivery is subject to the required authorization and permissions.']
  ], 'Request a Consultation', '/request-quote?service=Readiness+Assessment'),
  '/health-safety': () => expansionPage('Occupational Health & Safety', 'Workplace safety training and preparedness support tailored to your organization.', [
    ['Workplace training inquiries', 'Ask about WHMIS, transportation of dangerous goods, PPE, fire safety, lockout/tagout and confined space awareness.'],
    ['Training needs', 'Discuss training needs assessments, workplace emergency procedures and practical safety program support.'],
    ['Equipment and readiness', 'Explore AED program development, first aid supplies and compliance support.'],
    ['Training scope', 'Awareness courses are distinct from regulated certifications. Availability and qualifications are confirmed before booking.']
  ], 'Explore Soteria Ready', '/soteria-ready'),
  '/corporate-training': () => businessInquiry('training'),
  '/medical-coverage-request': () => businessInquiry('medical'),
  '/about': aboutPage
};

function aboutPhoneLink() {
  if (typeof companyPhoneMarkup === 'function') return companyPhoneMarkup('about-cta-phone');
  return '<a class="contact-link about-cta-phone" data-company-phone href="tel:+15483782140">548-378-2140</a>';
}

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
  const query = document.getElementById('shop-search').value;
  const category = document.getElementById('shop-category').value;
  document.getElementById('shop-results').innerHTML = shopResultsMarkup(products().filter(publicShopProduct), query, category);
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
