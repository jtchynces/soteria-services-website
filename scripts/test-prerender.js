const assert = require('node:assert/strict');
const fs = require('node:fs');
const { PUBLIC_PRERENDER_ROUTES, SHARE_IMAGE, SITE, prerenderPublicHtml } = require('../lib/prerender');

function meta(html, name) {
  const match = html.match(new RegExp('<meta ' + name + ' content="([^"]*)"'));
  assert.ok(match, name);
  return match[1];
}

function jsonLd(html) {
  const match = html.match(/<script type="application\/ld\+json" id="schema-json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'json-ld');
  return JSON.parse(match[1]);
}

(async () => {
  const shell = fs.readFileSync('index.html', 'utf8');
  assert.deepEqual(PUBLIC_PRERENDER_ROUTES, [
    '/',
    '/courses',
    '/shop',
    '/corporate-training',
    '/online-courses',
    '/about',
    '/contact',
    '/aed-configurator',
    '/aed-sales-programs',
    '/aed-sales-chatham-kent',
    '/first-aid-training-wallaceburg',
    '/first-aid-training-chatham-kent',
    '/first-aid-training-sarnia',
    '/first-aid-training-windsor',
    '/first-aid-training-london',
    '/emergency-management',
    '/health-safety',
    '/medical-coverage-request',
    '/medical-services',
    '/request-quote',
    '/soteria-ready',
    '/why-soteria',
    '/privacy-policy',
    '/terms-of-use',
    '/accessibility-statement'
  ]);
  assert.equal(await prerenderPublicHtml(shell, '/admin'), shell);
  assert.equal(await prerenderPublicHtml(shell, '/cart'), shell);
  assert.equal(await prerenderPublicHtml(shell, '/first-aid-training'), shell);

  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const redirect = vercel.redirects.find((item) => item.source === '/first-aid-training');
  assert.equal(redirect.destination, '/courses');
  assert.equal(redirect.permanent, true);
  const csp = vercel.headers[0].headers.find((header) => header.key === 'Content-Security-Policy').value;
  assert.match(csp, /script-src [^;]*'self'/);
  assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
  assert.match(csp, /'sha256-bIaVlZ7HW75i\+4zDNl56Yw9HwpygUnHJpF9pk6Cbmjs='/);

  const app = fs.readFileSync('app.js', 'utf8');
  assert.match(app, /prerender-route/);
  assert.match(app, /in-person-corporate-training/);
  assert.match(fs.readFileSync('scripts/build-static.js', 'utf8'), /route === 'courses' \? applyFirstAidTrainingHtml/);

  const pages = new Map();
  for (const route of PUBLIC_PRERENDER_ROUTES) {
    const html = await prerenderPublicHtml(shell, route);
    assert.equal(await prerenderPublicHtml(html, route), html, route + ' prerender should be stable');
    pages.set(route, html);
  }

  const titles = new Set();
  const descriptions = new Set();
  for (const [route, html] of pages) {
    const canonical = route === '/' ? SITE + '/' : SITE + route;
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const description = meta(html, 'name="description"');
    assert.ok(title.length > 10, route);
    assert.ok(description.length >= 30, route);
    assert.equal(titles.has(title), false, title);
    assert.equal(descriptions.has(description), false, description);
    titles.add(title);
    descriptions.add(description);
    assert.equal(meta(html, 'property="og:title"'), title);
    assert.equal(meta(html, 'property="og:description"'), description);
    assert.equal(meta(html, 'property="og:url"'), canonical);
    assert.equal(meta(html, 'property="og:image"'), SHARE_IMAGE);
    assert.match(html, new RegExp('<link rel="canonical" href="' + canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
    assert.match(html, new RegExp('<main id="app"><div id="prerender-route" hidden data-prerender="' + route + '"></div>'));
    const main = html.match(/<main id="app">[\s\S]*?<\/main>/);
    assert.ok(main, route);
    assert.match(main[0], /<h1[\s>]/);
    assert.doesNotMatch(main[0], /<script\b/i);
    assert.doesNotMatch(html, /href="\/products\/sos-/);
    assert.doesNotMatch(html, /founded in 2017 in Wallaceburg/i);
    if (route === '/shop') {
      assert.match(html, /href="\/products\/zoll-aed-plus"/);
      assert.match(html, /id="shop-search"/);
      assert.match(html, /shop-category-nav/);
      assert.match(html, /href="\/shop\?category=aeds"/);
      assert.match(main[0], /id="wsib-aed-reimbursement"/);
      assert.match(main[0], /\$2,500 per AED/);
      assert.match(main[0], /href="https:\/\/www\.wsib\.ca\/en\/AED" target="_blank" rel="noopener noreferrer"/);
      assert.doesNotMatch(main[0], /Soteria Pulse|sostor|SOS Emergency|Joshua|Chynces/i);
    }
    const schema = jsonLd(html);
    assert.doesNotMatch(JSON.stringify(schema), /\/products\/sos-/);
    assert.equal(schema['@context'], 'https://schema.org');
    if (route === '/') {
      assert.equal(html.includes('First Aid &amp; CPR Training and AED Sales | Wallaceburg &amp; Chatham-Kent | Soteria Services'), true);
      const business = schema['@graph'].find((node) => node['@type'] === 'MedicalBusiness');
      const names = business.areaServed.map((area) => area.name || area);
      const organization = schema['@graph'].find((node) => node['@type'] === 'Organization');
      const redCrossRole = 'Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.';
      const definition = 'Soteria Services provides emergency preparedness, workplace safety, professional training, AED solutions and medical services to businesses, industries, communities and organizations across Southwestern Ontario. Founded in 2017 and currently based in Wallaceburg, Ontario.';
      const orgDescription = definition + ' ' + redCrossRole;
      assert.ok(organization);
      assert.equal(organization.description, orgDescription);
      assert.equal(business.description, orgDescription);
      assert.equal(organization.foundingDate, '2017');
      assert.equal(business.foundingDate, '2017');
      assert.equal(organization.founder, undefined);
      assert.equal(business.founder, undefined);
      assert.ok(organization.sameAs.includes('https://www.linkedin.com/company/soteria-services'));
      assert.ok(business.sameAs.includes('https://www.facebook.com/p/Soteria-Services-61587248365823/'));
      assert.equal(organization.telephone, '+1-548-378-2140');
      assert.equal(business.telephone, '+1-548-378-2140');
      assert.ok(names.includes('southwestern Ontario'));
      assert.match(main[0], /<h1>Your Partner in Safety, Preparedness and Emergency Response<\/h1>/);
      assert.match(main[0], /First aid, CPR, and Professional Responder training for your organization\./);
      assert.match(main[0], /Workplace first aid, CPR and AED training for your organization, plus <a class="home-training-courses" href="\/courses" data-link>online courses<\/a> like WHMIS, Transportation of Dangerous Goods and more\./);
      assert.doesNotMatch(main[0], /plus online courses: WHMIS 2022/);
      assert.match(main[0], /Soteria Services provides emergency preparedness, workplace safety, first aid, CPR and WHMIS training, professional training, AED sales and medical services to businesses, industries, communities and organizations across Southwestern Ontario, including Chatham-Kent, Sarnia-Lambton, Windsor-Essex and London\. Founded in 2017\. Currently based in Wallaceburg, Ontario\./);
      assert.doesNotMatch(html, /founded in 2017 in Wallaceburg/i);
      assert.doesNotMatch(main[0], /Founded in 2017 and based in Wallaceburg, Ontario, we provide first aid, CPR and AED training and AED sales/);
      assert.match(main[0], /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
      assert.doesNotMatch(main[0], /anywhere in Ontario|further afield/i);
      assert.doesNotMatch(main[0], /id="communities-we-serve"|Communities we serve/);
      assert.doesNotMatch(main[0], /Dresden, Blenheim, Tilbury and Ridgetown/);
      const homeHero = main[0].match(/<section class="hero home-hero">[\s\S]*?<\/section>/);
      assert.ok(homeHero);
      assert.match(homeHero[0], /Soteria Services provides emergency preparedness, workplace safety, first aid, CPR and WHMIS training, professional training, AED sales and medical services to businesses, industries, communities and organizations across Southwestern Ontario, including Chatham-Kent, Sarnia-Lambton, Windsor-Essex and London\. Founded in 2017\. Currently based in Wallaceburg, Ontario\./);
      assert.match(homeHero[0], /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
      assert.doesNotMatch(homeHero[0], /AED solutions and medical services/);
      assert.doesNotMatch(homeHero[0], /Dresden|Point Edward|LaSalle|Strathroy/);
      assert.match(html, /href="\/aed-sales-programs"/);
      assert.match(html, /href="\/online-courses"/);
      assert.match(html, /href="\/first-aid-training-wallaceburg"/);
      assert.match(html, /href="\/first-aid-training-chatham-kent"/);
      assert.match(html, /href="\/first-aid-training-sarnia"/);
      assert.match(html, /href="\/first-aid-training-windsor"/);
      assert.match(html, /href="\/first-aid-training-london"/);
      assert.match(html, /href="\/aed-sales-chatham-kent"/);
      assert.match(html, /Wallaceburg, Ontario/);
      assert.match(html, /josh@soteriaservices\.net/);
      assert.match(main[0], /Protect your people\. Strengthen your organization\. Be ready when it matters most\./);
      assert.match(html, /First Aid &amp; CPR Training and AED Sales \| Wallaceburg &amp; Chatham-Kent \| Soteria Services/);
      assert.match(html, /serving Chatham-Kent, Sarnia, Windsor, London and southwestern Ontario/);
      assert.match(main[0], /id="home-cta"/);
      assert.match(main[0], /548-378-2140/);
      assert.doesNotMatch(main[0], /Joshua|Chynces|one-stop shop|mask fit|Soteria Pulse/i);
      assert.doesNotMatch(main[0], /mass respirator fit testing for teams/);
      assert.doesNotMatch(main[0], /mass casualty/);
      assert.equal(organization.memberOf, undefined);
      assert.equal(organization.award, undefined);
      assert.equal(business.memberOf, undefined);
      assert.equal(business.award, undefined);
      assert.ok(schema['@graph'].some((node) => node['@type'] === 'WebSite'));
      assert.equal(business.email, 'josh@soteriaservices.net');
      assert.equal(business.address.addressLocality, 'Wallaceburg');
      assert.equal(business.address.streetAddress, undefined);
      for (const name of ['Wallaceburg', 'Chatham-Kent', 'Sarnia', 'Windsor', 'London', 'southwestern Ontario']) {
        assert.ok(names.includes(name), name);
      }
      assert.doesNotMatch(JSON.stringify(schema), /Soteria Pulse|pulse\.soteriaservices\.net/);
      assert.doesNotMatch(JSON.stringify(schema), /555-0100/);
    }
    if (route === '/courses') {
      assert.match(html, /First Aid &amp; CPR Training in Chatham-Kent, Sarnia and Windsor \| Soteria Services/);
      assert.match(html, /<h1>First Aid and CPR Training in Chatham-Kent, Sarnia and Windsor<\/h1>/);
      assert.match(html, /id="in-person-corporate-training"/);
      assert.match(html, /Lambton County \(Sarnia\), Chatham-Kent \(Chatham\), and Essex County \(Windsor\)/);
      assert.match(html, /southwestern Ontario across those three counties/);
      assert.match(html, /Soteria can travel further on request/);
      assert.match(html, /in-person First Aid and CPR training on request for companies and workplaces/);
      assert.doesNotMatch(html, /href="\/first-aid-training"/);
      assert.doesNotMatch(html, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
      assert.equal(schema['@type'], 'Course');
      assert.deepEqual(schema.provider.areaServed, ['Lambton County', 'Chatham-Kent', 'Essex County', 'Ontario']);
      assert.equal(schema.provider.description, 'Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.');
      assert.equal(schema.provider.memberOf, undefined);
      assert.equal(schema.provider.award, undefined);
      assert.match(html, /Courses delivered as an authorized Canadian Red Cross training partner\./);
      assert.match(html, /Download course info sheet \(PDF\)/);
      assert.match(html, /href="\/assets\/course-sheets\/first-aid-cpr-program\.pdf" target="_blank" rel="noopener noreferrer"/);
      assert.match(html, /href="\/assets\/course-sheets\/basic-life-support\.pdf" target="_blank"/);
      assert.match(html, /href="\/assets\/course-sheets\/oxygen-therapy\.pdf" target="_blank"/);
      assert.match(html, /href="\/assets\/course-sheets\/first-responder\.pdf" target="_blank"/);
      assert.match(html, /href="\/assets\/course-sheets\/emergency-medical-responder\.pdf" target="_blank"/);
    } else if (route === '/online-courses' || route === '/corporate-training') {
      if (route === '/corporate-training') {
        assert.match(main[0], /Plan workplace first aid, CPR and AED training for your team in Wallaceburg, Chatham-Kent and southwestern Ontario\./);
        assert.doesNotMatch(main[0], /plus online courses: WHMIS 2022/);
      }
      assert.equal(schema['@type'], 'Course');
      assert.equal(schema.provider.description, 'Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.');
      assert.equal(schema.provider.memberOf, undefined);
      assert.equal(schema.provider.award, undefined);
    } else if (['/about', '/contact', '/privacy-policy', '/terms-of-use', '/accessibility-statement'].includes(route)) {
      assert.equal(schema['@type'], 'WebPage');
      assert.notEqual(schema['@type'], 'Service');
      assert.notEqual(schema['@type'], 'Course');
    } else if (['/emergency-management', '/health-safety', '/medical-services'].includes(route)) {
      const offerings = {
        '/emergency-management': ['Planning and assessment', 'Exercises and improvement', 'Emergency operations', 'IMS and EM training'],
        '/medical-services': ['Event coverage', 'Remote medical coverage'],
        '/health-safety': ['Workplace training', 'Training needs', 'Equipment and readiness']
      }[route];
      assert.equal(schema['@type'], undefined);
      assert.ok(Array.isArray(schema['@graph']));
      assert.deepEqual(schema['@graph'].map((node) => node['@type']), offerings.map(() => 'Service'));
      assert.deepEqual(schema['@graph'].map((node) => node.name), offerings);
      assert.match(main[0], /Who it(?:'|&#39;)s for/);
      assert.match(main[0], /What you get/);
      assert.match(main[0], /How it works/);
      assert.match(main[0], /Related services/);
      assert.match(main[0], /id="service-cta"/);
      assert.match(main[0], /Request a Quote/);
      assert.match(main[0], /548-378-2140/);
      assert.match(main[0], /josh@soteriaservices.net/);
      assert.match(main[0], /id="service-notes"/);
      assert.doesNotMatch(main[0], /\b(ask about|discuss|explore|inquire)\b/i);
      assert.doesNotMatch(main[0], /content\(/);
      if (route === '/emergency-management') {
        assert.match(main[0], /IMS and EM training/);
        assert.match(main[0], /Emergency Operations Centres/);
        assert.match(main[0], /business continuity plans/);
        assert.match(main[0], /HIRA \(Hazard Identification and Risk Assessment\)/);
        assert.match(main[0], /emergency response plans/);
        assert.match(html, /HIRA/);
        assert.doesNotMatch(main[0], /\bEMO\b/);
        assert.doesNotMatch(JSON.stringify(schema), /\bEMO\b/);
      }
      if (route === '/medical-services') {
        assert.match(main[0], /remote workplaces and camps/);
        assert.match(main[0], /remote mines/);
        assert.match(html, /remote workplaces and camps/);
      }
    } else if (route !== '/') {
      assert.equal(schema['@type'], 'Service');
    }
    const snippets = {
      '/shop': 'id="shop-search"',
      '/corporate-training': 'id="business-inquiry"',
      '/online-courses': 'Canadian Red Cross Online Courses',
      '/about': 'Founded in 2017',
      '/contact': 'mailto:josh@soteriaservices.net',
      '/aed-configurator': 'id="aed-configurator-picker"',
      '/aed-sales-programs': 'AED Sales and AED Programs for Workplaces',
      '/aed-sales-chatham-kent': 'AED Sales in Chatham-Kent and Southwestern Ontario',
      '/first-aid-training-wallaceburg': 'First Aid and CPR Training in Wallaceburg',
      '/first-aid-training-chatham-kent': 'First Aid and CPR Training in Chatham-Kent',
      '/first-aid-training-sarnia': 'First Aid and CPR Courses in Sarnia',
      '/first-aid-training-windsor': 'First Aid and CPR Training in Windsor',
      '/first-aid-training-london': 'First Aid and CPR Training in London, Ontario',
      '/emergency-management': 'authorization',
      '/health-safety': 'WHMIS',
      '/medical-coverage-request': 'evacuation arrangements',
      '/medical-services': 'Event coverage',
      '/request-quote': 'id="quote-form"',
      '/soteria-ready': 'id="ready-inquiry"',
      '/why-soteria': 'Why Soteria?',
      '/privacy-policy': 'Privacy Policy',
      '/terms-of-use': 'Terms of Use',
      '/accessibility-statement': 'Accessibility'
    };
    if (snippets[route]) assert.match(main[0], new RegExp(snippets[route].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), route);
    if (route === '/aed-configurator') {
      assert.match(main[0], /id="wsib-aed-reimbursement"/);
      assert.match(main[0], /June 30, 2027/);
      assert.match(main[0], /July 31, 2027/);
      assert.match(main[0], /Soteria Ready/);
      assert.match(main[0], /josh@soteriaservices\.net/);
      assert.match(main[0], /548-378-2140/);
      assert.match(main[0], /href="https:\/\/www\.wsib\.ca\/en\/AED" target="_blank" rel="noopener noreferrer"/);
      assert.doesNotMatch(main[0], /Soteria Pulse|sostor|SOS Emergency|Joshua|Chynces/i);
    }
    assert.match(html, /<p>Authorized training partner and reseller of the Canadian Red Cross\.<\/p>/);
    if (route === '/about') {
      assert.match(main[0], /Founded in 2017 and currently based in Wallaceburg, Ontario\. Soteria Services is a Canadian emergency preparedness, health and safety, and training company\./);
      assert.doesNotMatch(html, /founded in 2017 in Wallaceburg/i);
      assert.match(main[0], /Soteria Services is an authorized training partner and reseller of the Canadian Red Cross\./);
      assert.match(main[0], /Southwestern Ontario/);
      assert.match(main[0], /Chatham-Kent/);
      assert.match(main[0], /one-stop shop for emergency management, health and safety, and event medical and remote medical services/);
      assert.match(main[0], /business continuity plans/);
      assert.doesNotMatch(main[0], /respirator|mask fit|fit testing/i);
      assert.match(main[0], /Is Your Organization Ready for an Emergency\?/);
      assert.match(main[0], /Let us help you protect your people, strengthen your preparedness, and build a safer workplace\./);
      assert.match(main[0], /href="\/request-quote"/);
      assert.match(main[0], /Speak With Our Team/);
      assert.match(main[0], /href="tel:\+15483782140"/);
      assert.match(main[0], />548-378-2140</);
      assert.doesNotMatch(main[0], /Joshua|Josh|Chynces|josh@/i);
      assert.doesNotMatch(html, /Joshua|Chynces/i);
      assert.doesNotMatch(JSON.stringify(schema), /Joshua|Chynces|founder|Person/i);
    }
    if (route === '/contact') {
      assert.match(main[0], /href="tel:\+15483782140"/);
      assert.match(main[0], />548-378-2140</);
      assert.match(main[0], /Wallaceburg, Ontario/);
      assert.match(main[0], /josh@soteriaservices\.net/);
      assert.match(main[0], /<h1>Contact Soteria Services in Wallaceburg<\/h1>/);
      assert.match(main[0], /postal codes starting with N/);
    }
    if (route === '/aed-sales-programs' || route === '/aed-sales-chatham-kent' || /^\/first-aid-training-/.test(route)) {
      assert.match(main[0], /id="aed-installation-eligibility"/);
      assert.match(main[0], /Free installation by Soteria for postal codes starting with N/);
      assert.match(main[0], /Outside eligible postal codes, shipping or installation can be quoted/);
    }
    if (/^\/first-aid-training-/.test(route) || route === '/aed-sales-chatham-kent') {
      assert.match(main[0], /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
      assert.match(main[0], /id="services-in-city"/);
      assert.match(main[0], /Services in /);
      assert.match(main[0], /href="\/health-safety"/);
      assert.match(main[0], /href="\/emergency-management"/);
      assert.match(main[0], /href="\/medical-services"/);
      assert.match(main[0], /href="\/soteria-ready"/);
      assert.match(main[0], /href="\/shop"/);
      assert.match(main[0], /Workplace first aid, CPR and AED training for your organization, plus online courses: WHMIS 2022, Transportation of Dangerous Goods \(TDG\), Transportation of Dangerous Goods – Energy Services, First Aid for Opioid Poisoning, Psychological First Aid – Self-Care, Psychological First Aid – Caring for Others, Bloodborne Pathogens, Bear Aware: Travelling in Bear Country, Bear Aware: Working in Bear Country, Confined Space Awareness, Personal Protective Equipment \(PPE\) Awareness, Fire Safety, Lockout\/Tagout, Medical Terminology, and H2S Awareness\./);
      assert.doesNotMatch(main[0], /First Aid for Dogs &amp; Cats/);
      assert.doesNotMatch(main[0], /anywhere in Ontario|further afield|mask fit|Soteria Pulse|Paramedic/i);
    }
    assert.match(html, /class="nav-quote" href="\/request-quote"/);
    assert.match(html, /class="footer-phone" data-company-phone href="tel:\+15483782140">548-378-2140</);
    if (route === '/online-courses') {
      assert.match(main[0], /These online courses are offered as an authorized reseller\./);
      assert.match(main[0], /id="online-enrollment"/);
      assert.match(main[0], /Community Safety/);
      assert.match(main[0], /Workplace Safety/);
      assert.doesNotMatch(main[0], /data-image-placeholder=/);
    }
    if (route === '/courses') {
      assert.match(main[0], /Basic Life Support/);
      assert.match(main[0], /40 hours/);
      assert.match(main[0], /Download course info sheet \(PDF\)/);
      assert.doesNotMatch(main[0], /A basic life support course/);
      assert.doesNotMatch(main[0], /course-facts|What you learn|CPR A|6\.5 hours|13 hours|minimum of 7 hours|minimum of 14 hours/);
      assert.match(main[0], /1-day in-person course/);
      assert.match(main[0], /2-day in-person course/);
      assert.match(main[0], /online learning followed by 1 day in class/);
    }
    assert.doesNotMatch(html, /mask fit|fit testing|respirator fit/i);
    assert.doesNotMatch(html, /Soteria Pulse/);
    assert.doesNotMatch(html, /pulse\.soteriaservices\.net/);
    const images = [...html.matchAll(/<img\b[^>]*\bsrc="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
    for (const src of images) assert.match(src, /^https:\/\/cdn\.shopify\.com\//, src);
  }

  console.log('Prerendered public page checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
