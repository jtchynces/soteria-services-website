const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');

async function unusedPort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function verify(preview) {
  const port = await unusedPort();
  const env = { ...process.env, PORT: String(port), NODE_ENV: 'test', PUBLIC_SITE_MODE: 'coming_soon', SOS_CATALOG_PREVIEW: 'false', SOS_PRICED_CATALOGUE: '', ENABLE_DEMO_CONTENT: 'false', SUPABASE_URL: '', VITE_SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '', SUPABASE_ANON_KEY: '', VITE_SUPABASE_ANON_KEY: '', STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' };
  const child = spawn(process.execPath, ['server.js', ...(preview ? ['--local-preview'] : [])], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Server did not start')), 10000);
      child.stdout.on('data', chunk => { if (String(chunk).includes('site running')) { clearTimeout(timeout); resolve(); } });
      child.once('error', error => { clearTimeout(timeout); reject(error); });
      child.once('exit', code => { clearTimeout(timeout); reject(new Error('Server exited: ' + code)); });
    });
    const base = `http://127.0.0.1:${port}`;
    const settings = await (await fetch(base + '/api/site-settings?localPreview=true')).json();
    assert.equal(settings.settings.public_site_mode, preview ? 'live' : 'coming_soon');
    const catalog = await (await fetch(base + '/api/products')).json();
    assert.equal(catalog.products.length > 0, preview);
    if (preview) {
      assert.ok(catalog.products.some(item => item.category === 'CPR Manikins'));
      assert.ok(catalog.products.every(item => item.mode === 'request_quote'));
      for (const page of ['/shop', '/courses', '/corporate-training', '/medical-services', '/emergency-management', '/health-safety', '/admin/products', '/why-soteria']) {
        const response = await fetch(base + page);
        assert.equal(response.status, 200, page);
        assert.match(await response.text(), /<main id="app">/);
      }
      const why = await fetch(base + '/why-soteria');
      const whyHtml = await why.text();
      assert.match(whyHtml, /<title>Why Soteria\? \| Prepared Today\. Protected Tomorrow\.<\/title>/);
      assert.match(whyHtml, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/why-soteria"/);
      assert.doesNotMatch(whyHtml, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/"/);
      for (const [oldPath, destination] of [['/soteria-pulse', '/soteria-ready'], ['/shop-equipment', '/shop'], ['/products', '/shop']]) {
        const redirect = await fetch(base + oldPath + '?source=check', { redirect: 'manual' });
        assert.equal(redirect.status, 308, oldPath);
        assert.equal(redirect.headers.get('location'), destination + '?source=check');
        await redirect.arrayBuffer();
      }
      const oldProduct = await fetch(base + '/products/sos-zoll-aed-plus', { redirect: 'manual' });
      assert.equal(oldProduct.status, 308);
      assert.equal(oldProduct.headers.get('location'), '/products/zoll-aed-plus');
      await oldProduct.arrayBuffer();
      const product = await fetch(base + '/products/zoll-aed-plus', { redirect: 'manual' });
      assert.equal(product.status, 200);
      assert.match(await product.text(), /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/products\/zoll-aed-plus"/);
      const inlineScript = await fetch(base + '/aed-inline.js');
      assert.equal(inlineScript.status, 200);
      assert.match(await inlineScript.text(), /AedInline/);
      for (const oldPath of ['/event-medical-services', '/remote-medical-services']) {
        const redirect = await fetch(base + oldPath + '?source=check', { redirect: 'manual' });
        assert.equal(redirect.status, 308);
        assert.equal(redirect.headers.get('location'), '/medical-services?source=check');
      }
      const coursesPage = await fetch(base + '/courses');
      assert.equal(coursesPage.status, 200);
      const coursesHtml = await coursesPage.text();
      assert.match(coursesHtml, /id="in-person-corporate-training"/);
      assert.match(coursesHtml, /Lambton County \(Sarnia\), Chatham-Kent \(Chatham\), and Essex County \(Windsor\)/);
      assert.match(coursesHtml, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/courses"/);
      assert.match(coursesHtml, /First Aid &amp; CPR Training in Chatham-Kent, Sarnia and Windsor/);
      assert.doesNotMatch(coursesHtml, /href="\/first-aid-training"/);
      for (const oldPath of ['/first-aid-training', '/first-aid-training/']) {
        const redirect = await fetch(base + oldPath + '?source=check', { redirect: 'manual' });
        assert.equal(redirect.status, 308, oldPath);
        assert.equal(redirect.headers.get('location'), '/courses?source=check');
      }
      const admin = await fetch(base + '/api/admin/products');
      assert.notEqual(admin.status, 200);
    }
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = new Promise(resolve => child.once('exit', resolve));
      child.kill();
      await stopped;
    }
  }
}

(async () => {
  await verify(true);
  await verify(false);
  console.log('Local and production-style HTTP preview checks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
