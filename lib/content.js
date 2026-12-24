const { createClient } = require('@supabase/supabase-js');
const { PRODUCTS } = require('./products');
const SOS_QUOTE_CATALOG = require('./sos-quote-catalog');
const SOS_FIRST_AID_CATALOG = require('./sos-first-aid-catalog');
const { mergePreview, mergeDatabaseCatalogue, presentStockLabel } = require('./priced-catalogue');
const { publicCourses: redCrossCourses } = require('./red-cross-online-courses');
const { canonicalCategory, isAthleticUtilityBox } = require('./catalogue-categories');
const { envFlag, checkoutEnabled, checkoutGate, resolveCommerceMode, stripePublishable } = require('./env-flag');
const { applyProductImages } = require('./product-images');
const { applyIncluded } = require('./aed-included');
const { overlayTraining } = require('./soteria-training');
const trainingCopy = require('../first-aid-training-copy');
const sections = require('../catalogue-sections');

const DEFAULT_SETTINGS = {
  public_site_mode: process.env.PUBLIC_SITE_MODE || 'coming_soon',
  company_name: 'Soteria Services',
  company_email: process.env.COMPANY_EMAIL || 'josh@soteriaservices.net',
  company_phone: process.env.COMPANY_PHONE || '',
  company_logo_url: '',
  logo_url: '',
  primary_cta_text: 'Request a Quote',
  primary_cta_url: '/request-quote'
};

const DEFAULT_CONTENT = [
  { slug: 'home', title: 'Soteria Services', summary: 'Soteria Services provides emergency preparedness, workplace safety, professional training, AED solutions and medical services to businesses, industries, communities and organizations across Southwestern Ontario. Founded in 2017 in Wallaceburg, Ontario (Chatham-Kent), Canada.', body: 'Preparedness should already be in place. We help you protect your people and keep the work practical, so your organization is ready when it matters.', sort_order: 10 },
  { slug: 'why-soteria', title: 'Why Soteria?', summary: 'Soteria Services exists because emergency preparedness should never be an afterthought. We help organizations protect their people, reduce risk, and build confidence through practical training, safety programs, medical readiness, and emergency preparedness solutions.', body: 'Preparedness should be clear, useful, and grounded in real-world response needs.', sort_order: 20 },
  { slug: 'first-aid-training', title: 'First Aid and CPR Training', summary: trainingCopy.OFFERING, body: trainingCopy.AREA, sort_order: 30 },
  { slug: 'aed-sales-programs', title: 'AED', summary: 'AED Sales Ontario, AED Programs for Businesses, first aid kits, and AED readiness support.', body: 'AED sales, program setup, supplies, and readiness support for workplaces and organizations.', sort_order: 40 },
  { slug: 'event-medical-services', title: 'Event Medical Services', summary: 'Professional event first aid and medical standby coverage for community events, workplace events, festivals, private events, sporting events, training events, and public gatherings.', body: 'Event first aid coverage, medical standby, incident documentation, AED availability, first aid station setup, planning, and post-event summaries.', sort_order: 50 },
  { slug: 'mask-fit-testing', title: 'Mask Fit Testing', summary: 'Qualitative respirator fit testing for workplaces, healthcare-adjacent settings, industrial clients, emergency services, construction, and organizations requiring respiratory protection.', body: 'Mask fit testing appointments, group bookings, workplace sessions, documentation, and annual or periodic testing support.', sort_order: 60 },
  { slug: 'contact-cta', title: 'Contact Soteria Services', summary: 'Request a quote, start a purchase, pay a deposit, or book a discovery call.', body: 'Soteria Services will follow up to confirm details, scheduling, and next steps.', sort_order: 70 }
];

function demoContentEnabled() {
  return process.env.ENABLE_DEMO_CONTENT === 'true' || (process.env.NODE_ENV !== 'production' && process.env.PUBLIC_SITE_MODE === 'demo');
}

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0'
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1000000) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (error) { reject(error); }
    });
    req.on('error', reject);
  });
}

function supabaseUrl() {
  return process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
}

function supabaseAnonKey() {
  return process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
}

function adminClient() {
  const url = supabaseUrl();
  if (!url || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function publicClient() {
  const url = supabaseUrl();
  const anonKey = supabaseAnonKey();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function requesterClient(req) {
  const serviceRoleClient = adminClient();
  if (serviceRoleClient) return serviceRoleClient;
  const url = supabaseUrl();
  const anonKey = supabaseAnonKey();
  const authHeader = req.headers.authorization || '';
  if (!url || !anonKey || !authHeader.startsWith('Bearer ')) return null;
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authHeader } }
  });
}

function publicProduct(product) {
  const view = {
    id: product.id,
    category: product.category,
    name: product.name,
    description: product.description,
    amount: Number(product.amount) || 0,
    currency: product.currency || 'cad',
    tax_behavior: product.tax_behavior || 'confirm_manually',
    inventory_status: product.inventory_status || 'available',
    image: product.image || product.image_url || '',
    mode: product.mode || 'request_quote',
    enabled: product.enabled !== false
  };
  for (const key of ['price_verified', 'brand', 'model', 'part_number', 'public_slug', 'stock_label', 'catalogue', 'family', 'category_id', 'product_type', 'shippable', 'installation_group', 'shipping', 'specs', 'compatible_models', 'exclusive_group', 'checkout_verified', 'fulfillment_verified', 'shipping_verified', 'checkout_before_tax_confirmation', 'language', 'subcategory', 'tag', 'price_note', 'contact_for_pricing', 'training_source', 'training_suppressed', 'image_placeholder', 'image_source', 'image_alt', 'audience', 'online_group', 'online_group_label']) {
    if (product[key] !== undefined) view[key] = product[key];
  }
  delete view.cost_cents;
  delete view.cost;
  delete view.cost_basis;
  delete view.tp;
  delete view.tp_cents;
  return view;
}

async function requesterProfile(req, supabase) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) return { error: 'Missing access token' };
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return { error: 'Invalid access token' };
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id,email,full_name,role')
    .eq('id', userData.user.id)
    .single();
  if (profileError || !profile) return { error: 'Admin profile not found' };
  return { user: userData.user, profile };
}

function canEdit(profile) {
  return profile && ['administrator', 'editor'].includes(profile.role);
}

function canAdmin(profile) {
  return profile && profile.role === 'administrator';
}

async function getSettings(supabase) {
  if (!supabase) {
    console.warn('[settings:load] Supabase client unavailable; returning runtime defaults.');
    return DEFAULT_SETTINGS;
  }
  const { data, error } = await supabase.from('site_settings').select('key,value');
  if (error || !Array.isArray(data)) {
    console.error('[settings:load] site_settings query failed.', error || new Error('site_settings did not return a list'));
    return demoContentEnabled() ? DEFAULT_SETTINGS : {};
  }
  const settings = demoContentEnabled() ? { ...DEFAULT_SETTINGS } : {};
  for (const row of data) if (row && row.key) settings[row.key] = row.value;
  console.info('[settings:load] Loaded site settings.', {
    rowCount: data.length,
    logo_url: settings.logo_url || '',
    company_logo_url: settings.company_logo_url || ''
  });
  return settings;
}

function overlayRedCross(products) {
  const courses = redCrossCourses().map(publicProduct);
  const ids = new Set(courses.map((course) => course.id));
  return products.filter((product) => !ids.has(product.id)).concat(courses);
}

function pricedCatalogueEnabled() {
  return envFlag('SOS_PRICED_CATALOGUE');
}

const CHECKOUT_FLAG_KEYS = ['price_verified', 'checkout_verified', 'fulfillment_verified', 'shipping_verified'];

function sellableBuyNow(product) {
  if (!product || product.enabled === false || product.currency !== 'cad') return false;
  if (!Number.isInteger(product.amount) || product.amount < 50) return false;
  return !['out_of_stock', 'unavailable', 'sold_out'].includes(String(product.inventory_status || '').toLowerCase());
}

function supplierBrandName(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (!text) return false;
  if (/sostor/i.test(text)) return true;
  if (/emergency response technologies/i.test(text)) return true;
  if (/^sos(?:\s+technologies)?$/i.test(text)) return true;
  return false;
}

function rewriteProtectedProductCopy(value) {
  const original = String(value || '');
  const collapsed = original.replace(/\s+/g, ' ').trim();
  if (/^paramedic scissors$/i.test(collapsed)) return 'Trauma Shears';
  if (/^scissors universal paramedic s\/s$/i.test(collapsed)) return 'Universal Stainless Steel Scissors';
  if (/^paramedic hip holster nylon$/i.test(collapsed)) return 'Nylon Hip Holster';
  if (!/paramedic/i.test(original)) return original;
  return original
    .replace(/scissors,\s*universal paramedic,/gi, 'Scissors, Universal,')
    .replace(/\buniversal paramedic\b/gi, 'Universal')
    .replace(/\bparamedic-led\b/gi, 'certified')
    .replace(/\bparamedics\b/gi, 'emergency responders')
    .replace(/\bparamedic\b/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

function publicDescription(value) {
  const original = String(value || '');
  const rewritten = rewriteProtectedProductCopy(original);
  const cleaned = rewritten
    .replace(/SOS Emergency Response Technologies/gi, '')
    .replace(/\bSOS Technologies\b/gi, '')
    .replace(/https?:\/\/(?:www\.)?sostor\.com\S*/gi, '')
    .replace(/\bsostor\.com\b/gi, '')
    .replace(/\bsostor\b/gi, '')
    .replace(/supplied through/gi, '')
    .replace(/as listed on the supplier part/gi, 'as listed for this part');
  if (cleaned === original) return original;
  return cleaned.replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
}

function pointsAtSupplierSite(value) {
  return /(?:^|\.)sostor\.com(?:$|\/|:)/i.test(String(value || ''));
}

function finishPublicList(products) {
  const normalized = products.map((product) => {
    const next = { ...product };
    if (isAthleticUtilityBox(next.name)) next.category = 'First aid kits';
    next.category = canonicalCategory(next);
    if (sections.isSupplierTrainingCourse(next)) next.tag = 'SOS';
    const shown = applyIncluded(next);
    const name = publicDescription(shown.name) || shown.name;
    const description = publicDescription(shown.description);
    const specs = Array.isArray(shown.specs)
      ? shown.specs.map((item) => publicDescription(item)).map((item) => String(item || '').trim()).filter(Boolean)
      : shown.specs;
    const specsChanged = JSON.stringify(specs || []) !== JSON.stringify(shown.specs || []);
    const dropBrand = supplierBrandName(shown.brand);
    const dropImage = pointsAtSupplierSite(shown.image) || pointsAtSupplierSite(shown.image_url);
    if (name === String(shown.name || '') && description === String(shown.description || '') && !specsChanged && !dropBrand && !dropImage) return shown;
    return {
      ...shown,
      name,
      description,
      specs,
      brand: dropBrand ? '' : shown.brand,
      image: dropImage ? '' : shown.image,
      image_url: dropImage ? '' : shown.image_url
    };
  });
  return applyProductImages(overlayTraining(normalized).map((product) => {
    const mode = resolveCommerceMode(product);
    const next = { ...product, mode };
    if (sections.knownOutOfStock(next)) {
      // The stored amount still displays. Checkout stays closed while the item is known to be out of stock.
      if (next.enabled !== false && next.currency === 'cad' && Number.isInteger(next.amount) && next.amount >= 50 && next.price_verified !== false) {
        next.price_verified = true;
      }
      next.checkout_verified = false;
      next.fulfillment_verified = false;
      next.shipping_verified = false;
    } else if (mode !== 'buy_now') {
      next.checkout_verified = false;
      next.fulfillment_verified = false;
      next.shipping_verified = false;
    } else if (sellableBuyNow(next)) {
      // products has no verification columns. A published, in-stock buy_now
      // price gets the same flags as the priced catalogue. Explicit false stays false.
      for (const key of CHECKOUT_FLAG_KEYS) {
        if (next[key] !== false) next[key] = true;
      }
    }
    return presentStockLabel(next);
  }));
}

function pricedCatalogueList() {
  return finishPublicList(overlayRedCross(mergePreview([]).map(publicProduct)));
}

function heldFromPublicSite(product) {
  const blob = [product && product.id, product && product.category, product && product.name, product && product.description].join(' ');
  return /mask[\s-]*fit|respirator fit|\bfit testing\b/i.test(blob);
}

function presentProducts(products, includeDisabled) {
  const list = Array.isArray(products) ? products : [];
  if (includeDisabled) return list;
  return list.filter((product) => product && product.enabled !== false && !heldFromPublicSite(product));
}

function presentContent(sections, includeDisabled) {
  const list = Array.isArray(sections) ? sections : [];
  if (includeDisabled) return list;
  return list.filter((section) => section && section.slug !== 'mask-fit-testing').map((section) => {
    if (!section || section.slug !== 'home') return section;
    const body = String(section.body || '').replace(/, and mass respirator fit testing for teams/gi, '');
    return body === section.body ? section : { ...section, body };
  });
}

async function getProductList(supabase, includeDisabled = false, options = {}) {
  if (!supabase) {
    if (options.localPreview) return presentProducts(finishPublicList(overlayRedCross(mergePreview([...SOS_QUOTE_CATALOG, ...SOS_FIRST_AID_CATALOG].map(publicProduct)).map(publicProduct))), false);
    if (process.env.NODE_ENV !== 'production' && process.env.SOS_CATALOG_PREVIEW === 'true') return presentProducts([...SOS_QUOTE_CATALOG, ...SOS_FIRST_AID_CATALOG].map(publicProduct), false);
    if (pricedCatalogueEnabled()) return presentProducts(pricedCatalogueList(), false);
    return presentProducts(demoContentEnabled() ? PRODUCTS.map(publicProduct).filter((product) => product.enabled) : [], false);
  }
  const { data, error } = await supabase
    .from('products')
    .select('id,category,name,description,amount,currency,tax_behavior,inventory_status,image_url,mode,enabled')
    .order('updated_at', { ascending: false });
  if (error || !Array.isArray(data)) {
    if (includeDisabled) throw new Error(error ? error.message : 'Products query did not return a list');
    if (pricedCatalogueEnabled()) return pricedCatalogueList();
    return demoContentEnabled() ? PRODUCTS.map(publicProduct).filter((product) => product.enabled) : [];
  }
  let products = data.map(publicProduct);
  if (pricedCatalogueEnabled()) products = overlayRedCross(mergeDatabaseCatalogue(products).map(publicProduct));
  products = finishPublicList(products);
  return presentProducts(products, includeDisabled);
}

function publicContent(section) {
  return {
    slug: section.slug,
    title: section.title || '',
    summary: section.summary || '',
    body: section.body || '',
    enabled: section.enabled !== false,
    sort_order: Number(section.sort_order) || 0
  };
}

async function getContentList(supabase, includeDisabled = false) {
  const defaults = DEFAULT_CONTENT.map(publicContent);
  if (!supabase) return presentContent(defaults, includeDisabled);
  const { data, error } = await supabase
    .from('services')
    .select('slug,title,summary,body,enabled,sort_order')
    .order('sort_order', { ascending: true });
  if (error || !Array.isArray(data)) {
    if (includeDisabled) throw new Error(error ? error.message : 'Content query did not return a list');
    return presentContent(defaults, false);
  }
  const bySlug = new Map(defaults.map((section) => [section.slug, section]));
  for (const row of data.map(publicContent)) {
    if (includeDisabled || row.enabled) bySlug.set(row.slug, row);
  }
  return presentContent(Array.from(bySlug.values()).sort((a, b) => a.sort_order - b.sort_order), includeDisabled);
}

async function getProductById(id) {
  const supabase = adminClient() || publicClient();
  const pricedPreview = !supabase && (process.argv.includes('--local-preview') || process.env.SOS_PRICED_CATALOGUE === 'true');
  const products = await getProductList(supabase, false, pricedPreview ? { localPreview: true } : {});
  return products.find((product) => product.id === id && product.enabled);
}

function applyPublicSiteMode(settings, options = {}) {
  if (options.localPreview) return { ...settings, public_site_mode: 'live' };
  if (process.env.VERCEL_ENV === 'preview' && process.env.PREVIEW_SITE_MODE === 'live') {
    return { ...settings, public_site_mode: 'live' };
  }
  return settings;
}

function publicAddressCompleteKey() {
  return String(process.env.ADDRESSCOMPLETE_API_KEY || '').trim();
}

function publicTurnstileSiteKey() {
  const site = String(process.env.TURNSTILE_SITE_KEY || '').trim();
  const secret = String(process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!site || !secret) return '';
  return site;
}

async function publicSettingsHandler(req, res, options = {}) {
  const settings = applyPublicSiteMode(await getSettings(adminClient() || publicClient()), options);
  return json(res, 200, { settings, addressCompleteKey: publicAddressCompleteKey(), turnstileSiteKey: publicTurnstileSiteKey() });
}

async function productsHandler(req, res, options = {}) {
  const products = await getProductList(adminClient() || publicClient(), false, options);
  const gate = checkoutGate();
  const body = { products, publishableKeyConfigured: Boolean(stripePublishable()) };
  if (!checkoutEnabled()) {
    body.checkoutReason = gate.code;
    body.checkoutDetail = gate.detail || '';
    body.vercelEnv = gate.vercelEnv;
    body.liveSwitch = gate.liveSwitch;
  }
  return json(res, 200, body);
}

async function contentHandler(req, res) {
  const content = await getContentList(adminClient() || publicClient());
  return json(res, 200, { content });
}

function productPayload(input) {
  const name = String(input.name || '').trim();
  const id = String(input.id || input.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')).trim();
  return {
    id,
    category: String(input.category || 'First Aid Training').trim(),
    name,
    description: String(input.description || '').trim(),
    amount: Number(input.amount) || 0,
    currency: 'cad',
    tax_behavior: ['taxable', 'non_taxable', 'confirm_manually'].includes(input.tax_behavior) ? input.tax_behavior : 'confirm_manually',
    inventory_status: String(input.inventory_status || 'available').trim(),
    image_url: String(input.image || input.image_url || '').trim(),
    mode: ['buy_now', 'request_quote', 'deposit_only', 'inquiry_only'].includes(input.mode) ? input.mode : 'request_quote',
    enabled: input.enabled === true || input.enabled === 'true'
  };
}

async function upsertProductHandler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  const supabase = requesterClient(req);
  if (!supabase) return json(res, 503, { error: 'Supabase content storage is not configured. Set SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or VITE_SUPABASE_ANON_KEY.' });
  const auth = await requesterProfile(req, supabase);
  if (auth.error) return json(res, 401, { error: auth.error });
  if (!canEdit(auth.profile)) return json(res, 403, { error: 'Not authorized' });
  if (req.method === 'GET') return json(res, 200, { products: await getProductList(supabase, true) });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const product = productPayload(body);
  if (!product.id || !product.name) return json(res, 400, { error: 'Product name is required' });
  const { data, error } = await supabase.from('products').upsert(product, { onConflict: 'id' }).select().single();
  if (error) return json(res, 400, { error: error.message });
  return json(res, 200, { product: publicProduct(data) });
}

async function archiveProductHandler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const supabase = requesterClient(req);
  if (!supabase) return json(res, 503, { error: 'Supabase content storage is not configured. Set SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or VITE_SUPABASE_ANON_KEY.' });
  const auth = await requesterProfile(req, supabase);
  if (auth.error) return json(res, 401, { error: auth.error });
  if (!canEdit(auth.profile)) return json(res, 403, { error: 'Not authorized' });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const { error } = await supabase.from('products').update({ enabled: false }).eq('id', String(body.id || ''));
  if (error) return json(res, 400, { error: error.message });
  return json(res, 200, { ok: true });
}

async function adminOrdersHandler(req, res) {
  const supabase = requesterClient(req);
  if (!supabase) return json(res, 503, { error: 'Supabase content storage is not configured. Set SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or VITE_SUPABASE_ANON_KEY.' });
  const auth = await requesterProfile(req, supabase);
  if (auth.error) return json(res, 401, { error: auth.error });
  if (!canEdit(auth.profile)) return json(res, 403, { error: 'Not authorized' });
  const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100);
  const { data: quotes } = await supabase.from('quote_requests').select('*').order('created_at', { ascending: false }).limit(100);
  return json(res, 200, { orders: orders || [], quoteRequests: quotes || [] });
}

function contentPayload(input, index) {
  const slug = String(input.slug || '').trim();
  return {
    id: slug,
    slug,
    title: String(input.title || '').trim(),
    summary: String(input.summary || '').trim(),
    body: String(input.body || '').trim(),
    image_url: String(input.image_url || '').trim(),
    enabled: input.enabled === false || input.enabled === 'false' ? false : true,
    sort_order: Number(input.sort_order) || (index + 1) * 10
  };
}

async function adminContentHandler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  const supabase = requesterClient(req);
  if (!supabase) return json(res, 503, { error: 'Supabase content storage is not configured. Set SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or VITE_SUPABASE_ANON_KEY.' });
  const auth = await requesterProfile(req, supabase);
  if (auth.error) return json(res, 401, { error: auth.error });
  if (!canEdit(auth.profile)) return json(res, 403, { error: 'Not authorized' });
  if (req.method === 'GET') return json(res, 200, { content: await getContentList(supabase, true) });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const submitted = Array.isArray(body.content) ? body.content : [];
  const rows = submitted.map(contentPayload).filter((section) => section.slug && section.title);
  if (!rows.length) return json(res, 400, { error: 'No content sections were submitted' });
  const { error } = await supabase.from('services').upsert(rows, { onConflict: 'id' });
  if (error) return json(res, 400, { error: error.message });
  return json(res, 200, { content: await getContentList(supabase, true) });
}

async function updateSettingsHandler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const supabase = requesterClient(req);
  if (!supabase) return json(res, 503, { error: 'Supabase content storage is not configured. Set SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, or VITE_SUPABASE_ANON_KEY.' });
  const auth = await requesterProfile(req, supabase);
  if (auth.error) return json(res, 401, { error: auth.error });
  if (!canEdit(auth.profile)) return json(res, 403, { error: 'Not authorized' });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const allowed = auth.profile.role === 'administrator'
    ? ['public_site_mode', 'company_name', 'company_email', 'company_phone', 'company_logo_url', 'logo_url', 'primary_cta_text', 'primary_cta_url']
    : ['company_name', 'company_email', 'company_phone', 'company_logo_url', 'logo_url', 'primary_cta_text', 'primary_cta_url'];
  const rows = allowed
    .filter((key) => Object.prototype.hasOwnProperty.call(body, key))
    .map((key) => ({ key, value: String(body[key] ?? '') }));
  if (!rows.length) return json(res, 400, { error: 'No settings were submitted' });
  console.info('[settings:save] Saving site settings.', {
    keys: rows.map((row) => row.key),
    logo_url: body.logo_url || '',
    company_logo_url: body.company_logo_url || ''
  });
  const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
  if (error) {
    console.error('[settings:save] site_settings upsert failed.', error);
    return json(res, 400, { error: error.message });
  }
  return json(res, 200, { settings: await getSettings(supabase) });
}

async function saveQuoteRequest(normalized, requestId) {
  const supabase = adminClient();
  if (!supabase) throw new Error('Quote storage is unavailable');
  const record = {
    customer_name: normalized.customer,
    organization: normalized.organization,
    email: normalized.email,
    phone: normalized.phone,
    service_interest: normalized.product,
    message: normalized.notes,
    preferred_contact_method: normalized.preferred_contact_method || '',
    preferred_timeline: normalized.preferred_timeline || '',
    source: normalized.source,
    status: 'New Lead'
  };
  if (requestId) record.client_request_id = requestId;
  const { error } = await supabase.from('quote_requests').insert(record);
  if (error && requestId && error.code === '23505' && String(error.message || '').includes('quote_requests_client_request_id')) return { duplicate: true };
  if (error) throw error;
  return { duplicate: false };
}

const ORDER_IDEMPOTENCY_CONSTRAINTS = [
  'orders_paid_checkout_session_id_unique',
  'orders_stripe_event_id_unique'
];

const WEBHOOK_ORDER_STATUSES = new Set([
  'checkout.session.completed',
  'payment_intent.succeeded',
  'payment_intent.payment_failed',
  'charge.refunded'
]);

function orderIdempotencyConflict(error) {
  if (!error || error.code !== '23505') return false;
  const message = [error.message, error.details].filter(Boolean).join(' ');
  return ORDER_IDEMPOTENCY_CONSTRAINTS.some((name) => message.includes(name));
}

function orderRow(normalized) {
  return {
    customer_name: normalized.customer,
    organization: normalized.organization,
    email: normalized.email,
    phone: normalized.phone,
    product: normalized.product,
    category: normalized.category,
    amount: normalized.amount,
    payment_status: normalized.status,
    stripe_checkout_session_id: normalized.stripe_checkout_session_id || '',
    stripe_payment_intent_id: normalized.stripe_payment_intent_id || '',
    notes: normalized.notes || '',
    fulfillment_status: 'New'
  };
}

async function saveOrderRecord(normalized) {
  const supabase = adminClient();
  if (!supabase) return { inserted: false, duplicate: false, skipped: true, reason: 'unconfigured' };
  const row = orderRow(normalized);
  const sessionId = String(normalized.stripe_checkout_session_id || '').trim();
  const eventId = String(normalized.stripe_event_id || '').trim();
  let conflict = '';
  if (row.payment_status === 'checkout.session.completed' && sessionId) {
    row.paid_checkout_session_id = sessionId;
    if (eventId) row.stripe_event_id = eventId;
    conflict = 'paid_checkout_session_id';
  } else if (eventId) {
    row.stripe_event_id = eventId;
    conflict = 'stripe_event_id';
  }
  if (!conflict) {
    if (WEBHOOK_ORDER_STATUSES.has(row.payment_status)) {
      return { inserted: false, duplicate: false, error: { code: 'missing_idempotency_key', message: 'Stripe order has no Checkout Session id or event id' } };
    }
    const { error } = await supabase.from('orders').insert(row);
    if (error) return { inserted: false, duplicate: false, error };
    return { inserted: true, duplicate: false };
  }
  const { data, error } = await supabase
    .from('orders')
    .upsert(row, { onConflict: conflict, ignoreDuplicates: true })
    .select('id');
  if (orderIdempotencyConflict(error)) return { inserted: false, duplicate: true };
  if (error) return { inserted: false, duplicate: false, error };
  const insertedRows = Array.isArray(data) ? data : (data && data.id ? [data] : []);
  const inserted = insertedRows.some((item) => item && item.id);
  return { inserted, duplicate: !inserted };
}

async function handleContentApi(req, res, pathname) {
  if (pathname === '/api/site-settings') return publicSettingsHandler(req, res);
  if (pathname === '/api/content') return contentHandler(req, res);
  if (pathname === '/api/admin/products') return upsertProductHandler(req, res);
  if (pathname === '/api/admin/products/archive') return archiveProductHandler(req, res);
  if (pathname === '/api/admin/orders') return adminOrdersHandler(req, res);
  if (pathname === '/api/admin/site-settings') return updateSettingsHandler(req, res);
  if (pathname === '/api/admin/content') return adminContentHandler(req, res);
  return false;
}

module.exports = {
  requesterClient,
  requesterProfile,
  canEdit,
  canAdmin,
  handleContentApi,
  publicSettingsHandler,
  publicTurnstileSiteKey,
  applyPublicSiteMode,
  updateSettingsHandler,
  adminContentHandler,
  contentHandler,
  upsertProductHandler,
  archiveProductHandler,
  adminOrdersHandler,
  productsHandler,
  getProductById,
  getProductList,
  saveQuoteRequest,
  saveOrderRecord,
  getSettings,
  getContentList,
  heldFromPublicSite,
  DEFAULT_CONTENT,
  DEFAULT_SETTINGS,
  publicDescription
};
