const assert = require('node:assert/strict');
const fs = require('node:fs');
const LocalSeoPages = require('../local-seo-pages');
const { PUBLIC_PAGES } = require('./generate-sitemap');
const { APP_ROUTES } = require('../lib/site-routes');
const { PUBLIC_PRERENDER_ROUTES, prerenderPublicHtml } = require('../lib/prerender');
const structured = require('../lib/structured-data');

const FORBIDDEN = /Paramedic|Paramedic-led|Soteria Pulse|Joshua|Chynces|\bSOS\b|SOSTOR|mask fit|fit testing/i;
const FOUNDING_LOCATION = /founded in 2017 in Wallaceburg/i;
const SITE_COPY_FILES = [
  'index.html',
  '404.html',
  'app.js',
  'expansion.js',
  'local-seo-pages.js',
  'lib/content.js'
];

(async () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /Wallaceburg, Ontario/);
  assert.match(html, /548-378-2140/);
  assert.match(html, /josh@soteriaservices\.net/);
  assert.match(html, /href="\/aed-sales-programs"/);
  assert.match(html, /href="\/online-courses"/);
  assert.match(html, /href="\/courses"/);
  assert.match(html, /href="\/first-aid-training-wallaceburg"/);
  assert.match(html, /href="\/first-aid-training-chatham-kent"/);
  assert.match(html, /href="\/first-aid-training-sarnia"/);
  assert.match(html, /href="\/first-aid-training-windsor"/);
  assert.match(html, /href="\/first-aid-training-london"/);
  assert.match(html, /href="\/aed-sales-chatham-kent"/);
  assert.doesNotMatch(html, /Communities we serve/);
  assert.doesNotMatch(html, /streetAddress|PO Box|N8A/i);
  assert.doesNotMatch(html, FORBIDDEN);
  assert.doesNotMatch(html, FOUNDING_LOCATION);
  for (const file of SITE_COPY_FILES) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), FOUNDING_LOCATION, file);
  }

  const business = require('../config/business');
  assert.equal(business.googleBusinessProfileUrl, '');
  assert.ok(business.sameAs.includes('https://www.linkedin.com/company/soteria-services'));
  assert.ok(business.sameAs.includes('https://www.facebook.com/p/Soteria-Services-61587248365823/'));

  const withGbp = structured.homepageGraph({
    googleBusinessProfileUrl: 'https://maps.google.com/?cid=soteria',
    sameAs: business.sameAs
  });
  structured.assertHomepage(withGbp);
  assert.doesNotMatch(JSON.stringify(withGbp), FOUNDING_LOCATION);
  const biz = withGbp['@graph'].find((node) => node['@type'] === 'MedicalBusiness');
  assert.ok(biz.sameAs.includes('https://maps.google.com/?cid=soteria'));
  assert.equal(biz.address.streetAddress, undefined);

  const titles = new Set();
  const bodies = [];
  for (const path of LocalSeoPages.paths) {
    const page = LocalSeoPages.pages[path];
    assert.ok(PUBLIC_PAGES.includes(path), path);
    assert.ok(APP_ROUTES.includes(path.slice(1)), path);
    assert.ok(PUBLIC_PRERENDER_ROUTES.includes(path), path);
    assert.match(page.title, new RegExp(page.h1.split(' ').slice(-1)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|Wallaceburg|Chatham-Kent|Sarnia|Windsor|London|Southwestern', 'i'));
    assert.match(page.h1, /Wallaceburg|Chatham-Kent|Sarnia|Windsor|London/);
    assert.equal(titles.has(page.title), false, page.title);
    titles.add(page.title);
    const markup = LocalSeoPages.pageHtml(path, { esc: (value) => String(value || '') });
    assert.match(markup, /href="\/courses"/);
    assert.match(markup, /id="services-in-city"/);
    assert.match(markup, new RegExp('Services in ' + page.place.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    for (const href of ['/courses', '/corporate-training', '/shop', '/health-safety', '/emergency-management', '/medical-services', '/soteria-ready']) {
      assert.match(markup, new RegExp('href="' + href + '"'), path + ' ' + href);
    }
    assert.match(markup, /First aid, CPR, and Professional Responder training for your organization\./);
    assert.match(markup, /Workplace first aid, CPR and AED training for your organization, plus online courses: WHMIS 2022, Transportation of Dangerous Goods \(TDG\), Transportation of Dangerous Goods – Energy Services, First Aid for Opioid Poisoning, Psychological First Aid – Self-Care, Psychological First Aid – Caring for Others, Bloodborne Pathogens, Bear Aware: Travelling in Bear Country, Bear Aware: Working in Bear Country, Confined Space Awareness, Personal Protective Equipment \(PPE\) Awareness, Fire Safety, Lockout\/Tagout, Medical Terminology, and H2S Awareness\./);
    assert.doesNotMatch(markup, /First Aid for Dogs & Cats/);
    assert.match(markup, /Workplace safety support and health and safety consulting\./);
    assert.match(markup, /Emergency plans, exercises and preparedness program support\./);
    assert.match(markup, /Event medical coverage and remote medical coverage\./);
    assert.match(markup, /href="\/aed-sales-programs"/);
    assert.match(markup, /href="\/contact"/);
    assert.match(markup, /Request a Quote/);
    assert.match(markup, /Wallaceburg, Ontario/);
    assert.match(markup, /postal codes starting with N/);
    assert.match(markup, /Free installation is only available in those eligible postal codes/);
    assert.match(markup, /Outside eligible postal codes, shipping or installation can be quoted/);
    assert.match(markup, /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
    assert.doesNotMatch(markup, /anywhere in Ontario|further afield/i);
    assert.doesNotMatch(markup, /Free installation[^.]*London|free installation anywhere/i);
    assert.doesNotMatch(markup, FORBIDDEN);
    bodies.push(page.sections.map((section) => section[1]).join(' '));
    const rendered = await prerenderPublicHtml(html, path);
    assert.match(rendered, new RegExp('<title>' + page.title.replace(/&/g, '&amp;').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</title>'));
    assert.match(rendered, new RegExp('<h1>' + page.h1.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</h1>'));
    assert.match(rendered, new RegExp('rel="canonical" href="https://www\\.soteriaservices\\.net' + path + '"'));
    assert.doesNotMatch(rendered, /name="robots" content="noindex"/);
    assert.doesNotMatch(rendered, FOUNDING_LOCATION, path);
    assert.doesNotMatch(markup, FOUNDING_LOCATION, path);
  }
  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      assert.notEqual(bodies[i], bodies[j]);
    }
  }

  for (const path of ['/', '/about']) {
    const rendered = await prerenderPublicHtml(html, path);
    assert.doesNotMatch(rendered, FOUNDING_LOCATION, path);
  }

  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const path of ['/courses', '/aed-sales-programs', '/online-courses', ...LocalSeoPages.paths]) {
    assert.match(sitemap, new RegExp('<loc>https://www\\.soteriaservices\\.net' + path + '</loc>'));
  }

  console.log('Local SEO page, NAP, and schema checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
