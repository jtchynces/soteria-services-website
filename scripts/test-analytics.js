const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { spawn } = require('node:child_process');
const net = require('node:net');
const { applyFirstAidTrainingHtml } = require('../lib/first-aid-training-page');
const { applyProductHtml } = require('../lib/product-page-html');
const analyticsConfig = require('../lib/public-analytics');
const { summarizeSession } = require('../lib/checkout-summary');

const shell = fs.readFileSync('index.html', 'utf8');
const analyticsSource = fs.readFileSync('analytics.js', 'utf8');

function withEnv(values, run) {
  const previous = {};
  for (const key of Object.keys(values)) {
    previous[key] = process.env[key];
    if (values[key] == null) delete process.env[key];
    else process.env[key] = values[key];
  }
  try { return run(); }
  finally {
    for (const key of Object.keys(previous)) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

function harness(options) {
  const nodes = [];
  const documentListeners = {};
  function walk(el) {
    return (el.children || []).flatMap((child) => [child, ...walk(child)]);
  }
  function create(tag) {
    const el = {
      tag,
      id: '',
      className: '',
      hidden: false,
      tabIndex: 0,
      textContent: '',
      async: false,
      src: '',
      attrs: {},
      children: [],
      listeners: {},
      focused: false,
      setAttribute(key, value) {
        this.attrs[key] = String(value);
        if (key === 'id') this.id = String(value);
      },
      getAttribute(key) {
        return Object.prototype.hasOwnProperty.call(this.attrs, key) ? this.attrs[key] : null;
      },
      appendChild(child) {
        this.children.push(child);
        nodes.push(child);
        return child;
      },
      addEventListener(type, fn) {
        (this.listeners[type] = this.listeners[type] || []).push(fn);
      },
      querySelector(selector) {
        const id = selector.startsWith('#') ? selector.slice(1) : '';
        return walk(this).find((child) => child.id === id) || null;
      },
      focus() { this.focused = true; }
    };
    el.classList = {
      add(name) { el.className = (el.className + ' ' + name).trim(); },
      remove(name) { el.className = el.className.split(/\s+/).filter((part) => part !== name).join(' '); }
    };
    return el;
  }
  const head = create('head');
  const body = create('body');
  const cookieButton = create('button');
  cookieButton.id = 'cookie-settings';
  cookieButton.hidden = true;
  nodes.push(cookieButton);
  const path = options.path || '/';
  const search = options.search || '';
  const meta = options.measurementId
    ? { getAttribute(name) { return name === 'content' ? options.measurementId : null; } }
    : null;
  const local = Object.assign({}, options.local || {});
  const session = {};
  const document = {
    title: options.title || 'Soteria Services',
    head,
    body,
    cookie: '_ga=1; theme=light',
    getElementById(id) {
      return nodes.find((node) => node.id === id) || null;
    },
    querySelector(selector) {
      if (selector === 'meta[name="ga-measurement-id"]') return meta;
      return null;
    },
    createElement: create,
    addEventListener(type, fn) {
      (documentListeners[type] = documentListeners[type] || []).push(fn);
    }
  };
  const context = {
    location: {
      pathname: path,
      search,
      href: 'https://www.soteriaservices.net' + path + search,
      hostname: 'www.soteriaservices.net'
    },
    localStorage: {
      getItem(key) { return Object.prototype.hasOwnProperty.call(local, key) ? local[key] : null; },
      setItem(key, value) { local[key] = String(value); }
    },
    sessionStorage: {
      getItem(key) { return Object.prototype.hasOwnProperty.call(session, key) ? session[key] : null; },
      setItem(key, value) { session[key] = String(value); }
    },
    document,
    dataLayer: []
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(analyticsSource, context);
  return { context, head, body, cookieButton, documentListeners, local, nodes };
}

function argsOf(entry) {
  return Array.from(entry);
}

function googleScripts(head) {
  return head.children.filter((node) => node.tag === 'script' && String(node.src).includes('googletagmanager.com'));
}

function consentCommands(dataLayer) {
  return dataLayer.map(argsOf).filter((entry) => entry[0] === 'consent');
}

delete process.env.VITE_GA_MEASUREMENT_ID;
delete process.env.GOOGLE_SITE_VERIFICATION;
assert.equal(analyticsConfig.measurementId(), '');
assert.equal(analyticsConfig.siteVerification(), '');
assert.equal(analyticsConfig.applyPublicAnalyticsHtml(shell), shell);
assert.doesNotMatch(shell, /ga-measurement-id|google-site-verification|googletagmanager\.com|G-[A-Z0-9]{6,}/);
assert.match(shell, /id="cookie-settings"/);
assert.match(shell, /src="\/analytics\.js"/);

const stamped = withEnv({
  VITE_GA_MEASUREMENT_ID: ' "g-abc12345" ',
  GOOGLE_SITE_VERIFICATION: 'verify_token_123456'
}, () => analyticsConfig.applyPublicAnalyticsHtml(shell));
assert.match(stamped, /<meta name="ga-measurement-id" content="G-ABC12345" \/>/);
assert.match(stamped, /<meta name="google-site-verification" content="verify_token_123456" \/>/);
assert.doesNotMatch(stamped, /googletagmanager\.com/);
assert.equal(withEnv({
  VITE_GA_MEASUREMENT_ID: ' "g-abc12345" ',
  GOOGLE_SITE_VERIFICATION: 'verify_token_123456'
}, () => analyticsConfig.applyPublicAnalyticsHtml(stamped)).match(/ga-measurement-id/g).length, 1);

const courses = applyFirstAidTrainingHtml(stamped);
assert.match(courses, /name="ga-measurement-id" content="G-ABC12345"/);
assert.match(courses, /name="google-site-verification" content="verify_token_123456"/);
assert.match(courses, /rel="canonical" href="https:\/\/www\.soteriaservices\.net\/courses"/);
const product = applyProductHtml(stamped, { id: 'sos-zoll-aed-plus', name: 'ZOLL AED Plus', description: 'An AED from ZOLL.' });
assert.match(product, /name="ga-measurement-id" content="G-ABC12345"/);
assert.match(product, /name="google-site-verification" content="verify_token_123456"/);
assert.match(product, /<title>ZOLL AED Plus \| Soteria Services<\/title>/);

assert.equal(withEnv({ VITE_GA_MEASUREMENT_ID: 'UA-123456', GOOGLE_SITE_VERIFICATION: '<script>' }, () => {
  const html = analyticsConfig.applyPublicAnalyticsHtml(shell);
  assert.equal(analyticsConfig.measurementId(), '');
  assert.equal(analyticsConfig.siteVerification(), '');
  return html;
}), shell);
assert.equal(withEnv({ GOOGLE_SITE_VERIFICATION: 'short' }, () => analyticsConfig.siteVerification()), '');

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const csp = vercel.headers[0].headers.find((header) => header.key === 'Content-Security-Policy').value;
const directive = (name) => csp.split(';').map((part) => part.trim()).find((part) => part.startsWith(name + ' '));
const scriptSrc = directive('script-src');
const imgSrc = directive('img-src');
const connectSrc = directive('connect-src');
for (const host of ['https://www.googletagmanager.com', 'https://*.googletagmanager.com', 'https://www.google-analytics.com', 'https://*.google-analytics.com']) {
  assert.match(scriptSrc, new RegExp(host.replace(/[.*]/g, '\\$&')));
  assert.match(imgSrc, new RegExp(host.replace(/[.*]/g, '\\$&')));
  assert.match(connectSrc, new RegExp(host.replace(/[.*]/g, '\\$&')));
}
assert.match(connectSrc, /https:\/\/\*\.analytics\.google\.com/);
assert.match(connectSrc, /https:\/\/www\.analytics\.google\.com/);
assert.match(scriptSrc, /https:\/\/challenges\.cloudflare\.com/);
assert.match(connectSrc, /https:\/\/challenges\.cloudflare\.com/);
assert.match(fs.readFileSync('scripts/build-static.js', 'utf8'), /stampAnalytics\(dist\)/);
const renderSource = fs.readFileSync('app.js', 'utf8');
const renderAt = renderSource.indexOf('function render()');
const renderBody = renderSource.slice(renderAt, renderSource.indexOf('function isAedDeviceProduct'));
assert.ok(renderBody.indexOf('ProductSlugs') < renderBody.indexOf('SoteriaAnalytics.pageView()'));
assert.match(scriptSrc, /https:\/\/cdn\.jsdelivr\.net/);
assert.match(scriptSrc, /https:\/\/ws1\.postescanada-canadapost\.ca/);
assert.match(scriptSrc, /sha256-bIaVlZ7HW75i\+4zDNl56Yw9HwpygUnHJpF9pk6Cbmjs=/);
assert.doesNotMatch(scriptSrc, /unsafe-inline/);
assert.match(csp, /default-src 'self'/);
assert.match(csp, /frame-ancestors 'none'/);
assert.match(csp, /object-src 'none'/);
assert.match(csp, /form-action [^;]*https:\/\/checkout\.stripe\.com/);
assert.doesNotMatch(csp, /doubleclick|googlesyndication|\*\.google\.com/);

const robots = fs.readFileSync('robots.txt', 'utf8');
assert.match(robots, /^User-agent: \*$/m);
assert.match(robots, /^Allow: \/$/m);
assert.match(robots, /^Disallow: \/checkout$/m);
assert.match(robots, /^Disallow: \/cart$/m);
assert.match(robots, /^Disallow: \/quote-cart$/m);
assert.match(robots, /^Disallow: \/admin$/m);
assert.match(robots, /^Sitemap: https:\/\/www\.soteriaservices\.net\/sitemap\.xml$/m);
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
assert.match(sitemap, /<loc>https:\/\/www\.soteriaservices\.net\/<\/loc>/);
assert.doesNotMatch(sitemap, /<loc>[^<]*\/checkout/);
assert.doesNotMatch(sitemap, /<loc>[^<]*\/cart/);

const priced = summarizeSession({
  id: 'cs_test_order',
  currency: 'cad',
  amount_total: 1999,
  customer_details: { name: 'Ava Stone', email: 'ava@valid.ca', phone: '555' },
  line_items: { data: [] }
});
assert.equal(priced.value, 19.99);
assert.equal(priced.currency, 'CAD');
assert.equal(priced.email, 'ava@valid.ca');
const missingAmount = summarizeSession({ id: 'cs_test_missing', customer_details: { email: 'a@b.ca' } });
assert.equal(missingAmount.value, null);
assert.equal(missingAmount.currency, 'CAD');

const idle = harness({});
assert.equal(idle.cookieButton.hidden, true);
assert.equal(googleScripts(idle.head).length, 0);
assert.equal(idle.context.dataLayer.length, 0);
assert.equal(idle.body.children.some((node) => node.id === 'cookie-banner'), false);
idle.context.SoteriaAnalytics.beginCheckout({ amount: 1000, email: 'person@example.com', customer: 'Pat' });
idle.context.SoteriaAnalytics.generateLead('quote');
idle.context.SoteriaAnalytics.purchase({ transactionId: 'cs_test_order', value: 10, currency: 'CAD', email: 'person@example.com' });
assert.equal(googleScripts(idle.head).length, 0);

const pending = harness({ measurementId: 'G-ABC12345', path: '/contact', title: 'Contact' });
assert.equal(pending.cookieButton.hidden, false);
assert.equal(googleScripts(pending.head).length, 0);
const banner = pending.nodes.find((node) => node.id === 'cookie-banner');
assert.ok(banner);
assert.equal(banner.hidden, false);
assert.equal(banner.attrs.role, 'dialog');
assert.equal(banner.attrs['aria-modal'], 'false');
const rejectButton = pending.nodes.find((node) => node.id === 'cookie-reject');
rejectButton.listeners.click[0]();
assert.equal(googleScripts(pending.head).length, 0);
assert.equal(pending.local['soteria-analytics-consent'], 'denied');
assert.equal(banner.hidden, true);
pending.context.SoteriaAnalytics.openSettings(true);
assert.equal(banner.hidden, false);
assert.equal(banner.focused, true);
pending.documentListeners.keydown[0]({ key: 'Escape' });
assert.equal(banner.hidden, true);

const fresh = harness({ measurementId: 'G-ABC12345', path: '/shop', search: '?q=aed', title: 'Shop' });
assert.equal(fresh.nodes.find((node) => node.id === 'cookie-accept').textContent, 'Accept analytics');
fresh.nodes.find((node) => node.id === 'cookie-accept').listeners.click[0]();
assert.equal(fresh.local['soteria-analytics-consent'], 'granted');
assert.equal(googleScripts(fresh.head).length, 1);
assert.equal(googleScripts(fresh.head)[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-ABC12345');
const commands = consentCommands(fresh.context.dataLayer);
assert.equal(commands[0][1], 'default');
assert.equal(commands[0][2].analytics_storage, 'denied');
assert.equal(commands[0][2].ad_storage, 'denied');
assert.equal(commands[0][2].ad_user_data, 'denied');
assert.equal(commands[0][2].ad_personalization, 'denied');
assert.equal(commands[1][1], 'update');
assert.equal(commands[1][2].analytics_storage, 'granted');
assert.equal(commands[1][2].ad_user_data, 'denied');
const configIndex = fresh.context.dataLayer.map(argsOf).findIndex((entry) => entry[0] === 'config');
const defaultIndex = fresh.context.dataLayer.map(argsOf).findIndex((entry) => entry[0] === 'consent' && entry[1] === 'default');
assert.ok(defaultIndex >= 0 && defaultIndex < configIndex);
const pageViews = fresh.context.dataLayer.map(argsOf).filter((entry) => entry[0] === 'event' && entry[1] === 'page_view');
assert.equal(pageViews.length, 1);
assert.equal(pageViews[0][2].page_path, '/shop?q=aed');
assert.equal(pageViews[0][2].page_title, 'Shop');
fresh.context.document.title = 'Cart';
fresh.context.location.pathname = '/cart';
fresh.context.location.search = '';
fresh.context.location.href = 'https://www.soteriaservices.net/cart';
fresh.context.SoteriaAnalytics.pageView();
fresh.context.SoteriaAnalytics.pageView();
const paths = fresh.context.dataLayer.map(argsOf).filter((entry) => entry[1] === 'page_view').map((entry) => entry[2].page_path);
assert.equal(paths.join('|'), '/shop?q=aed|/cart');

fresh.context.SoteriaAnalytics.beginCheckout({ amount: 1999, email: 'person@example.com', customer: 'Pat', name: 'Pat' });
const checkout = fresh.context.dataLayer.map(argsOf).filter((entry) => entry[1] === 'begin_checkout');
assert.equal(checkout.length, 1);
assert.equal(checkout[0][2].value, 19.99);
assert.equal(checkout[0][2].currency, 'CAD');
assert.equal(checkout[0][2].transport_type, 'beacon');
assert.equal(Object.prototype.hasOwnProperty.call(checkout[0][2], 'email'), false);
assert.equal(Object.prototype.hasOwnProperty.call(checkout[0][2], 'customer'), false);

fresh.context.SoteriaAnalytics.purchase({
  transactionId: 'cs_test_order',
  value: 19.99,
  currency: 'CAD',
  email: 'person@example.com',
  name: 'Pat',
  phone: '555'
});
fresh.context.SoteriaAnalytics.purchase({ transactionId: 'cs_test_order', value: 19.99, currency: 'CAD' });
const purchases = fresh.context.dataLayer.map(argsOf).filter((entry) => entry[1] === 'purchase');
assert.equal(purchases.length, 1);
assert.equal(purchases[0][2].transaction_id, 'cs_test_order');
assert.equal(purchases[0][2].value, 19.99);
assert.equal(purchases[0][2].currency, 'CAD');
assert.equal(JSON.stringify(purchases[0][2]).includes('person@example.com'), false);
assert.equal(JSON.stringify(purchases[0][2]).includes('Pat'), false);

fresh.context.SoteriaAnalytics.generateLead('course_inquiry');
fresh.context.SoteriaAnalytics.generateLead('not a valid form');
const leads = fresh.context.dataLayer.map(argsOf).filter((entry) => entry[1] === 'generate_lead');
assert.equal(leads.length, 1);
assert.equal(leads[0][2].form_id, 'course_inquiry');
assert.equal(Object.keys(leads[0][2]).join(','), 'form_id');

const remembered = harness({
  measurementId: 'G-ABC12345',
  path: '/courses',
  title: 'Training',
  local: { 'soteria-analytics-consent': 'granted' }
});
assert.equal(googleScripts(remembered.head).length, 1);
assert.equal(remembered.nodes.some((node) => node.id === 'cookie-banner'), false);
remembered.context.SoteriaAnalytics.pageView();
assert.equal(remembered.context.dataLayer.map(argsOf).some((entry) => entry[1] === 'page_view' && entry[2].page_path === '/courses'), true);

const denied = harness({ measurementId: 'NOT-AN-ID' });
assert.equal(googleScripts(denied.head).length, 0);
assert.equal(denied.cookieButton.hidden, true);

const queued = harness({ measurementId: 'G-ABC12345' });
queued.context.SoteriaAnalytics.generateLead('quote');
queued.context.SoteriaAnalytics.purchase({ transactionId: 'cs_queued', value: 5, currency: 'CAD', email: 'hidden@example.com' });
assert.equal(queued.context.dataLayer.map(argsOf).some((entry) => entry[0] === 'event'), false);
queued.nodes.find((node) => node.id === 'cookie-accept').listeners.click[0]();
const queuedEvents = queued.context.dataLayer.map(argsOf).filter((entry) => entry[0] === 'event');
assert.ok(queuedEvents.some((entry) => entry[1] === 'generate_lead' && entry[2].form_id === 'quote'));
assert.ok(queuedEvents.some((entry) => entry[1] === 'purchase' && entry[2].transaction_id === 'cs_queued' && entry[2].value === 5 && !JSON.stringify(entry[2]).includes('@')));

for (const file of ['app.js', 'quote-cart.js', 'expansion.js']) {
  const source = fs.readFileSync(file, 'utf8');
  assert.match(source, /SoteriaAnalytics\.beginCheckout|SoteriaAnalytics\.generateLead|SoteriaAnalytics\.pageView|SoteriaAnalytics\.purchase/);
}
assert.match(fs.readFileSync('app.js', 'utf8'), /SoteriaAnalytics\.pageView\(\)/);
assert.match(fs.readFileSync('app.js', 'utf8'), /SoteriaAnalytics\.beginCheckout\(data\.order\)/);
assert.match(fs.readFileSync('app.js', 'utf8'), /SoteriaAnalytics\.beginCheckout\(result\.order\)/);
assert.match(fs.readFileSync('quote-cart.js', 'utf8'), /SoteriaAnalytics\.beginCheckout\(result\.order\)/);
assert.match(fs.readFileSync('expansion.js', 'utf8'), /generateLead\('course_inquiry'\)/);
assert.match(fs.readFileSync('expansion.js', 'utf8'), /generateLead\(medical \? 'contact' : 'course_inquiry'\)/);
assert.match(fs.readFileSync('docs/analytics.md', 'utf8'), /VITE_GA_MEASUREMENT_ID/);
assert.match(fs.readFileSync('docs/analytics.md', 'utf8'), /GOOGLE_SITE_VERIFICATION/);
assert.match(fs.readFileSync('docs/analytics.md', 'utf8'), /Search Console links/);
assert.match(fs.readFileSync('README.md', 'utf8'), /docs\/analytics\.md/);

function unusedPort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject).listen(0, '127.0.0.1', () => {
      const port = probe.address().port;
      probe.close(() => resolve(port));
    });
  });
}

async function serve(env) {
  const port = await unusedPort();
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, ...env, PORT: String(port), NODE_ENV: 'test' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server did not start')), 10000);
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('site running')) {
        clearTimeout(timeout);
        resolve();
      }
    });
    child.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error('Server exited: ' + code));
    });
  });
  return { port, child };
}

async function stop(child) {
  if (child.exitCode === null && child.signalCode === null) {
    const stopped = new Promise((resolve) => child.once('exit', resolve));
    child.kill();
    await stopped;
  }
}

(async () => {
  const plain = await serve({ VITE_GA_MEASUREMENT_ID: '', GOOGLE_SITE_VERIFICATION: '' });
  try {
    const home = await fetch(`http://127.0.0.1:${plain.port}/`);
    const html = await home.text();
    assert.equal(home.status, 200);
    assert.doesNotMatch(html, /ga-measurement-id|google-site-verification|googletagmanager/);
    assert.match(html, /src="\/analytics\.js"/);
    const coursesPage = await (await fetch(`http://127.0.0.1:${plain.port}/courses`)).text();
    assert.match(coursesPage, /id="in-person-corporate-training"/);
    assert.doesNotMatch(coursesPage, /googletagmanager|google-site-verification/);
    const script = await fetch(`http://127.0.0.1:${plain.port}/analytics.js`);
    assert.equal(script.status, 200);
    assert.match(await script.text(), /analytics_storage: 'denied'/);
  } finally {
    await stop(plain.child);
  }

  const tagged = await serve({
    VITE_GA_MEASUREMENT_ID: 'G-ABC12345',
    GOOGLE_SITE_VERIFICATION: 'verify_token_123456'
  });
  try {
    for (const path of ['/', '/contact', '/courses', '/products/zoll-aed-plus']) {
      const html = await (await fetch(`http://127.0.0.1:${tagged.port}${path}`)).text();
      assert.match(html, /name="ga-measurement-id" content="G-ABC12345"/, path);
      assert.match(html, /name="google-site-verification" content="verify_token_123456"/, path);
      assert.doesNotMatch(html, /googletagmanager\.com/, path);
    }
    const product = await (await fetch(`http://127.0.0.1:${tagged.port}/products/zoll-aed-plus`)).text();
    assert.match(product, /<title>ZOLL AED Plus \| Soteria Services<\/title>/);
  } finally {
    await stop(tagged.child);
  }

  console.log('Analytics, consent, and Search Console checks passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
