const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { PUBLIC_PAGES, buildSitemapXml, publicProductIds, publicProducts, copyProductShells, SITE } = require('./generate-sitemap');
const { applyProductHtml, productTitle, productMetaDescription, productCanonical } = require('../lib/product-page-html');

const HOME_TITLE = 'Soteria Services | Emergency Preparedness in Wallaceburg, Ontario';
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
    { source: '/first-aid-training/', destination: '/courses', permanent: true },
    { source: '/soteria-pulse', destination: '/soteria-ready', permanent: true },
    { source: '/soteria-pulse/', destination: '/soteria-ready', permanent: true },
    { source: '/shop-equipment', destination: '/shop', permanent: true },
    { source: '/shop-equipment/', destination: '/shop', permanent: true },
    { source: '/products', destination: '/shop', permanent: true },
    { source: '/products/', destination: '/shop', permanent: true },
    { source: '/mask-fit-testing', destination: '/health-safety', statusCode: 301 },
    { source: '/mask-fit-testing/', destination: '/health-safety', statusCode: 301 },
    { source: '/products/paramedic-scissors', destination: '/products/trauma-shears', permanent: true },
    { source: '/products/paramedic-scissors/', destination: '/products/trauma-shears', permanent: true },
    { source: '/products/scissors-universal-paramedic-s-s', destination: '/products/universal-stainless-steel-scissors', permanent: true },
    { source: '/products/scissors-universal-paramedic-s-s/', destination: '/products/universal-stainless-steel-scissors', permanent: true },
    { source: '/products/paramedic-hip-holster-nylon', destination: '/products/nylon-hip-holster', permanent: true },
    { source: '/products/paramedic-hip-holster-nylon/', destination: '/products/nylon-hip-holster', permanent: true }
  ]);
  assert.equal(vercel.rewrites[0].source, '/api/(.*)');
  assert.equal(vercel.rewrites[0].destination, '/api?path=$1');
  assert.ok(vercel.rewrites.every((rewrite) => !String(rewrite.destination).endsWith('.html')));
  assert.equal(vercel.rewrites.find((rewrite) => rewrite.source === '/products/(.*)'), undefined);
  assert.equal(vercel.rewrites.find((rewrite) => rewrite.source === '/products/:slug(sos-.*)').destination, '/api?path=legacy-product&slug=:slug');
  const { APP_ROUTES, isSpaPath, hasSoft404Rewrite } = require('../lib/site-routes');
  assert.equal(hasSoft404Rewrite(vercel.rewrites), false);
  assert.equal(/^\/products\/(.*)$/.test('/products/sos-zoll-aed-plus'), true);
  assert.equal(isSpaPath('/products/sos-zoll-aed-plus'), true);
  assert.equal(isSpaPath('/products/not-a-real-product'), true);
  assert.equal(isSpaPath('/shop'), true);
  assert.equal(isSpaPath('/courses'), true);
  assert.equal(isSpaPath('/soteria-ready'), true);
  assert.equal(isSpaPath('/soteria-pulse'), true);
  assert.equal(isSpaPath('/app.js'), false);
  assert.equal(isSpaPath('/assets/favicon.svg'), false);
  assert.equal(isSpaPath('/config/featured.json'), false);
  assert.equal(isSpaPath('/api/products'), false);
  assert.equal(isSpaPath('/api/create-checkout-session'), false);
  assert.equal(isSpaPath('/this-page-does-not-exist'), false);
  const preserved = ['shop', 'courses', 'soteria-ready', 'soteria-pulse'];
  const buildSource = fs.readFileSync('scripts/build-static.js', 'utf8');
  for (const route of preserved) assert.ok(APP_ROUTES.includes(route), route);
  assert.match(buildSource, /APP_ROUTES/);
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
  const shellProduct = { id: 'sos-zoll-aed-plus', name: 'ZOLL AED Plus', description: 'An AED from ZOLL. Contact Soteria for a quotation and configuration details.' };
  copyProductShells(shellRoot, path.join(shellRoot, 'index.html'), [shellProduct, 'not a safe id']);
  const productFile = cleanUrlFile(shellRoot, '/products/zoll-aed-plus');
  assert.ok(productFile, 'direct /products/<slug> must resolve to an HTML file');
  assert.equal(cleanUrlFile(shellRoot, '/products/sos-zoll-aed-plus'), null);
  const productHtml = fs.readFileSync(productFile, 'utf8');
  assert.notEqual(productHtml, fs.readFileSync(path.join(shellRoot, 'index.html'), 'utf8'));
  assert.match(productHtml, /<title>ZOLL AED Plus \| Soteria Services<\/title>/);
  assert.match(productHtml, /name="description" content="An AED from ZOLL\. Contact Soteria for a quotation and configuration details\."/);
  assert.match(productHtml, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/zoll-aed-plus"/);
  assert.match(productHtml, /property="og:url" content="https:\/\/www\.soteriaservices\.net\/products\/zoll-aed-plus"/);
  assert.match(productHtml, /property="og:title" content="ZOLL AED Plus \| Soteria Services"/);
  assert.doesNotMatch(productHtml, /<title>Soteria Services \| Emergency Preparedness in Wallaceburg/);
  assert.doesNotMatch(productHtml, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
  const ampersand = applyProductHtml(fs.readFileSync(path.join(shellRoot, 'index.html'), 'utf8'), { id: 'kit&pack', name: 'Kit & Pack', description: 'A "quoted" kit <sample>.' });
  assert.match(ampersand, /<title>Kit &amp; Pack \| Soteria Services<\/title>/);
  assert.match(ampersand, /content="A &quot;quoted&quot; kit &lt;sample>."/);
  assert.equal(productTitle(shellProduct), 'ZOLL AED Plus | Soteria Services');
  assert.equal(productCanonical('sos-zoll-aed-plus'), 'https://www.soteriaservices.net/products/zoll-aed-plus');
  const longDescription = 'Word '.repeat(50).trim();
  assert.equal(productMetaDescription({ name: 'Long', description: longDescription }).length <= 160, true);
  assert.match(productMetaDescription({ name: 'Long', description: longDescription }), /…$/);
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
  assert.match(html, /<title>Soteria Services \| Emergency Preparedness in Wallaceburg, Ontario<\/title>/);
  assert.match(html, /property="og:title" content="Soteria Services \| Emergency Preparedness in Wallaceburg, Ontario"/);
  assert.match(html, /property="og:url" content="https:\/\/www\.soteriaservices\.net\/"/);
  assert.match(html, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
  assert.doesNotMatch(html, /https:\/\/soteriaservices\.net\//);

  const robots = fs.readFileSync('robots.txt', 'utf8');
  assert.match(robots, /^Disallow: \/checkout$/m);
  assert.match(robots, /^Disallow: \/cart$/m);
  assert.match(robots, /^Disallow: \/quote-cart$/m);
  assert.match(robots, /^Disallow: \/admin$/m);
  assert.match(robots, /^Sitemap: https:\/\/www\.soteriaservices\.net\/sitemap\.xml$/m);
  assert.doesNotMatch(robots, /https:\/\/soteriaservices\.net\//);

  delete process.env.SUPABASE_URL;
  delete process.env.VITE_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_ANON_KEY;
  delete process.env.VITE_SUPABASE_ANON_KEY;
  const catalogue = await publicProducts();
  const ids = catalogue.map((product) => product.id);
  assert.deepEqual(ids, await publicProductIds());
  assert.ok(ids.includes('sos-zoll-aed-plus'));
  const zoll = catalogue.find((product) => product.id === 'sos-zoll-aed-plus');
  assert.equal(zoll.name, 'ZOLL AED Plus');
  assert.match(zoll.description, /An AED from ZOLL/);
  const removedIds = [
    'soteria-training-basic-first-aid',
    'soteria-training-basic-life-support',
    'soteria-training-blended-first-aid',
    'soteria-training-intermediate-first-aid',
    'sos-web-ert',
    'sos-web-whmis',
    'sos-web-sfarec',
    'sos-web-on-line',
    'sos-web-fr',
    'sos-web-fire',
    'sos-web-emr',
    'sos-web-efa',
    'sos-web-cpr',
    'sos-web-280-sv-s21bls'
  ];
  const addedIds = [
    'sos-prestan-adult-2000',
    'sos-prestan-trainer-pads',
    'sos-prestan-replacement-faces',
    'sos-prestan-infant-lungs',
    'sos-prestan-adult-lungs',
    'sos-prestan-ultratrainer-four',
    'sos-prestan-family-pack',
    'sos-prestan-infant-2000',
    'sos-prestan-child-monitor',
    'sos-prestan-adult-2000-four',
    'athletic-standard-utility-box-plastic-medium',
    'trauma-crisis-standard-nylon-small',
    'basic-life-support',
    'blended-intermediate-standard-first-aid',
    'basic-emergency-first-aid',
    'intermediate-standard-first-aid-cpr'
  ];
  const keptTraining = ['soteria-training-oxygen-and-airways', 'soteria-training-first-responder', 'soteria-training-emr'];
  for (const id of removedIds) assert.equal(ids.includes(id), false, id);
  for (const id of addedIds) assert.ok(ids.includes(id), id);
  for (const id of keptTraining) assert.ok(ids.includes(id), id);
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
  assert.ok(urls.includes('https://www.soteriaservices.net/products/zoll-aed-plus'));
  assert.equal(urls.some((loc) => /\/products\/sos-/.test(new URL(loc).pathname)), false);
  assert.ok(urls.includes('https://www.soteriaservices.net/shop'));
  assert.ok(urls.includes('https://www.soteriaservices.net/courses'));
  assert.equal(urls.includes('https://www.soteriaservices.net/first-aid-training'), false);
  assert.ok(urls.includes('https://www.soteriaservices.net/soteria-ready'));
  assert.ok(urls.includes('https://www.soteriaservices.net/why-soteria'));
  assert.equal(urls.includes('https://www.soteriaservices.net/soteria-pulse'), false);
  assert.equal(urls.includes('https://www.soteriaservices.net/shop-equipment'), false);
  assert.equal(urls.includes('https://www.soteriaservices.net/products'), false);
  assert.equal(urls.includes('https://www.soteriaservices.net/products/deposit'), false);
  assert.equal(urls.includes('https://www.soteriaservices.net/products/travel-expense'), false);
  assert.equal(urls.includes('https://www.soteriaservices.net/products/discount-of-5'), false);
  assert.equal(urls.some((loc) => /\/admin(?:\/|$)/.test(new URL(loc).pathname)), false);
  assert.ok(urls.every((loc) => !/\/checkout(?:\/|$)/.test(new URL(loc).pathname)));
  assert.ok(urls.every((loc) => !/\/cart(?:\/|$)/.test(new URL(loc).pathname)));
  assert.equal(new Set(urls).size, urls.length);
  for (const page of PUBLIC_PAGES) {
    const expected = page === '/' ? SITE + '/' : SITE + page;
    assert.ok(urls.includes(expected), expected);
  }
  const blocked = buildSitemapXml(['sos-zoll-aed-plus', '../secret'], '2026-12-02');
  assert.match(blocked, /\/products\/zoll-aed-plus/);
  assert.doesNotMatch(blocked, /\/products\/sos-/);
  assert.doesNotMatch(blocked, /secret/);

  const onDisk = fs.readFileSync('sitemap.xml', 'utf8');
  const onDiskLocs = locs(onDisk);
  assert.match(onDisk, /<loc>https:\/\/www\.soteriaservices\.net\/products\/zoll-aed-plus<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.equal(onDiskLocs.some((loc) => /\/products\/sos-/.test(new URL(loc).pathname)), false);
  assert.doesNotMatch(onDisk, /\/checkout/);
  assert.doesNotMatch(onDisk, /\/cart</);
  assert.doesNotMatch(onDisk, /\/products\/deposit</);
  assert.doesNotMatch(onDisk, /\/products\/travel-expense</);
  assert.doesNotMatch(onDisk, /\/products\/discount-of-5</);
  const redirectPaths = new Set((vercel.redirects || []).map((rule) => String(rule.source || '').replace(/\/+$/, '') || '/'));
  const legacy = JSON.parse(fs.readFileSync('data/legacy-product-redirects.json', 'utf8'));
  for (const loc of onDiskLocs) {
    const locPath = new URL(loc).pathname.replace(/\/+$/, '') || '/';
    assert.equal(redirectPaths.has(locPath), false, loc);
    if (locPath.startsWith('/products/')) {
      const slug = decodeURIComponent(locPath.slice('/products/'.length));
      assert.equal(Object.prototype.hasOwnProperty.call(legacy, slug), false, loc);
    }
  }
  assert.doesNotMatch(onDisk, /shop-equipment/);
  assert.doesNotMatch(onDisk, /soteria-pulse/);
  assert.doesNotMatch(onDisk, /<loc>https:\/\/www\.soteriaservices\.net\/first-aid-training<\/loc>/);
  assert.doesNotMatch(onDisk, /mask-fit-testing/);
  assert.doesNotMatch(onDisk, /https:\/\/soteriaservices\.net\//);
  assert.equal(onDiskLocs.length, urls.length);
  for (const id of removedIds) assert.equal(onDiskLocs.includes(SITE + '/products/' + id), false, id);
  const ProductSlugs = require('../lib/product-slugs');
  ProductSlugs.use(catalogue);
  for (const id of addedIds) assert.ok(onDiskLocs.includes(SITE + '/products/' + ProductSlugs.publicSlug(id)), id);

  const lines = app.split(/\r?\n/);
  const seoLine = lines.find((line) => line.startsWith('const seo='));
  const metaLine = lines.find((line) => line.startsWith('function meta('));
  const productSeoLine = lines.find((line) => line.startsWith('function productSeo('));
  assert.ok(productSeoLine);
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
    products: () => [{ id: 'sos-zoll-aed-plus', name: 'ZOLL AED Plus', description: 'An AED from ZOLL. Contact Soteria for a quotation and configuration details. What\'s included: 1 AED, 1 set of pads, a battery, a prep kit, and the manufacturer warranty.', enabled: true }],
    FirstAidTrainingCopy: require('../lib/first-aid-training-page'),
    document: {
      title: '',
      head: { appendChild(node) {
        if (node.attrs && node.attrs.rel === 'canonical') elements['link[rel="canonical"]'] = node;
        if (node.attrs && node.attrs.name === 'robots') elements['meta[name="robots"]'] = node;
      } },
      querySelector: (selector) => elements[selector] || null,
      createElement: element,
      getElementById: () => ({ textContent: '' })
    }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('lib/product-slugs.js', 'utf8') + '\n' + seoLine + '\n' + canonicalLines + '\n' + productSeoLine + '\n' + metaLine + '\nthis.meta = meta; this.canonicalUrl = canonicalUrl; this.productSeo = productSeo;', context);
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
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/products/zoll-aed-plus');
  assert.equal(elements['meta[property="og:url"]'].attrs.content, 'https://www.soteriaservices.net/products/zoll-aed-plus');
  context.meta('/products/zoll-aed-plus');
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/products/zoll-aed-plus');
  assert.equal(context.document.title, 'ZOLL AED Plus | Soteria Services');
  assert.equal(context.document.title, 'ZOLL AED Plus | Soteria Services');
  assert.equal(elements['meta[name="description"]'].attrs.content, productMetaDescription(context.products()[0]));
  assert.equal(elements['meta[property="og:title"]'].attrs.content, 'ZOLL AED Plus | Soteria Services');
  assert.equal(elements['meta[property="og:description"]'].attrs.content, productMetaDescription(context.products()[0]));
  const productHead = context.productSeo('/products/sos-zoll-aed-plus');
  assert.equal(productHead[0], 'ZOLL AED Plus | Soteria Services');
  assert.equal(productHead[1], productMetaDescription(context.products()[0]));
  context.meta('/products/not-published');
  assert.equal(context.document.title, HOME_TITLE);
  assert.equal(elements['link[rel="canonical"]'].attrs.href, 'https://www.soteriaservices.net/products/not-published');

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
  assert.doesNotMatch(stamped, /<title>Soteria Services \| Emergency Preparedness in Wallaceburg/);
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
