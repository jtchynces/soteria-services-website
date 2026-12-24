const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const net = require('node:net');
const { APP_ROUTES, isSpaPath, hasSoft404Rewrite } = require('../lib/site-routes');
const { PUBLIC_PAGES } = require('./generate-sitemap');

const REDIRECTS = {
  '/event-medical-services': '/medical-services',
  '/remote-medical-services': '/medical-services',
  '/first-aid-training': '/courses',
  '/soteria-pulse': '/soteria-ready',
  '/shop-equipment': '/shop',
  '/products': '/shop',
  '/products/paramedic-scissors': '/products/trauma-shears',
  '/products/scissors-universal-paramedic-s-s': '/products/universal-stainless-steel-scissors',
  '/products/paramedic-hip-holster-nylon': '/products/nylon-hip-holster'
};

function pageHtml() {
  return fs.readFileSync('404.html', 'utf8');
}

async function unusedPort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function textResponse(url, options) {
  const response = await fetch(url, options);
  return { response, body: await response.text() };
}

(async () => {
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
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
  assert.equal(hasSoft404Rewrite(vercel.rewrites), false);
  assert.equal(vercel.rewrites.some((rewrite) => rewrite.source === '/products/(.*)'), false);
  assert.equal(vercel.rewrites.some((rewrite) => rewrite.source === '/products/:slug(sos-.*)'), true);
  const robotsHeader = (source) => (vercel.headers || []).find((group) => group.source === source);
  for (const source of ['/cart', '/quote-cart', '/admin', '/admin/(.*)', '/checkout', '/checkout/(.*)', '/products/deposit', '/products/travel-expense', '/products/discount-of-5']) {
    const group = robotsHeader(source);
    assert.ok(group, source);
    assert.equal(group.headers.find((header) => header.key === 'X-Robots-Tag').value, 'noindex');
  }
  assert.equal(vercel.rewrites[0].source, '/api/(.*)');
  const headerGroup = (vercel.headers || []).find((group) => group.source === '/(.*)');
  assert.ok(headerGroup);
  const headers = Object.fromEntries(headerGroup.headers.map((header) => [header.key, header.value]));
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Strict-Transport-Security'], 'max-age=63072000');
  assert.match(headers['Content-Security-Policy'], /frame-ancestors 'none'/);

  const html = pageHtml();
  assert.match(html, /<title>Page not found \| Soteria Services<\/title>/);
  assert.match(html, /src="\/assets\/soteria-logo\.svg"/);
  assert.match(html, /href="\/styles\.css"/);
  assert.match(html, /id="not-found"/);
  assert.match(html, /<h1>Page not found<\/h1>/);
  assert.match(html, /name="robots" content="noindex"/);
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/shop"/);
  assert.match(html, /href="\/courses"/);
  assert.match(html, /<p>Authorized training partner and reseller of the Canadian Red Cross\.<\/p>/);
  assert.match(html, /class="nav-quote" href="\/request-quote">Request a Quote<\/a>/);
  assert.match(html, /class="footer-phone" data-company-phone href="tel:\+15483782140">548-378-2140<\/a>/);
  assert.doesNotMatch(html, /src="\/app\.js"/);
  assert.doesNotMatch(html, /data-link/);
  assert.ok(require('../scripts/deploy-assets').rootFiles.includes('404.html'));

  for (const page of PUBLIC_PAGES) assert.equal(isSpaPath(page), true, page);
  for (const route of APP_ROUTES) assert.equal(isSpaPath('/' + route), true, route);
  assert.equal(isSpaPath('/products/sos-zoll-aed-plus'), true);
  // Product-shaped URLs reach the product renderer, which returns 404 when the slug is unknown.
  assert.equal(isSpaPath('/products/not-a-real-product'), true);
  assert.equal(isSpaPath('/not-a-real-page'), false);
  assert.equal(isSpaPath('/admin/not-a-page'), false);
  assert.equal(isSpaPath('/checkout/not-a-page'), false);
  assert.equal(isSpaPath('/first-aid-training'), false);

  const port = await unusedPort();
  const env = {
    ...process.env,
    PORT: String(port),
    NODE_ENV: 'test',
    PUBLIC_SITE_MODE: 'coming_soon',
    SOS_CATALOG_PREVIEW: 'false',
    SOS_PRICED_CATALOGUE: '',
    ENABLE_DEMO_CONTENT: 'false',
    SUPABASE_URL: '',
    VITE_SUPABASE_URL: '',
    SUPABASE_SERVICE_ROLE_KEY: '',
    SUPABASE_ANON_KEY: '',
    VITE_SUPABASE_ANON_KEY: '',
    STRIPE_SECRET_KEY: '',
    STRIPE_WEBHOOK_SECRET: ''
  };
  const child = spawn(process.execPath, ['server.js'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Server did not start')), 10000);
      child.stdout.on('data', (chunk) => {
        if (String(chunk).includes('site running')) {
          clearTimeout(timeout);
          resolve();
        }
      });
      child.once('error', (error) => { clearTimeout(timeout); reject(error); });
      child.once('exit', (code) => { clearTimeout(timeout); reject(new Error('Server exited: ' + code)); });
    });
    const base = `http://127.0.0.1:${port}`;

    const home = await textResponse(base + '/');
    assert.equal(home.response.status, 200);
    assert.match(home.body, /<main id="app">/);
    assert.doesNotMatch(home.body, /<h1>Page not found<\/h1>/);

    const courses = await textResponse(base + '/courses/');
    assert.equal(courses.response.status, 200);
    assert.match(courses.body, /id="in-person-corporate-training"/);

    for (const route of APP_ROUTES) {
      const path = '/' + route;
      if (REDIRECTS[path]) continue;
      const page = await fetch(base + path);
      assert.equal(page.status, 200, path);
      await page.arrayBuffer();
    }

    for (const [path, destination] of Object.entries(REDIRECTS)) {
      for (const suffix of ['', '/']) {
        const redirect = await fetch(base + path + suffix + '?source=check', { redirect: 'manual' });
        assert.equal(redirect.status, 308, path + suffix);
        assert.equal(redirect.headers.get('location'), destination + '?source=check');
        await redirect.arrayBuffer();
      }
    }

    for (const suffix of ['', '/']) {
      const held = await fetch(base + '/mask-fit-testing' + suffix + '?source=check', { redirect: 'manual' });
      assert.equal(held.status, 301, '/mask-fit-testing' + suffix);
      assert.equal(held.headers.get('location'), '/health-safety?source=check');
      await held.arrayBuffer();
    }

    for (const missing of ['/not-a-real-page', '/not-a-real-page/', '/admin/not-a-page', '/checkout/not-a-page', '/missing/nested/page']) {
      const missingPage = await textResponse(base + missing);
      assert.equal(missingPage.response.status, 404, missing);
      assert.match(missingPage.response.headers.get('content-type'), /text\/html/);
      assert.match(missingPage.body, /<h1>Page not found<\/h1>/);
      assert.match(missingPage.body, /href="\/"/);
      assert.match(missingPage.body, /href="\/shop"/);
      assert.match(missingPage.body, /href="\/courses"/);
      assert.equal(missingPage.response.headers.get('x-frame-options'), 'DENY');
      assert.equal(missingPage.response.headers.get('strict-transport-security'), 'max-age=63072000');
      assert.match(missingPage.response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    }

    const unknownProduct = await textResponse(base + '/products/not-a-real-product');
    assert.equal(unknownProduct.response.status, 404);
    assert.match(unknownProduct.body, /<h1>Page not found<\/h1>/);
    assert.match(unknownProduct.body, /name="robots" content="noindex"/);
    assert.equal(unknownProduct.response.headers.get('x-robots-tag'), 'noindex');
    assert.doesNotMatch(unknownProduct.body, /<main id="app">/);
    assert.doesNotMatch(unknownProduct.body, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);

    for (const hidden of ['/cart', '/quote-cart', '/admin', '/admin/settings', '/admin/orders', '/checkout/success', '/checkout/cancel']) {
      const page = await textResponse(base + hidden);
      assert.equal(page.response.status, 200, hidden);
      assert.match(page.body, /name="robots" content="noindex"/, hidden);
      assert.equal(page.response.headers.get('x-robots-tag'), 'noindex', hidden);
      assert.match(page.body, new RegExp('rel="canonical" href="https://www\\.soteriaservices\\.net' + hidden.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'), hidden);
      assert.doesNotMatch(page.body, /<h1>Page not found<\/h1>/);
    }

    const oldProduct = await fetch(base + '/products/sos-zoll-aed-plus?source=check', { redirect: 'manual' });
    assert.equal(oldProduct.status, 308);
    assert.equal(oldProduct.headers.get('location'), '/products/zoll-aed-plus?source=check');
    await oldProduct.arrayBuffer();
    const oldTake2 = await fetch(base + '/products/sos-prestan-pp-fm-601m-ms?source=check', { redirect: 'manual' });
    assert.equal(oldTake2.status, 308);
    assert.equal(oldTake2.headers.get('location'), '/products/prestan-take2-kit-with-cpr-feedback?source=check');
    await oldTake2.arrayBuffer();
    const take2 = await textResponse(base + '/products/prestan-take2-kit-with-cpr-feedback');
    assert.equal(take2.response.status, 200);
    assert.match(take2.body, /<title>PRESTAN TAKE2 Kit with CPR Feedback \| Soteria Services<\/title>/);
    assert.match(take2.body, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/prestan-take2-kit-with-cpr-feedback"/);
    assert.doesNotMatch(take2.body, /\/products\/sos-/);
    const oldBag = await fetch(base + '/products/sos-web-s01759/', { redirect: 'manual' });
    assert.equal(oldBag.status, 308);
    assert.equal(oldBag.headers.get('location'), '/products/red-sos-bag');
    await oldBag.arrayBuffer();
    const deposit = await textResponse(base + '/products/deposit');
    assert.equal(deposit.response.status, 200);
    assert.match(deposit.body, /<title>Deposit \| Soteria Services<\/title>/);
    assert.match(deposit.body, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/deposit"/);
    assert.match(deposit.body, /name="robots" content="noindex"/);
    assert.equal(deposit.response.headers.get('x-robots-tag'), 'noindex');
    assert.doesNotMatch(deposit.body, /<h1>Page not found<\/h1>/);
    const travel = await textResponse(base + '/products/travel-expense');
    assert.equal(travel.response.status, 200);
    assert.match(travel.body, /name="robots" content="noindex"/);
    assert.equal(travel.response.headers.get('x-robots-tag'), 'noindex');
    const discount = await textResponse(base + '/products/discount-of-5');
    assert.equal(discount.response.status, 200);
    assert.match(discount.body, /name="robots" content="noindex"/);

    const knownProduct = await textResponse(base + '/products/zoll-aed-plus');
    assert.equal(knownProduct.response.status, 200);
    assert.match(knownProduct.body, /<title>ZOLL AED Plus \| Soteria Services<\/title>/);
    assert.match(knownProduct.body, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/zoll-aed-plus"/);
    assert.match(knownProduct.body, /<main id="app">/);
    assert.doesNotMatch(knownProduct.body, /<h1>Page not found<\/h1>/);
    assert.doesNotMatch(knownProduct.body, /\/products\/sos-/);
    const kit = await textResponse(base + '/products/athletic-standard-utility-box-plastic-medium');
    assert.equal(kit.response.status, 200);
    assert.match(kit.body, /<title>Athletic Standard - Utility Box \(Plastic\) Medium \| Soteria Services<\/title>/);
    assert.match(kit.body, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/athletic-standard-utility-box-plastic-medium"/);
    assert.doesNotMatch(kit.body, /<h1>Page not found<\/h1>/);

    const slugScript = await fetch(base + '/lib/product-slugs.js');
    assert.equal(slugScript.status, 200);
    assert.match(await slugScript.text(), /function publicSlug|publicSlug:/);
    const asset = await fetch(base + '/styles.css');
    assert.equal(asset.status, 200);
    await asset.arrayBuffer();
    const favicon = await fetch(base + '/assets/favicon.svg');
    assert.equal(favicon.status, 200);
    await favicon.arrayBuffer();
    const missingAsset = await textResponse(base + '/assets/does-not-exist.svg');
    assert.equal(missingAsset.response.status, 404);
    assert.equal(missingAsset.body, 'Not found');
    const forbidden = await fetch(base + '/server.js');
    assert.equal(forbidden.status, 403);
    await forbidden.arrayBuffer();

    const api = await textResponse(base + '/api/not-a-real-route');
    assert.equal(api.response.status, 404);
    assert.match(api.response.headers.get('content-type'), /json/);
    assert.equal(JSON.parse(api.body).error, 'API route not found');
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await stopped;
    }
  }

  console.log('Unknown URLs return HTTP 404 with the branded page.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
