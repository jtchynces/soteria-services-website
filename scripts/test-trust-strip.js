const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const TrustStrip = require('../config/trust-strip');
const { prerenderPublicHtml } = require('../lib/prerender');
const { copyProductShells } = require('./generate-sitemap');

const LIVE = [
  ['stripe-checkout', 'Secure checkout by Stripe'],
  ['since-2017', 'Since 2017'],
  ['ontario', 'Canadian company in Ontario'],
  ['red-cross-reseller', 'Authorized training partner and reseller of the Canadian Red Cross']
];
const DISABLED = ['google-reviews', 'satisfaction-guarantee', 'clients-served', 'aeds-deployed', 'training-partner'];

function item(id) {
  return TrustStrip.items.find((entry) => entry.id === id);
}

function indexHtml() {
  return fs.readFileSync('index.html', 'utf8');
}

(async () => {
  assert.deepEqual(TrustStrip.items.map((entry) => entry.id), LIVE.map((entry) => entry[0]).concat(DISABLED));
  for (const [id, label] of LIVE) {
    assert.equal(item(id).enabled, true, id);
    assert.equal(item(id).label, label);
  }
  for (const id of DISABLED) assert.equal(item(id).enabled, false, id);
  assert.equal(item('google-reviews').linkRequired, true);
  assert.equal(item('google-reviews').href, '');
  assert.equal(item('satisfaction-guarantee').label, '');
  assert.equal(item('clients-served').label, '');
  assert.equal(item('aeds-deployed').label, '');
  assert.equal(item('training-partner').label, '');

  const html = TrustStrip.html();
  assert.match(html, /<section class="trust-strip" id="trust-strip" aria-label="Company highlights">/);
  assert.match(html, /<ul>/);
  for (const [, label] of LIVE) assert.match(html, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, /href="\/online-courses" data-link/);
  assert.equal((html.match(/<svg /g) || []).length, LIVE.length);
  assert.equal((html.match(/aria-hidden="true"/g) || []).length, LIVE.length);
  assert.equal((html.match(/class="trust-strip-label"/g) || []).length, LIVE.length);
  assert.doesNotMatch(html, /<img\b|<script\b|stripe\.com|google\.com|Wallaceburg|money-back|guarantee|clients served|AEDs deployed|endorsed by|official certification/i);
  assert.doesNotMatch(html, /SOS|sostor|supplier|Emergency Response Technologies|supplied through/i);
  assert.equal(TrustStrip.items.some((entry) => entry.id === 'sos-supplier'), false);
  assert.match(fs.readFileSync('config/trust-strip.js', 'utf8'), /Do not name suppliers or say where products come from\./);
  assert.doesNotMatch(html, /Google reviews|pulse|tel:|phone|@/i);
  for (const entry of TrustStrip.items) {
    const fields = [entry.id, entry.label, entry.href, entry.icon].join(' ');
    assert.doesNotMatch(fields, /pulse/i, entry.id);
    assert.doesNotMatch(fields, /tel:|\bphone\b/i, entry.id);
    const emails = fields.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig) || [];
    for (const email of emails) assert.equal(email.toLowerCase(), 'josh@soteriaservices.net');
  }

  const hidden = TrustStrip.htmlFrom([
    { id: 'google-reviews', enabled: true, label: 'Google reviews', icon: 'star', href: '', linkRequired: true },
    { id: 'blank', enabled: true, label: '   ', icon: 'shield', href: '' },
    { id: 'off', enabled: false, label: 'Should stay hidden', icon: 'people', href: '' },
    { id: 'bad-link', enabled: true, label: 'Bad link', icon: 'lock', href: 'javascript:alert(1)' },
    { id: 'markup', enabled: true, label: '<script>alert(1)</script>', icon: 'badge', href: '' },
    { id: 'pulse-item', enabled: true, label: 'Soteria Pulse included', icon: 'badge', href: '/soteria-pulse' },
    { id: 'phone-item', enabled: true, label: 'Call 519-555-0100', icon: 'pin', href: 'tel:+15195550100' },
    { id: 'other-email', enabled: true, label: 'Email info@soteriaservices.net', icon: 'badge', href: 'mailto:info@soteriaservices.net' }
  ]);
  assert.match(hidden, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(hidden, /<script>alert/);
  assert.doesNotMatch(hidden, /Google reviews|Should stay hidden|Bad link|javascript:|Pulse|519-555-0100|info@soteriaservices\.net/);
  const joshMail = TrustStrip.htmlFrom([{ id: 'mail', enabled: true, label: 'Email josh@soteriaservices.net', icon: 'badge', href: 'mailto:josh@soteriaservices.net' }]);
  assert.match(joshMail, /href="mailto:josh@soteriaservices\.net"/);
  assert.match(joshMail, /josh@soteriaservices\.net/);
  assert.doesNotMatch(html, /mailto:|@soteriaservices\.net|[0-9]{3}[-.\s][0-9]{3}/);

  const linked = TrustStrip.htmlFrom([
    { id: 'google-reviews', enabled: true, label: 'Google reviews', icon: 'star', href: 'https://maps.google.com/example', linkRequired: true }
  ]);
  assert.match(linked, /href="https:\/\/maps\.google\.com\/example" target="_blank" rel="noopener noreferrer"/);
  assert.match(linked, /opens in a new tab/);

  const shell = indexHtml();
  assert.match(shell, /src="\/config\/trust-strip\.js"/);
  assert.equal(shell.includes('<main id="app"></main>'), true);
  const withStrip = TrustStrip.injectIntoMain(shell, html);
  assert.match(withStrip, /<main id="app"><section class="trust-strip"/);
  assert.equal(TrustStrip.injectIntoMain(withStrip, html), withStrip);
  assert.throws(() => TrustStrip.injectIntoMain('<main id="app"><p>kept</p></main>', html), /empty <main id="app">/);

  const app = fs.readFileSync('app.js', 'utf8');
  assert.match(app, /TrustStrip\.html\(\{omitRedCross:true\}\):''\)\+'<section class="section" id="services">/);
  assert.match(app, /Authorized Canadian Red Cross Training Partner &amp; Reseller/);
  assert.doesNotMatch(app, /crcPartnerHtml/);
  assert.match(app, /product-detail">'\+purchase\+\(typeof TrustStrip!=='undefined'\?TrustStrip\.html\(\):''\)\+'<div class="product-follow">/);
  const expansion = fs.readFileSync('expansion.js', 'utf8');
  assert.match(expansion, /medical\?'':trustStripMarkup\(\)/);
  assert.match(expansion, /page\.replace\('<\/section>', '<\/section>' \+ trustStripMarkup\(\) \+ \(typeof FirstAidTrainingCopy !== 'undefined' && FirstAidTrainingCopy\.crcPartnerHtml \? FirstAidTrainingCopy\.crcPartnerHtml\(\) : ''\)\)/);
  assert.match(expansion, /trustStripMarkup\(\)\+\(typeof FirstAidTrainingCopy!=='undefined'&&FirstAidTrainingCopy\.crcPartnerHtml\?FirstAidTrainingCopy\.crcPartnerHtml\(\):''\)\+onlineEnrollmentSection\(\)\+redCrossSection\(\)/);
  assert.match(fs.readFileSync('lib/prerender.js', 'utf8'), /config\/trust-strip\.js/);
  assert.match(fs.readFileSync('styles.css', 'utf8'), /\.trust-strip ul\{display:flex;flex-wrap:wrap/);

  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'soteria-trust-'));
  fs.writeFileSync(path.join(root, 'index.html'), shell);
  copyProductShells(root, path.join(root, 'index.html'), [{ id: 'sos-zoll-aed-plus', name: 'ZOLL AED Plus', description: 'An AED.' }]);
  const productHtml = fs.readFileSync(path.join(root, 'products', 'zoll-aed-plus', 'index.html'), 'utf8');
  assert.match(productHtml, /<title>ZOLL AED Plus \| Soteria Services<\/title>/);
  assert.match(productHtml, /<main id="app">/);
  assert.match(productHtml, /<h1>ZOLL AED Plus<\/h1>/);
  assert.match(productHtml, /An AED\./);
  assert.match(productHtml, /<section class="trust-strip"/);
  assert.match(productHtml, /Secure checkout by Stripe/);
  assert.match(productHtml, /Authorized training partner and reseller of the Canadian Red Cross/);
  assert.doesNotMatch(productHtml.match(/<main id="app">[\s\S]*?<\/main>/)[0], /Google reviews|Wallaceburg|endorsed by|official certification/);
  assert.match(productHtml, /Wallaceburg, Ontario/);

  const context = { TrustStrip, document: { addEventListener() {} }, location: { search: '' }, URLSearchParams };
  vm.createContext(context);
  const productLine = app.split(/\r?\n/).find((line) => line.startsWith('function productDetail('));
  vm.runInContext(productLine + '\nthis.detail = productDetail();', Object.assign(context, {
    route: () => '/products/widget',
    products: () => [{ id: 'widget', name: 'Widget AED', description: 'A device', category: 'Kits', category_id: 'kits', tag: '', amount: 100 }],
    hero: (title) => '<section class="hero"><h1>' + title + '</h1></section>',
    esc: (value) => String(value || ''),
    productImage: () => '',
    stockPill: () => '',
    productPriceMarkup: () => '<p class="price">PRICE</p>',
    availabilityMarkup: () => '',
    productAction: () => '<button class="btn">Add to cart</button>',
    productDescription: () => '<p>DESC</p>',
    CatalogueSections: Object.assign({}, require('../catalogue-sections'), { productActionKind: () => 'cart' })
  }));
  const detail = context.detail;
  const purchaseAt = detail.indexOf('class="product-purchase"');
  const priceAt = detail.indexOf('PRICE');
  const buttonAt = detail.indexOf('Add to cart');
  const stripAt = detail.indexOf('id="trust-strip"');
  const followAt = detail.indexOf('class="product-follow"');
  assert.ok(purchaseAt >= 0 && priceAt > purchaseAt && buttonAt > priceAt && stripAt > buttonAt && followAt > stripAt);

  const home = await prerenderPublicHtml(shell, '/');
  const courses = await prerenderPublicHtml(shell, '/courses');
  const online = await prerenderPublicHtml(shell, '/online-courses');
  const corporate = await prerenderPublicHtml(shell, '/corporate-training');
  const about = await prerenderPublicHtml(shell, '/about');
  const shop = await prerenderPublicHtml(shell, '/shop');
  function main(html) {
    const match = html.match(/<main id="app">([\s\S]*?)<\/main>/);
    assert.ok(match);
    return match[1];
  }
  function placedBelowHero(body) {
    const heroEnd = body.indexOf('</section>');
    const strip = body.indexOf('id="trust-strip"');
    assert.ok(heroEnd > 0 && strip > heroEnd, body.slice(0, 400));
  }
  for (const page of [home, courses, online, corporate]) {
    const body = main(page);
    assert.match(body, /id="trust-strip"/);
    assert.match(body, /Secure checkout by Stripe/);
    assert.match(body, /Since 2017/);
    assert.match(body, /Canadian company in Ontario/);
    if (page === home) {
      assert.match(body, /Authorized Canadian Red Cross Training Partner &amp; Reseller/);
      assert.doesNotMatch(body, /Authorized training partner and reseller of the Canadian Red Cross/);
    } else {
      assert.match(body, /Authorized training partner and reseller of the Canadian Red Cross/);
    }
    assert.doesNotMatch(body, /Google reviews|money-back|endorsed by|official certification/);
    if (page !== home && page !== courses && page !== online && page !== corporate) assert.doesNotMatch(body, /Wallaceburg/);
    if (page === courses) assert.match(body, /Wallaceburg/);
    const strip = body.match(/<section class="trust-strip"[\s\S]*?<\/section>/);
    assert.ok(strip);
    assert.doesNotMatch(strip[0], /SOS|sostor|supplier|Emergency Response Technologies|supplied through/i);
    assert.doesNotMatch(body, /Emergency Response Technologies|sostor\.com|supplied through/i);
    placedBelowHero(body);
  }
  const homeBody = main(home);
  assert.match(homeBody, /Your Partner in Safety, Preparedness and Emergency Response/);
  assert.match(homeBody, /Protect your people\. Strengthen your organization\. Be ready when it matters most\./);
  assert.match(homeBody, /Soteria Services provides emergency preparedness, workplace safety, first aid, CPR and WHMIS training, professional training, AED sales and medical services to businesses, industries, communities and organizations across Southwestern Ontario, including Chatham-Kent, Sarnia-Lambton, Windsor-Essex and London\. Founded in 2017\. Currently based in Wallaceburg, Ontario\./);
  assert.doesNotMatch(homeBody, /Founded in 2017 and based in Wallaceburg, Ontario, we provide first aid, CPR and AED training and AED sales/);
  assert.match(homeBody, /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
  assert.doesNotMatch(homeBody, /id="communities-we-serve"|Communities we serve/);
  assert.ok(homeBody.indexOf('id="trust-strip"') < homeBody.indexOf('id="services"'));
  assert.ok(homeBody.indexOf('id="services"') < homeBody.indexOf('id="why-soteria-home"'));
  assert.match(homeBody, /Workplace first aid, CPR and AED training for your organization, plus <a class="home-training-courses" href="\/courses" data-link>online courses<\/a> like WHMIS, Transportation of Dangerous Goods and more\./);
  assert.doesNotMatch(homeBody, /plus online courses: WHMIS 2022/);
  assert.match(homeBody, /alt="Canadian Red Cross Training Partner"/);
  assert.match(homeBody, /src="\/assets\/crc-training-partner-logo\.jpg"/);
  assert.equal((homeBody.match(/crc-training-partner-logo\.jpg/g) || []).length, 1);
  assert.doesNotMatch(homeBody, /id="crc-training-partner"|trust-strip-partner/);
  const homeHero = homeBody.match(/<section class="hero home-hero">[\s\S]*?<\/section>/);
  assert.ok(homeHero);
  assert.match(homeHero[0], /Soteria Services provides emergency preparedness, workplace safety, first aid, CPR and WHMIS training, professional training, AED sales and medical services to businesses, industries, communities and organizations across Southwestern Ontario, including Chatham-Kent, Sarnia-Lambton, Windsor-Essex and London\. Founded in 2017\. Currently based in Wallaceburg, Ontario\./);
  assert.match(homeHero[0], /Outside these areas\? We serve clients across Canada upon request\. Contact us for a quote on training, shipping or installation\./);
  assert.doesNotMatch(homeHero[0], /AED solutions and medical services/);
  assert.match(homeHero[0], /Book a Discovery Call/);
  assert.ok(homeHero[0].indexOf('Book a Discovery Call') < homeHero[0].indexOf('home-crc-partner'));
  assert.match(homeHero[0], /alt="Canadian Red Cross Training Partner"/);
  assert.match(homeHero[0], /Authorized Canadian Red Cross Training Partner &amp; Reseller/);
  assert.ok(homeBody.indexOf('id="why-soteria-home"') < homeBody.indexOf('id="featured"'));
  assert.ok(homeBody.indexOf('id="featured"') < homeBody.indexOf('id="soteria-ready-teaser"'));
  assert.ok(homeBody.indexOf('id="soteria-ready-teaser"') < homeBody.indexOf('id="home-cta"'));
  const homeStrip = homeBody.match(/<section class="trust-strip"[\s\S]*?<\/section>/);
  assert.ok(homeStrip);
  assert.doesNotMatch(homeStrip[0], /Wallaceburg|crc-training-partner-logo|Authorized training partner and reseller of the Canadian Red Cross/);
  assert.match(homeStrip[0], /Secure checkout by Stripe/);
  assert.match(homeStrip[0], /Since 2017/);
  assert.match(homeStrip[0], /Canadian company in Ontario/);
  const courseBody = main(courses);
  assert.ok(courseBody.indexOf('id="trust-strip"') < courseBody.indexOf('id="crc-training-partner"'));
  assert.ok(courseBody.indexOf('id="crc-training-partner"') < courseBody.indexOf('id="in-person-corporate-training"'));
  assert.match(courseBody, /alt="Canadian Red Cross Training Partner"/);
  const onlineBody = main(online);
  assert.ok(onlineBody.indexOf('id="trust-strip"') < onlineBody.indexOf('id="crc-training-partner"'));
  assert.match(onlineBody, /alt="Canadian Red Cross Training Partner"/);
  assert.match(onlineBody, /src="\/assets\/crc-training-partner-logo\.jpg"/);
  assert.match(courseBody, /Lambton County \(Sarnia\)/);
  assert.doesNotMatch(main(about), /id="trust-strip"/);
  assert.doesNotMatch(main(shop), /id="trust-strip"/);
  assert.match(fs.readFileSync('lib/first-aid-training-page.js', 'utf8'), /TrustStrip\.html\(\)/);

  console.log('Trust strip checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
