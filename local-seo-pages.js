// City and regional landing pages for first aid, CPR, and AED sales.
// Loaded in the browser before expansion.js, and required by Node tests.
var LocalSeoPages = (function () {
  var PHONE = '548-378-2140';
  var EMAIL = 'josh@soteriaservices.net';
  var CITY_LINKS = [
    ['Wallaceburg', '/first-aid-training-wallaceburg'],
    ['Chatham-Kent', '/first-aid-training-chatham-kent'],
    ['Sarnia', '/first-aid-training-sarnia'],
    ['Windsor', '/first-aid-training-windsor'],
    ['London', '/first-aid-training-london']
  ];

  var pages = {
    '/first-aid-training-wallaceburg': {
      title: 'First Aid & CPR Training in Wallaceburg, ON | Soteria Services',
      description: 'Book in-person first aid, CPR and AED training in Wallaceburg with Soteria Services. Workplace courses, Canadian Red Cross certification, and AED sales from a local Chatham-Kent team.',
      h1: 'First Aid and CPR Training in Wallaceburg',
      place: 'Wallaceburg',
      summary: 'Soteria Services is based in Wallaceburg, Ontario, and supports local workplaces with first aid, CPR and AED training, AED sales, preparedness consulting, safety support, equipment and medical services.',
      servicesIntro: 'From our Wallaceburg base, local organizations can use the same services listed on the homepage: training, equipment, consulting, emergency management, medical coverage and Soteria Ready.',
      sections: [
        ['Training from a Wallaceburg company', 'Founded in 2017 and currently based in Wallaceburg, Ontario. In-person first aid and CPR courses are available on request for companies and workplaces here, including Basic First Aid, Intermediate First Aid, CPR/AED and Basic Life Support. Successful participants receive Canadian Red Cross certification on the courses that include it.'],
        ['Who we train in Wallaceburg', 'Local employers, municipal and community organizations, and teams that need workplace first aid coverage can request a course in Wallaceburg. Group and workplace bookings are available in Wallaceburg and across Chatham-Kent. Course availability, dates and certification details are confirmed before booking.'],
        ['AED sales for Wallaceburg workplaces', 'Wallaceburg businesses can also request AEDs, cabinets, pads, batteries and first aid kits. Soteria Ready Bronze is included with an AED purchase from us: we track pad and battery expiry dates and send reorder reminder emails. Replacement pads and batteries are not included. ' + installationNote()],
        ['Nearby communities', 'From Wallaceburg we also provide training across Chatham-Kent, including Chatham, Dresden, Blenheim, Tilbury and Ridgetown, and we travel to Sarnia, Windsor, London and other southwestern Ontario communities on request.']
      ]
    },
    '/first-aid-training-chatham-kent': {
      title: 'First Aid & CPR Training in Chatham-Kent | Soteria Services',
      description: 'First aid and CPR training for Chatham and Chatham-Kent workplaces. Soteria Services offers in-person courses, CPR/AED instruction, corporate bookings and AED program support.',
      h1: 'First Aid and CPR Training in Chatham-Kent',
      place: 'Chatham-Kent',
      summary: 'Companies and workplaces in Chatham and across Chatham-Kent can request first aid and CPR training, AED solutions, workplace safety support, emergency preparedness consulting and medical coverage from nearby Wallaceburg.',
      servicesIntro: 'Chatham-Kent workplaces can book training in Chatham or elsewhere in the municipality, and can also request the other homepage services for the same sites.',
      sections: [
        ['Courses for Chatham and Chatham-Kent', 'Training is available in Chatham-Kent (Chatham) for companies and workplaces. Soteria Services offers Basic First Aid (formerly Emergency First Aid), Intermediate First Aid (formerly Standard First Aid), blended Intermediate First Aid, CPR/AED and Basic Life Support. Courses are delivered as an authorized Canadian Red Cross training partner.'],
        ['On-site workplace training', 'Corporate bookings can be arranged at your workplace in Chatham or elsewhere in Chatham-Kent when scheduling and site details are confirmed. Share the course, participant numbers, preferred dates and any certification renewal deadlines when you request training.'],
        ['Communities across the municipality', 'Besides Chatham, we work with organizations in Wallaceburg, Dresden, Blenheim, Tilbury, Ridgetown and other Chatham-Kent communities. Soteria can travel further in southwestern Ontario on request, including Sarnia, Windsor and London.'],
        ['AED programs in Chatham-Kent', 'If your Chatham-Kent workplace also needs an AED, cabinets or replacement pads and batteries, see our AED sales and programs page. Soteria Ready can track expiry dates and send reorder reminders after you purchase an AED from us. ' + installationNote()]
      ]
    },
    '/first-aid-training-sarnia': {
      title: 'First Aid & CPR Courses in Sarnia-Lambton | Soteria Services',
      description: 'First aid and CPR courses for Sarnia and Lambton County workplaces. Request in-person training, CPR/AED instruction and corporate bookings from Soteria Services.',
      h1: 'First Aid and CPR Courses in Sarnia',
      place: 'Sarnia',
      summary: 'Sarnia and Lambton County workplaces can request first aid and CPR courses, AED solutions, health and safety consulting, emergency plans, equipment and medical coverage.',
      servicesIntro: 'For Sarnia-Lambton teams, training is one part of the work. The service pages below cover the rest of what Soteria already offers workplaces.',
      sections: [
        ['Sarnia and Lambton County training', 'Training is available in Lambton County (Sarnia) for companies and workplaces. Courses include first aid, CPR/AED and Professional Responder options such as Basic Life Support, Oxygen and Airways, First Responder and EMR, with availability confirmed before booking.'],
        ['Workplace and industrial teams', 'Sarnia-area employers can request group training for staff who need workplace first aid coverage. Tell us the course, location, participant count and preferred dates. Certification and provider details are confirmed before the session is booked.'],
        ['Nearby Lambton communities', 'We also serve organizations in Point Edward, Petrolia and nearby Lambton communities, and we can travel from Wallaceburg across Chatham-Kent. Windsor, London and other southwestern Ontario locations are available on request.'],
        ['AED sales for Sarnia workplaces', 'Sarnia businesses looking for an AED, cabinet, pads or batteries can request a quote. Soteria Ready Bronze is included when you purchase an AED from us, with pad and battery expiry tracking and reorder reminder emails. ' + installationNote()]
      ]
    },
    '/first-aid-training-windsor': {
      title: 'First Aid & CPR Training in Windsor-Essex | Soteria Services',
      description: 'First aid and CPR training for Windsor and Essex County workplaces. Request in-person courses, CPR/AED instruction and corporate bookings from Soteria Services.',
      h1: 'First Aid and CPR Training in Windsor',
      place: 'Windsor',
      summary: 'Windsor and Essex County companies can request first aid, CPR and AED training together with AED sales, Soteria Ready, workplace safety support, preparedness planning and medical services.',
      servicesIntro: 'Windsor-Essex organizations can start with a course or an AED quote, then use the linked pages for safety consulting, emergency management, equipment and medical coverage.',
      sections: [
        ['Windsor and Essex County courses', 'Training is available in Essex County (Windsor) for companies and workplaces. Soteria Services provides Basic and Intermediate First Aid, CPR/AED and related workplace courses as an authorized Canadian Red Cross training partner. Dates and certification details are confirmed before booking.'],
        ['Corporate training in Windsor', 'Windsor employers can request on-site or group training for their teams. Include the training location, requested course, number of participants, preferred dates and any renewal deadlines so we can confirm what is available.'],
        ['Essex County communities', 'Besides Windsor, we work with organizations in LaSalle, Tecumseh, Lakeshore, Leamington and Kingsville. Travel from Wallaceburg and Chatham-Kent is available, and Soteria can travel further in southwestern Ontario on request.'],
        ['AED programs for Windsor workplaces', 'Windsor and Essex County workplaces can request AEDs, pads, batteries, cabinets and first aid kits. After an AED purchase from us, Soteria Ready Bronze tracks expiry dates and sends reorder reminders. ' + installationNote()]
      ]
    },
    '/first-aid-training-london': {
      title: 'First Aid & CPR Training in London, ON | Soteria Services',
      description: 'First aid and CPR training for London, Ontario workplaces. Request in-person courses, CPR/AED instruction, corporate bookings and AED support from Soteria Services.',
      h1: 'First Aid and CPR Training in London, Ontario',
      place: 'London',
      summary: 'London, Ontario workplaces can request first aid, CPR and AED training, AED and first aid equipment, Soteria Ready, workplace safety consulting, emergency preparedness support and medical services.',
      servicesIntro: 'London clients can use these service pages for training dates, equipment, preparedness reviews and coverage requests, with local details confirmed before booking.',
      sections: [
        ['London workplace training', 'London organizations can request first aid and CPR training for their teams. Course options include Basic First Aid, Intermediate First Aid, CPR/AED and Basic Life Support, delivered as an authorized Canadian Red Cross training partner. Availability is confirmed before booking.'],
        ['Planning a London session', 'Share the workplace location, course, participant numbers and preferred dates. Group bookings are confirmed after we review scheduling, site details and certification needs. Course availability, certification and provider details are confirmed before booking.'],
        ['London and nearby communities', 'We serve London and nearby communities such as Strathroy, and we travel from Wallaceburg across Chatham-Kent, Sarnia-Lambton and Windsor-Essex. Soteria can travel further in southwestern Ontario on request.'],
        ['AED sales for London workplaces', 'London workplaces can request AED sales, cabinets, pads, batteries and first aid kits, plus Soteria Ready expiry tracking after an AED purchase from us. Replacement pads and batteries are not included in Bronze. ' + installationNote()]
      ]
    },
    '/aed-sales-chatham-kent': {
      title: 'AED Sales in Chatham-Kent & Southwestern Ontario | Soteria Services',
      description: 'AED sales, cabinets, pads, batteries and first aid kits for workplaces in Chatham-Kent and southwestern Ontario. Request a quote from Soteria Services in Wallaceburg.',
      h1: 'AED Sales in Chatham-Kent and Southwestern Ontario',
      place: 'Chatham-Kent',
      summary: 'Soteria Services supplies AEDs, cabinets, pads, batteries and first aid kits for workplaces in Wallaceburg, Chatham-Kent, Sarnia, Windsor, London and nearby communities, and offers the related training, preparedness and safety services those workplaces already use.',
      servicesIntro: 'An AED program in Chatham-Kent often sits beside training, Soteria Ready tracking, first aid kits, safety consulting and emergency planning. Those services are linked below.',
      sections: [
        ['AED programs for local workplaces', 'AED sales and program support are available for businesses and organizations in Chatham-Kent and across southwestern Ontario. Choose an AED, configure compatible add-ons, and request a quote. Soteria will confirm availability, accessory compatibility, tax and delivery.'],
        ['What workplaces can request', 'Workplaces can request AED devices, pads and batteries, cabinets and accessories, plus first aid kits and refills. Eligible Ontario constructors can review WSIB construction AED reimbursement details on the shop AED pages. Final eligibility is determined by WSIB.'],
        ['Soteria Ready after an AED purchase', 'Soteria Ready Bronze is included with an AED purchase from us: we keep track of pad and battery expiry dates and send reorder reminder emails. Replacement pads and batteries are not included. Other Soteria Ready packages can include inspections, reports and a yearly preparedness review.'],
        ['Where we supply AEDs', 'AED quotes are available for Wallaceburg, Chatham, Dresden, Blenheim, Tilbury, Ridgetown, Sarnia, Point Edward, Petrolia, Windsor, LaSalle, Tecumseh, Lakeshore, Leamington, Kingsville, London, Strathroy and nearby southwestern Ontario communities. ' + installationNote()]
      ]
    }
  };

  function encode(esc, value) {
    return typeof esc === 'function' ? esc(value) : String(value == null ? '' : value);
  }

  function installationApi() {
    if (typeof InstallationEligibility !== 'undefined' && InstallationEligibility) return InstallationEligibility;
    try { return require('./installation-eligibility'); } catch (error) { return null; }
  }

  function installationNote() {
    var api = installationApi();
    var eligible = api && api.eligibleCopy
      ? api.eligibleCopy
      : 'Free installation by Soteria for postal codes starting with N (Southwestern Ontario)';
    return eligible + '. Free installation is only available in those eligible postal codes. Outside eligible postal codes, shipping or installation can be quoted.';
  }

  function installationNoteHtml() {
    return '<p id="aed-installation-eligibility">' + installationNote() + ' <a href="/shop?category=aeds" data-link>Shop AEDs</a></p>';
  }

  function beyondAreasNote() {
    return 'Outside these areas? We serve clients across Canada upon request. Contact us for a quote on training, shipping or installation.';
  }

  function beyondAreasHtml() {
    return '<p id="serve-beyond-areas">' + beyondAreasNote() + ' <a href="/contact" data-link>Contact us</a></p>';
  }

  var SERVICES = [
    ['Training', 'First aid, CPR, and Professional Responder training for your organization.', '/courses'],
    ['Corporate training', 'Workplace first aid, CPR and AED training for your organization, plus online courses: WHMIS 2022, Transportation of Dangerous Goods (TDG), Transportation of Dangerous Goods – Energy Services, First Aid for Dogs & Cats, First Aid for Opioid Poisoning, Psychological First Aid – Self-Care, Psychological First Aid – Caring for Others, Bloodborne Pathogens, Bear Aware: Travelling in Bear Country, Bear Aware: Working in Bear Country, Confined Space Awareness, Personal Protective Equipment (PPE) Awareness, Fire Safety, Lockout/Tagout, Medical Terminology, and H2S Awareness.', '/corporate-training'],
    ['Equipment and AEDs', 'AEDs, first aid kits and safety supplies for your workplace.', '/shop'],
    ['Safety and Consulting', 'Workplace safety support and health and safety consulting.', '/health-safety'],
    ['Emergency Management', 'Emergency plans, exercises and preparedness program support.', '/emergency-management'],
    ['Medical Services', 'Event medical coverage and remote medical coverage.', '/medical-services'],
    ['Soteria Ready', 'Expiry tracking, inspections and preparedness reviews for the equipment at your locations.', '/soteria-ready']
  ];

  function servicesHtml(page, esc) {
    var cards = SERVICES.map(function (item) {
      return '<article class="card"><h3><a href="' + item[2] + '" data-link>' + encode(esc, item[0]) + '</a></h3><p>' + encode(esc, item[1]) + '</p></article>';
    }).join('');
    return '<section class="section" id="services-in-city"><h2>Services in ' + encode(esc, page.place) + '</h2><p>' + encode(esc, page.servicesIntro) + '</p><div class="grid two">' + cards + '</div></section>';
  }

  function cityNav(esc) {
    return '<p>First aid and CPR training pages: ' + CITY_LINKS.map(function (item) {
      return '<a href="' + item[1] + '" data-link>' + encode(esc, item[0]) + '</a>';
    }).join(' · ') + ' · <a href="/aed-sales-chatham-kent" data-link>AED sales in Chatham-Kent</a></p>';
  }

  function pageHtml(path, helpers) {
    var page = pages[path];
    if (!page) return '';
    var heroFn = (helpers && helpers.hero) || (typeof hero === 'function' ? hero : null);
    var encodeHtml = (helpers && helpers.esc) || (typeof esc === 'function' ? esc : null);
    var hero = typeof heroFn === 'function'
      ? heroFn(page.h1, page.summary, 'Request a Quote')
      : '<section class="hero"><div class="hero-inner"><div><h1>' + encode(encodeHtml, page.h1) + '</h1><p>' + encode(encodeHtml, page.summary) + '</p></div></div></section>';
    var articles = page.sections.map(function (section) {
      return '<article class="card"><h2>' + encode(encodeHtml, section[0]) + '</h2><p>' + encode(encodeHtml, section[1]) + '</p></article>';
    }).join('');
    var aedQuote = '/request-quote?service=' + encodeURIComponent('AED Sales');
    var trainingQuote = '/request-quote?service=' + encodeURIComponent('First Aid Training');
    var quoteHref = path === '/aed-sales-chatham-kent' ? aedQuote : trainingQuote;
    return hero
      + '<section class="section"><div class="grid two">' + articles + '</div>' + beyondAreasHtml() + '</section>'
      + servicesHtml(page, encodeHtml)
      + '<section class="section" id="local-seo-links"><div class="card"><h2>Courses, AED sales and contact</h2>'
      + '<p>See current <a href="/courses" data-link>first aid and CPR courses</a>, <a href="/online-courses" data-link>online courses</a>, <a href="/corporate-training" data-link>corporate training</a> and <a href="/aed-sales-programs" data-link>AED sales and programs</a>.</p>'
      + cityNav(encodeHtml)
      + '<p>Soteria Services · Wallaceburg, Ontario · <a href="tel:+15483782140">' + PHONE + '</a> · <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></p>'
      + (path === '/aed-sales-chatham-kent' || /AED/.test(page.sections.map(function (section) { return section[0]; }).join(' ')) ? installationNoteHtml() : '')
      + '<div class="actions"><a class="btn" href="' + quoteHref + '" data-link>Request a Quote</a><a class="btn secondary" href="/contact" data-link>Contact Soteria</a></div>'
      + '</div></section>';
  }

  function seo() {
    var out = {};
    Object.keys(pages).forEach(function (path) {
      out[path] = [pages[path].title, pages[path].description];
    });
    return out;
  }

  function routes(helpers) {
    var out = {};
    Object.keys(pages).forEach(function (path) {
      out[path] = function () { return pageHtml(path, helpers); };
    });
    return out;
  }

  return {
    pages: pages,
    paths: Object.keys(pages),
    cityLinks: CITY_LINKS,
    seo: seo,
    routes: routes,
    pageHtml: pageHtml,
    installationNote: installationNote,
    installationNoteHtml: installationNoteHtml,
    beyondAreasNote: beyondAreasNote,
    beyondAreasHtml: beyondAreasHtml,
    phone: PHONE,
    email: EMAIL
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = LocalSeoPages;
