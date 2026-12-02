const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { PUBLIC_PAGES, buildSitemapXml, publicProductIds, copyProductShells, SITE } = require('./generate-sitemap');

const HOME_TITLE = 'AEDs, First Aid Training & Safety Services in Ontario | Soteria Services';
const OLD_TITLE = 'Stripe Checkout for Training, AEDs & Safety Services';

function cleanUrlFile(rootDir, pathname) {
  const rel = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
  const candidates = rel
    ? [path.join(rootDir, rel), path.join(rootDir, rel + '.html'), path.join(rootDir, rel, 'index.html')]
    : [path.join(rootDir, 'index.html')];
  return candidates.find((file) => fs.existsSync(file) && fs.statSync(file).isFile()) || null;
}

function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
}

(async () => {
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.equal(vercel.cleanUrls, true);
  assert.equal(vercel.trailingSlash, false);
  assert.equal(vercel.outputDirectory, 'dist');
  assert.deepEqual(vercel.redirects, [
    { source: '/event-medical-services', destination: '/medical-services', permanent: true },
    { source: '/remote-medical-services', destination: '/medical-services', permanent: true },
    { source: '/first-aid-training', destination: '/courses', permanent: true },
    { source: '/first-aid-training/', destination: '/courses', permanent: true }
  ]);
  assert.equal(vercel.rewrites[0].source, '/api/(.*)');
  assert.equal(vercel.rewrites[0].destination, '/api?path=$1');
  assert.ok(vercel.rewrites.every((rewrite) => !String(rewrite.destination).endsWith('.html')));
  const productRewrite = vercel.rewrites.find((rewrite) => rewrite.source === '/products/(.*)');
  assert.ok(productRewrite);
  assert.equal(productRewrite.destination, '/index');
  const catchAll = vercel.rewrites[vercel.rewrites.length - 1];
  assert.equal(catchAll.source, '/((?!api/)(?!.*\\.).*)');
  assert.equal(catchAll.destination, '/index');
  const catchAllPattern = /^\/((?!api\/)(?!.*\.).*)$/;
  assert.equal(catchAllPattern.test('/api/products'), false);
  assert.equal(catchAllPattern.test('/api/create-checkout-session'), false);
  assert.equal(/^\/products(?:\/(.*))$/.test('/products/sos-zoll-aed-plus'), true);
  assert.equal(catchAllPattern.test('/products/sos-zoll-aed-plus'), true);
  assert.equal(catchAllPattern.test('/shop'), true);
  assert.equal(catchAllPattern.test('/courses'), true);
  assert.equal(catchAllPattern.test('/soteria-ready'), true);
  assert.equal(catchAllPattern.test('/soteria-pulse'), true);
  assert.equal(catchAllPattern.test('/app.js'), false);
  assert.equal(catchAllPattern.test('/assets/favicon.svg'), false);
  assert.equal(catchAllPattern.test('/config/featured.json'), false);
  const preserved = ['shop', 'courses', 'soteria-ready', 'soteria-pulse'];
  const buildSource = fs.readFileSync('scripts/build-static.js', 'utf8');
  for (const route of preserved) assert.match(buildSource, new RegExp("'" + route + "'"));
  assert.match(buildSource, /copyProductShells/);

  const shellRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'soteria-seo-'));
  fs.writeFileSync(path.join(shellRoot, 'index.html'), fs.readFileSync('index.html'));
  fs.writeFileSync(path.join(shellRoot, 'app.js'), '/* static asset */');
  fs.mkdirSync(path.join(shellRoot, 'shop'));
  fs.copyFileSync(path.join(shellRoot, 'index.html'), path.join(shellRoot, 'shop', 'index.html'));
  for (const route of ['courses', 'soteria-ready', 'soteria-pulse']) {
    fs.mkdirSync(path.join(shellRoot, route));
    fs.copyFileSync(path.join(shellRoot, 'index.html'), path.join(shellRoot, route, 'index.html'));
  }
  copyProductShells(shellRoot, path.join(shellRoot, 'index.html'), ['sos-zoll-aed-plus']);
  const productFile = cleanUrlFile(shellRoot, '/products/sos-zoll-aed-plus');
  assert.ok(productFile, 'direct /products/<id> must resolve to an HTML file');
  assert.equal(fs.readFileSync(productFile, 'utf8'), fs.readFileSync(path.join(shellRoot, 'index.html'), 'utf8'));
  assert.equal(path.basename(cleanUrlFile(shellRoot, '/app.js')), 'app.js');
  for (const route of ['/shop', '/courses', '/soteria-ready', '/soteria-pulse']) {
    assert.ok(cleanUrlFile(shellRoot, route));
  }
  assert.equal(cleanUrlFile(shellRoot, '/api/products'), null);

  const app = fs.readFileSync('app.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(app, /const SITE='https:\/\/www\.soteriaservices\.net'/);
  assert.equal(SITE, 'https://www.soteriaservices.net');
  assert.match(app, new RegExp(HOME_TITLE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.doesNotMatch(app, new RegExp(OLD_TITLE));
  assert.doesNotMatch(html, new RegExp(OLD_TITLE));
  assert.match(html, /<title>AEDs, First Aid Training &amp; Safety Services in Ontario \| Soteria Services<\/title>/);
  assert.match(html, /property="og:title" content="AEDs, First Aid Training &amp; Safety Services in Ontario \| Soteria Services"/);
  assert.match(html, /property="og:url" content="https:\/\/www\.soteriaservices\.net\/"/);
  assert.match(html, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
  assert.doesNotMatch(html, /https:\/\/soteriaservices\.net\//);

  const robots = fs.readFileSync('robots.txt', 'utf8');
  assert.match(robots, /^Disallow: \/checkout$/m);
  assert.match(robots, /^Disallow: \/cart$/m);
  assert.match(robots, /^Sitemap: https:\/\/www\.soteriaservices\.net\/sitemap\.xml$/m);
  assert.doesNotMatch(robots, /https:\/\/soteriaservices\.net\//);

  const ids = await publicProductIds();
  assert.ok(ids.includes('sos-zoll-aed-plus'));
  const xml = buildSitemapXml(ids, '2026-12-02');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\s*$/);
  const urls = locs(xml);
  const lastmods = [...xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((match) => match[1]);
  assert.equal(urls.length, lastmods.length);
  assert.ok(urls.length > 20);
  assert.ok(lastmods.every((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)));
  assert.ok(urls.every((loc) => loc.startsWith('https://www.soteriaservices.net/')));
  assert.doesNotMatch(xml, /https:\/\/soteriaservices\.net\//);
  assert.ok(urls.includes('https://www.soteriaservices.net/products/sos-zoll-aed-plus'));
  assert.ok(urls.includes('https://www.soteriaservices.net/shop'));
  assert.ok(urls.includes('https://www.soteriaservices.net/courses'));
  assert.equal(urls.includes('https://www.soteriaservices.net/first-aid-training'), false);
  assert.ok(urls.includes('https://www.soteriaservices.net/soteria-ready'));
  assert.ok(urls.includes('https://www.soteriaservices.net/soteria-pulse'));
  assert.equal(urls.includes('https://www.soteriaservices.net/shop-equipment'), false);
  assert.ok(urls.every((loc) => !/\/checkout(?:\/|$)/.test(new URL(loc).pathname)));
  assert.ok(urls.every((loc) => !/\/cart(?:\/|$)/.test(new URL(loc).pathname)));
  assert.equal(new Set(urls).size, urls.length);
  for (const page of PUBLIC_PAGES) {
    const expected = page === '/' ? SITE + '/' : SITE + page;
    assert.ok(urls.includes(expected), expected);
  }
  const blocked = buildSitemapXml(['sos-zoll-aed-plus', '../secret'], '2026-12-02');
  assert.match(blocked, /\/products\/sos-zoll-aed-plus/);
  assert.doesNotMatch(blocked, /secret/);

  const onDisk = fs.readFileSync('sitemap.xml', 'utf8');
  assert.match(onDisk, /<loc>https:\/\/www\.soteriaservices\.net\/products\/sos-zoll-aed-plus<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.doesNotMatch(onDisk, /\/checkout/);
  assert.doesNotMatch(onDisk, /\/cart</);
  assert.doesNotMatch(onDisk, /shop-equipment/);
  assert.doesNotMatch(onDisk, /<loc>https:\/\/www\.soteriaservices\.net\/first-aid-training<\/loc>/);
  assert.doesNotMatch(onDisk, /https:\/\/soteriaservices\.net\//);

  const lines = app.split(/\r?\n/);
  const seoLine = lines.find((line) => line.startsWith('const seo='));
  const metaLine = lines.find((line) => line.startsWith('function meta('));
  const canonicalLines = lines.filter((line) => line.startsWith('function canonical')).join('\n');
  const elements = {};
  function element() {
    return { attrs: {}, setAttribute(key, value) { this.attrs[key] = value; } };
  }
  for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]', 'meta[property="og:image"]']) {
    elements[selector] = element();
  }
  elements['link[rel="canonical"]'] = element();
  const context = {
    SITE: 'https://www.soteriaservices.net',
    expansionSeo: {
      '/shop': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse equipment.'],
      '/shop-equipment': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse equipment.']
    },
    absoluteUrl: (value) => value || '',
    brandLogo: () => '/assets/soteria-logo.svg',
    FirstAidTrainingCopy: require('../lib/first-aid-training-page'),
    document: {
      title: '',
      head: { appendChild(node) { elements['link[rel="canonical"]'] = node; } },
      querySelector: (selector) => elements[selector] || null,
      createElement: element,
      getElementById: () => ({ textContent: '' })
    }
  };
  vm.createContext(context);
  vm.runInContext(seoLine + '\n' + canonicalLines + '\n' + metaLine + '\nthis.meta = meta; this.canonicalUrl = canonicalUrl;', context);
  context.meta('/');
  assert.equal(context.document.title, HOME_TITLE);
  assert.equal(elements['meta[property="og:title"]'].attrs.content, HOME_TITLE);
  assert.equal(elements['meta[property="og:url"]'].attrs.content, 'https://www.soteriaservices.net/');
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/');
  assert.doesNotMatch(context.document.title, /Stripe Checkout/);
  context.meta('/shop-equipment');
  assert.equal(context.canonicalUrl('/shop-equipment'), 'https://www.soteriaservices.net/shop');
  assert.equal(elements['meta[property="og:url"]'].attrs.content, 'https://www.soteriaservices.net/shop');
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/shop');
  context.meta('/products/sos-zoll-aed-plus');
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/products/sos-zoll-aed-plus');
  assert.equal(elements['meta[property="og:url"]'].attrs.content, 'https://www.soteriaservices.net/products/sos-zoll-aed-plus');
  assert.equal(context.document.title, HOME_TITLE);

  const training = require('../lib/first-aid-training-page');
  context.meta('/courses');
  assert.equal(context.document.title, training.TITLE);
  assert.equal(elements['meta[name="description"]'].attrs.content, training.DESCRIPTION);
  assert.equal(elements['meta[property="og:title"]'].attrs.content, training.TITLE);
  assert.equal(elements['meta[property="og:description"]'].attrs.content, training.DESCRIPTION);
  assert.equal(elements['meta[property="og:url"]'].attrs.content, training.CANONICAL);
  assert.equal(elements['link[rel="canonical"]'].attrs.href, training.CANONICAL);
  assert.equal(context.canonicalUrl('/courses'), training.CANONICAL);
  assert.equal(training.CANONICAL, 'https://www.soteriaservices.net/courses');
  assert.equal(context.canonicalUrl('/first-aid-training'), training.CANONICAL);
  const servicePage = app.slice(app.indexOf('function servicePage('), app.indexOf('function productDetail('));
  assert.match(servicePage, /FirstAidTrainingCopy\.cardHtml\(esc\)/);
  assert.match(servicePage, /CatalogueSections\.isTrainingProduct/);
  assert.match(servicePage, /productSection\(m\[2\],sectionList\)/);
  assert.doesNotMatch(servicePage, /Lambton County/);
  assert.doesNotMatch(fs.readFileSync('expansion.js', 'utf8'), /Lambton County/);
  assert.doesNotMatch(fs.readFileSync('lib/content.js', 'utf8'), /Lambton County/);
  assert.doesNotMatch(fs.readFileSync('lib/first-aid-training-page.js', 'utf8'), /Lambton County/);
  assert.match(fs.readFileSync('first-aid-training-copy.js', 'utf8'), /Lambton County \(Sarnia\), Chatham-Kent \(Chatham\), and Essex County \(Windsor\)/);
  assert.match(fs.readFileSync('index.html', 'utf8'), /src="\/first-aid-training-copy\.js"/);
  assert.match(fs.readFileSync('index.html', 'utf8'), /href="\/courses" data-link>Training/);
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /FirstAidTrainingCopy\.cardHtml\(esc\)/);
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /FirstAidTrainingCopy\.TITLE/);
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /Request Corporate Training/);
  assert.match(fs.readFileSync('expansion.js', 'utf8'), /'\/corporate-training'/);
  assert.doesNotMatch(fs.readFileSync('expansion.js', 'utf8'), /href="\/first-aid-training"/);
  assert.match(app, /history\.replaceState\(null,'','\/courses'/);
  assert.match(app, /replace\(\/\^\\\/first-aid-training\/,'\/courses'\)/);
  assert.doesNotMatch(app, /'\/first-aid-training':\(\)=>servicePage/);
  const pageContext = {
    FirstAidTrainingCopy: training,
    CatalogueSections: {
      isAedPageProduct() { return false; },
      isTrainingProduct(product) { return !!(product && product.training); }
    },
    products() { return [{ id: 'basic-first-aid', name: 'Basic First Aid', training: true }]; },
    content() { return { title: 'First Aid and CPR Training', summary: training.OFFERING, body: training.AREA }; },
    hero(title, summary) { return '<h1>' + title + '</h1><p class="hero-summary">' + summary + '</p>'; },
    esc(value) { return String(value || ''); },
    productCard(product) { return '<article>' + product.name + '</article>'; },
    productSection(filter, list) { return '<section class="course-list" data-filter="' + filter + '">' + (list || []).map((product) => product.name).join(',') + '</section>'; },
    document: { addEventListener() {} }
  };
  vm.createContext(pageContext);
  vm.runInContext(servicePage + '\nthis.firstAid = servicePage("first-aid-training");', pageContext);
  vm.runInContext(fs.readFileSync('expansion.js', 'utf8') + '\nthis.courses = expansionRoutes["/courses"]();', pageContext);
  function serviceAreaCard(html) {
    const match = String(html).match(/<section class="section" id="in-person-corporate-training"><div class="card">[\s\S]*?<\/div><\/section>/);
    assert.ok(match, 'missing in-person service-area card');
    return match[0];
  }
  const sharedCard = training.cardHtml((value) => String(value || ''));
  assert.equal(serviceAreaCard(pageContext.firstAid), sharedCard);
  assert.equal(serviceAreaCard(pageContext.courses), sharedCard);
  for (const phrase of [training.OFFERING, training.AREA, 'Lambton County (Sarnia)', 'Chatham-Kent (Chatham)', 'Essex County (Windsor)', 'southwestern Ontario across those three counties', 'Soteria can travel further on request']) {
    assert.match(pageContext.firstAid, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(pageContext.courses, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  const cardAt = pageContext.courses.indexOf('id="in-person-corporate-training"');
  const listAt = pageContext.courses.indexOf('Available Training');
  assert.ok(cardAt >= 0 && listAt > cardAt);
  assert.doesNotMatch(pageContext.courses, /href="\/first-aid-training"/);
  assert.match(pageContext.courses, /href="\/corporate-training" data-link>Request Corporate Training/);
  assert.match(pageContext.courses, /Basic First Aid/);
  assert.match(pageContext.firstAid, /data-filter="First Aid Training"/);
  assert.match(pageContext.firstAid, /Basic First Aid/);
  assert.match(training.visibleHtml(), /id="in-person-corporate-training"/);
  assert.equal(serviceAreaCard(training.visibleHtml()), training.cardHtml((value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')));
  const stamped = training.applyFirstAidTrainingHtml(html);
  assert.match(stamped, new RegExp('<title>' + training.TITLE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</title>'));
  assert.match(stamped, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/courses"/);
  assert.match(stamped, /property="og:url" content="https:\/\/www\.soteriaservices\.net\/courses"/);
  assert.doesNotMatch(stamped, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/first-aid-training"/);
  assert.match(stamped, /property="og:title" content="First Aid and CPR Training in Chatham-Kent, Sarnia, Windsor \| Soteria Services"/);
  assert.match(stamped, new RegExp('name="description" content="' + training.DESCRIPTION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
  assert.match(stamped, /property="og:description" content="[^"]*Lambton County \(Sarnia\)/);
  assert.match(stamped, /id="in-person-corporate-training"/);
  assert.match(stamped, /in-person First Aid and CPR training on request for companies and workplaces/);
  assert.match(stamped, /Lambton County \(Sarnia\), Chatham-Kent \(Chatham\), and Essex County \(Windsor\)/);
  assert.match(stamped, /Soteria can travel further on request/);
  assert.match(stamped, /<main id="app">/);
  assert.doesNotMatch(stamped, /<title>AEDs, First Aid Training/);
  assert.doesNotMatch(stamped, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
  assert.match(buildSource, /route === 'courses' \? applyFirstAidTrainingHtml/);
  assert.doesNotMatch(buildSource, /'first-aid-training'/);
  context.meta('/');
  assert.equal(context.document.title, HOME_TITLE);
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/');

  console.log('SEO routing, canonical, and title checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
