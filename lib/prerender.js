const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://www.soteriaservices.net';
const SHARE_IMAGE = SITE + '/assets/soteria-logo.png';

// Public marketing pages and product shells are stamped at build time.
// Product bodies are captured by captureProductPages. Legacy sos- addresses
// are redirects, not files.
const PUBLIC_PRERENDER_ROUTES = [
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
];

const COURSE_ROUTES = new Set(['/courses', '/online-courses', '/corporate-training']);

const BROWSER_FILES = [
  'config/business.js',
  'lib/product-slugs.js',
  'lib/structured-data.js',
  'featured.js',
  'catalogue-sections.js',
  'aed-variants.js',
  'first-aid-training-copy.js',
  'installation-eligibility.js',
  'local-seo-pages.js',
  'course-sheets.js',
  'config/trust-strip.js',
  'expansion.js',
  'supplier-admin.js',
  'aed-sheet.js',
  'aed-catalog.js',
  'aed-inline.js',
  'address-complete.js',
  'lib/hst.js',
  'config/shipping.js',
  'lib/shipping.js',
  'checkout-totals.js',
  'quote-cart.js',
  'app.js'
];

const BOOT = 'initAuth().then(async()=>{loadCart();await loadProducts();await ProductProvider.loadAEDConfigurator();await loadAdminOrders();render()});';

function normalizePath(pathname) {
  const bare = String(pathname || '/').split('?')[0].split('#')[0];
  const trimmed = bare.replace(/\/+$/, '');
  if (!trimmed) return '/';
  return trimmed.startsWith('/') ? trimmed : '/' + trimmed;
}

function isPrerenderedPath(pathname) {
  return PUBLIC_PRERENDER_ROUTES.includes(normalizePath(pathname));
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error('Prerender HTML is missing ' + label + '.');
  return html.replace(pattern, replacement);
}

function elementStore() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        id,
        textContent: '',
        value: '',
        attrs: {},
        style: {},
        classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
        setAttribute(key, value) { this.attrs[key] = String(value); },
        getAttribute(key) { return Object.prototype.hasOwnProperty.call(this.attrs, key) ? this.attrs[key] : null; },
        addEventListener() {},
        closest() { return null; },
        matches() { return false; }
      });
    }
    return elements.get(id);
  }
  return {
    title: '',
    body: { classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } },
    head: { appendChild() {} },
    addEventListener() {},
    createElement() { return element('created-' + elements.size); },
    getElementById(id) { return element('id:' + id); },
    querySelector(selector) { return element('sel:' + selector); },
    querySelectorAll() { return []; }
  };
}

function browserSource(root) {
  const source = BROWSER_FILES.map((file) => fs.readFileSync(path.join(root, file), 'utf8')).join('\n;\n');
  if (!source.includes(BOOT)) throw new Error('Prerender bundle is missing the app boot call.');
  return source.replace(BOOT, '') + `
function __capture(pathname, catalog, featured) {
  serverProducts = Array.isArray(catalog) ? catalog : [];
  if (typeof ProductSlugs !== 'undefined') ProductSlugs.use(serverProducts);
  if (featured && typeof featured === 'object') featuredConfig = featured;
  location.pathname = pathname || '/';
  location.search = '';
  location.hash = '';
  location.href = ${JSON.stringify(SITE)} + (pathname === '/' ? '/' : pathname);
  meta(pathname);
  const contentOf = (selector) => {
    const node = document.querySelector(selector);
    return node && node.attrs ? String(node.attrs.content || '') : '';
  };
  const link = document.querySelector('link[rel="canonical"]');
  const main = routesFor(pathname)();
  if (typeof main !== 'string' || !main.trim()) throw new Error('Empty prerender for ' + pathname);
  return {
    title: document.title,
    description: contentOf('meta[name="description"]'),
    ogTitle: contentOf('meta[property="og:title"]'),
    ogDescription: contentOf('meta[property="og:description"]'),
    ogUrl: contentOf('meta[property="og:url"]'),
    ogImage: contentOf('meta[property="og:image"]'),
    canonical: link && link.attrs ? String(link.attrs.href || '') : '',
    schema: document.getElementById('schema-json').textContent,
    main
  };
}
function __setProducts(catalog) {
  serverProducts = Array.isArray(catalog) ? catalog : [];
  if (typeof ProductSlugs !== 'undefined') ProductSlugs.use(serverProducts);
}
function __productMain(pathname) {
  location.pathname = pathname || '/';
  location.search = '';
  location.hash = '';
  location.href = ${JSON.stringify(SITE)} + pathname;
  const main = routesFor(pathname)();
  if (typeof main !== 'string' || !main.trim()) throw new Error('Empty product prerender for ' + pathname);
  if (main.indexOf('<script') !== -1) throw new Error('Product prerender contains a script: ' + pathname);
  return main;
}
`;
}

function createBrowser() {
  const root = path.join(__dirname, '..');
  const documentStub = elementStore();
  const storage = { getItem() { return null; }, setItem() {}, removeItem() {} };
  const location = { pathname: '/', search: '', hash: '', origin: SITE, href: SITE + '/' };
  const context = {
    SoteriaBusinessOverrides: require('./business-profile').loadBusinessProfile(),
    console,
    document: documentStub,
    location,
    history: { pushState() {}, replaceState() {} },
    localStorage: storage,
    sessionStorage: storage,
    navigator: { language: 'en-CA' },
    URL,
    URLSearchParams,
    fetch: async () => { throw new Error('Prerender does not use the network.'); },
    setTimeout,
    clearTimeout
  };
  context.window = {
    document: documentStub,
    location,
    addEventListener() {},
    scrollTo() {},
    supabase: undefined
  };
  vm.createContext(context);
  vm.runInContext(browserSource(root), context, { filename: 'prerender-bundle.js' });
  return context;
}

async function localCatalogue() {
  const previous = process.env.SOS_PRICED_CATALOGUE;
  process.env.SOS_PRICED_CATALOGUE = 'true';
  try {
    const { getProductList } = require('./content');
    return await getProductList(null);
  } finally {
    if (previous === undefined) delete process.env.SOS_PRICED_CATALOGUE;
    else process.env.SOS_PRICED_CATALOGUE = previous;
  }
}

let sharedBrowser = null;

function browser() {
  if (!sharedBrowser) sharedBrowser = createBrowser();
  return sharedBrowser;
}

function captureProductPages(products) {
  const context = browser();
  const list = (Array.isArray(products) ? products : []).filter((product) => product && product.id);
  context.__setProducts(list);
  const ProductSlugs = require('./product-slugs');
  const pages = new Map();
  for (const product of list) {
    const slug = ProductSlugs.publicSlug(product);
    if (!slug || String(slug).startsWith('sos-')) continue;
    const route = '/products/' + encodeURIComponent(slug);
    const main = context.__productMain(route);
    if (!/<h1[\s>]/.test(main)) throw new Error('Product prerender has no heading for ' + product.id);
    if (main.includes('>Product not found<')) throw new Error('Product prerender did not find ' + product.id);
    pages.set(product.id, { route, main, slug });
  }
  return pages;
}

let pagesPromise = null;

async function loadPages() {
  const browser = createBrowser();
  const products = await localCatalogue();
  const featured = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'featured.json'), 'utf8'));
  const pages = new Map();
  for (const route of PUBLIC_PRERENDER_ROUTES) {
    const captured = browser.__capture(route, JSON.parse(JSON.stringify(products)), JSON.parse(JSON.stringify(featured)));
    pages.set(route, assertPage(route, captured));
  }
  return pages;
}

function readyPages() {
  if (!pagesPromise) {
    pagesPromise = loadPages().catch((error) => {
      pagesPromise = null;
      throw error;
    });
  }
  return pagesPromise;
}

function assertPage(route, captured) {
  const canonical = route === '/' ? SITE + '/' : SITE + route;
  if (!captured.title || !captured.description) throw new Error('Missing title or description for ' + route);
  if (captured.canonical !== canonical) throw new Error('Unexpected canonical for ' + route + ': ' + captured.canonical);
  if (captured.ogUrl !== canonical) throw new Error('Unexpected og:url for ' + route);
  if (captured.ogTitle !== captured.title) throw new Error('og:title does not match the title for ' + route);
  if (captured.ogDescription !== captured.description) throw new Error('og:description does not match the description for ' + route);
  if (!captured.ogImage || captured.ogImage === canonical) throw new Error('Missing og:image for ' + route);
  if (!/^https:\/\/www\.soteriaservices\.net\//.test(captured.ogImage)) throw new Error('og:image must be an absolute site URL for ' + route);
  if (/<script\b/i.test(captured.main)) throw new Error('Prerendered ' + route + ' contains a script.');
  if (!/<h1[\s>]/.test(captured.main)) throw new Error('Prerendered ' + route + ' has no heading.');
  let schema;
  try { schema = JSON.parse(captured.schema); } catch (error) { throw new Error('Invalid JSON-LD for ' + route); }
  if (route === '/courses') {
    const copy = ['id="in-person-corporate-training"', 'Lambton County (Sarnia)', 'Chatham-Kent (Chatham)', 'Essex County (Windsor)', 'southwestern Ontario across those three counties', 'Soteria can travel further on request'];
    for (const phrase of copy) {
      if (!captured.main.includes(phrase)) throw new Error('Courses prerender is missing ' + phrase);
    }
  }
  require('./structured-data').assertNoForbidden(schema, route);
  const webPageRoutes = new Set(['/about', '/contact', '/privacy-policy', '/terms-of-use', '/accessibility-statement']);
  if (route === '/') {
    require('./structured-data').assertHomepage(schema);
  } else if (COURSE_ROUTES.has(route)) {
    if (schema['@type'] !== 'Course') throw new Error(route + ' JSON-LD must be a Course.');
  } else if (webPageRoutes.has(route)) {
    if (schema['@type'] !== 'WebPage') throw new Error(route + ' JSON-LD must be a WebPage.');
    if (schema['@type'] === 'Service' || schema['@type'] === 'Course') throw new Error(route + ' must not use Service or Course schema.');
  } else if (['/emergency-management', '/health-safety', '/medical-services'].includes(route)) {
    const offerings = require('./structured-data').SERVICE_PAGE_OFFERINGS[route] || [];
    const nodes = Array.isArray(schema['@graph']) ? schema['@graph'] : [];
    if (!nodes.length || nodes.some((node) => !node || node['@type'] !== 'Service')) {
      throw new Error(route + ' JSON-LD must list Service entries for the services on the page.');
    }
    if (nodes.length !== offerings.length) {
      throw new Error(route + ' JSON-LD must include one Service entry per listed service.');
    }
    offerings.forEach((item, index) => {
      if (nodes[index].name !== item.name) throw new Error(route + ' JSON-LD is missing ' + item.name + '.');
    });
  } else if (schema['@type'] !== 'Service') {
    throw new Error(route + ' JSON-LD must be a Service.');
  }
  return { ...captured, schema };
}

function stamp(html, route, captured) {
  let next = String(html);
  next = replaceOnce(next, /(<title>)[\s\S]*?(<\/title>)/, '$1' + escapeAttr(captured.title) + '$2', 'title');
  next = replaceOnce(next, /(<meta name="description" content=")[^"]*(")/, '$1' + escapeAttr(captured.description) + '$2', 'description');
  next = replaceOnce(next, /(<meta property="og:title" content=")[^"]*(")/, '$1' + escapeAttr(captured.ogTitle) + '$2', 'og:title');
  next = replaceOnce(next, /(<meta property="og:description" content=")[^"]*(")/, '$1' + escapeAttr(captured.ogDescription) + '$2', 'og:description');
  next = replaceOnce(next, /(<meta property="og:url" content=")[^"]*(")/, '$1' + escapeAttr(captured.ogUrl) + '$2', 'og:url');
  next = replaceOnce(next, /(<meta property="og:image" content=")[^"]*(")/, '$1' + escapeAttr(captured.ogImage) + '$2', 'og:image');
  next = replaceOnce(next, /(<link rel="canonical" href=")[^"]*(")/, '$1' + escapeAttr(captured.canonical) + '$2', 'canonical');
  const json = JSON.stringify(captured.schema).replace(/</g, '\\u003c');
  next = replaceOnce(next, /<script type="application\/ld\+json" id="schema-json">[\s\S]*?<\/script>/, '<script type="application/ld+json" id="schema-json">' + json + '</script>', 'JSON-LD');
  const inner = '<div id="prerender-route" hidden data-prerender="' + escapeAttr(route) + '"></div>' + captured.main;
  next = replaceOnce(next, /<main id="app">[\s\S]*?<\/main>/, '<main id="app">' + inner + '</main>', 'main');
  return next;
}

async function prerenderPublicHtml(html, pathname) {
  const route = normalizePath(pathname);
  if (!PUBLIC_PRERENDER_ROUTES.includes(route)) return html;
  const pages = await readyPages();
  const captured = pages.get(route);
  if (!captured) throw new Error('No prerender captured for ' + route);
  return stamp(html, route, captured);
}

module.exports = {
  SITE,
  SHARE_IMAGE,
  PUBLIC_PRERENDER_ROUTES,
  normalizePath,
  isPrerenderedPath,
  prerenderPublicHtml,
  captureProductPages
};
