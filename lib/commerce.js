const { productsHandler, getProductById, saveQuoteRequest, saveOrderRecord } = require('./content');
const { normalizeLeadOrder, syncToPulse } = require('./pulse');
const AedCatalog = require('../aed-catalog');
const { quoteInstallation, resolveFulfilment, installationEligible, publicInstallationConfig, stripeShippingPostal, checkoutReview } = require('./installation');
const { notifyPaidOrder } = require('./order-notification');
const { notifyCustomerOrder } = require('./customer-confirmation');
const { notifyOrderChat } = require('./order-chat');
const { checkoutGate, stripeSecret, stripeWebhookSecret } = require('./env-flag');
const { isRedCrossCourse, officialPrice, readStudents, studentMetadata } = require('./red-cross-online-courses');
const { rateShipment, shippingCharge } = require('./canada-post');
const { summarizeCheckout } = require('../checkout-totals');
const { notifyQuoteInquiry } = require('./quote-notification');
const { notifyQuoteConfirmation } = require('./quote-confirmation');
const { honeypotFilled, logQuoteBlock, noteQuoteAttempt, screenQuoteSubmission } = require('./quote-guard');
const { summarizeSession } = require('./checkout-summary');
const { presentStockLabel } = require('./priced-catalogue');
const { knownOutOfStock } = require('../catalogue-sections');
const { resolveOrderReady, checkoutLineWithReady } = require('./soteria-ready-order');

let stripeClient;
let stripeClientKey = '';
function getStripe() {
  const key = stripeSecret();
  if (!key) return null;
  if (!stripeClient || stripeClientKey !== key) {
    const Stripe = require('stripe');
    stripeClient = new Stripe(key);
    stripeClientKey = key;
  }
  return stripeClient;
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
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

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function siteUrl(req) {
  return process.env.SITE_URL || `http://${req.headers.host || 'localhost:3000'}`;
}

function checkoutLineDescription(product) {
  const presented = presentStockLabel(product) || {};
  const detail = presented.stock_label || (product && product.description) || '';
  const part = product && product.part_number ? `Part ${product.part_number}` : '';
  return [part, detail].filter(Boolean).join('. ').slice(0, 500);
}

function validateAedCompatibility(items) {
  const products = items.map(item => item.product);
  const aeds = products.filter(product => AedCatalog.build([product]).aeds.length);
  const accessories = products.filter(product => AedCatalog.build([product]).accessories.length);
  if (aeds.length && accessories.some(part => !aeds.some(aed => AedCatalog.compatible(aed, part)))) throw new Error('An AED accessory is not verified as compatible with any selected AED. Remove it or request it separately.');
  const groups = new Set();
  for (const part of accessories) {
    const group = AedCatalog.exclusiveGroup(part);
    if (!group) continue;
    if (groups.has(group)) throw new Error('Only one ' + group + ' selection is allowed. Remove one or choose Not sure? Request a quote.');
    groups.add(group);
  }
}

async function resolveCheckoutItems(items, lookup = getProductById) {
  if (!Array.isArray(items) || !items.length || items.length > 30) throw new Error('Choose between 1 and 30 products.');
  const seen = new Set();
  const resolved = [];
  for (const item of items) {
    if (!item || typeof item.productId !== 'string' || !item.productId || seen.has(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Invalid cart item or quantity.');
    seen.add(item.productId);
    const product = await lookup(item.productId);
    if (!product) throw new Error('A cart item is no longer available for checkout.');
    if (knownOutOfStock(product)) throw new Error('This item is out of stock. Please request a quote.');
    if (!['buy_now', 'deposit_only'].includes(product.mode)) throw new Error('A cart item is no longer available for checkout.');
    if (product.checkout_verified !== true || product.price_verified !== true || product.fulfillment_verified !== true || product.shipping_verified !== true) throw new Error('Product price, tax, shipping and fulfillment must be verified before checkout. Please request a quote.');
    if (!Number.isInteger(product.amount) || product.amount < 50 || product.currency !== 'cad') throw new Error('A cart item has invalid pricing.');
    for (const key of ['price', 'amount', 'unit_amount']) {
      if (item[key] == null || item[key] === '') continue;
      if (Number(item[key]) !== product.amount) throw new Error('The checkout price does not match the catalogue.');
    }
    let participants;
    if (isRedCrossCourse(product)) {
      const official = officialPrice(product.id);
      if (official == null || product.amount !== official) throw new Error('The checkout price does not match the catalogue.');
      participants = readStudents(item);
    }
    resolved.push({ product, quantity: item.quantity, participants });
  }
  validateAedCompatibility(resolved);
  return resolved;
}

async function createCheckoutSession(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const gate = checkoutGate();
  if (!gate.ok) {
    const failure = { checkoutReason: gate.code, checkoutDetail: gate.detail || '', vercelEnv: gate.vercelEnv, liveSwitch: gate.liveSwitch };
    if (gate.reason === 'webhook') return json(res, 503, Object.assign({ error: 'Webhook verification is not configured' }, failure));
    return json(res, 503, Object.assign({ error: 'Online checkout is not available yet. Please request a quote.' }, failure));
  }
  const stripe = getStripe();
  if (!stripe) return json(res, 503, { error: 'Stripe is not configured. Add STRIPE_SECRET_KEY before accepting payments.' });

  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }

  let items;
  try {
    items = await resolveCheckoutItems(body.items || [{ productId: body.productId, quantity: 1 }]);
  } catch (error) {
    return json(res, 400, { error: error.message });
  }
  const product = items[0].product;
  const goods = items.map(({ product, quantity }) => ({ ...product, quantity }));
  const address = body.shippingAddress || {};
  const country = String(address.country || 'CA').trim().toUpperCase();
  if (country !== 'CA') return json(res, 400, { error: 'Orders ship within Canada only.' });
  const fulfilment = resolveFulfilment(goods, { postal: address.postal || address.postalCode, fulfilment: body.fulfilment, installationRequested: body.installationRequested });
  if (fulfilment.rejected) return json(res, 400, { error: fulfilment.error });
  const rated = await shippingCharge(fulfilment.choice, goods, address.postal || address.postalCode, { serviceCode: body.shippingService });
  if (rated.quoteRequired) return json(res, 409, { error: rated.message || 'This order needs a shipping quote before checkout.' });
  const shipCents = rated.amountCents;
  const installCents = fulfilment.installationCents;
  const summary = summarizeCheckout(goods, { fulfilment: fulfilment.choice, shippingCents: shipCents, shippingLabel: rated.serviceName || fulfilment.label || '', shippingSource: rated.source === 'flat' ? 'flat' : 'selected', installationCents: installCents });
  const total = summary.total;

  const customer = body.customer || {};
  const seatEntries = [];
  for (const item of items) {
    for (const person of item.participants || []) seatEntries.push({ courseId: item.product.id, firstName: person.firstName, lastName: person.lastName, email: person.email });
  }
  const seats = studentMetadata(seatEntries);
  const ready = resolveOrderReady(body, items);
  const metadata = {
    product_id: product.id,
    product_category: product.category,
    product_mode: product.mode,
    organization: String(customer.organization || '').slice(0, 500),
    phone: String(customer.phone || '').slice(0, 100),
    notes: String(customer.notes || '').slice(0, 500),
    soteria_ready: ready ? ready.label.slice(0, 500) : '',
    soteria_ready_upgrade: ready && ready.upgrade ? ready.upgrade : (ready ? 'none' : ''),
    installation_requested: fulfilment.choice === 'install' ? 'yes' : 'no',
    fulfilment: fulfilment.choice,
    shipping_placeholder: rated.placeholder ? 'true' : 'false',
    shipping_source: String(rated.source || '').slice(0, 40),
    shipping_service_code: String(rated.serviceCode || '').slice(0, 40),
    shipping_service_name: String(rated.serviceName || '').slice(0, 80),
    shipping_rate_cents: String(shipCents),
    shipping_line1: String(address.line1 || '').slice(0, 200),
    shipping_city: String(address.city || '').slice(0, 100),
    shipping_province: String(address.province || '').slice(0, 40),
    shipping_postal: String(address.postal || address.postalCode || '').slice(0, 20),
    availability_note: items.some(({ product }) => String(product.inventory_status || '').toLowerCase() === 'availability_unknown') ? 'yes' : 'no',
    ...seats.metadata
  };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${siteUrl(req)}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl(req)}/checkout/cancel?product=${encodeURIComponent(product.id)}`,
      customer_email: customer.email || undefined,
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      client_reference_id: product.id,
      metadata,
      line_items: items.map(({ product, quantity }) => ({
        quantity,
        price_data: {
          currency: product.currency,
          unit_amount: product.amount,
          product_data: {
            name: product.mode === 'deposit_only' ? `${product.name} - Deposit` : product.name,
            description: checkoutLineWithReady(checkoutLineDescription(product), ready, product),
            images: product.image && product.image.startsWith('http') ? [product.image] : undefined,
            metadata: { product_id: String(product.id).slice(0, 500), part_number: String(product.part_number || '').slice(0, 500), aed_device: (product.category_id === 'aed-devices' || product.category === 'AED Devices' || product.category === 'AEDs') ? 'true' : 'false', online_course: isRedCrossCourse(product) ? 'true' : 'false' }
          }
        }
      })).concat(summary.taxCents > 0 ? [{
        quantity: 1,
        price_data: {
          currency: 'cad',
          unit_amount: summary.taxCents,
          product_data: {
            name: 'HST (13%)',
            description: 'Ontario HST at 13% on taxable items' + (summary.shippingTax ? ' and shipping' : '') + '.',
            metadata: { product_id: 'hst-13', part_number: '', aed_device: 'false' }
          }
        }
      }] : []),
      ...(fulfilment.choice === 'install' || shipCents > 0 ? { shipping_address_collection: { allowed_countries: ['CA'] }, shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', fixed_amount: { amount: shipCents, currency: 'cad' }, display_name: String(rated.serviceName || fulfilment.label || 'Shipping').slice(0, 100), metadata: { fulfilment: fulfilment.choice, service_code: String(rated.serviceCode || '').slice(0, 40), placeholder: rated.placeholder ? 'true' : 'false' } } }] } : {})
    });

    const normalized = normalizeLeadOrder({
      type: 'purchase',
      customer: customer.name,
      organization: customer.organization,
      email: customer.email,
      phone: customer.phone,
      product: items.map(({ product, quantity }) => `${product.name} x ${quantity}`).join(', '),
      category: items.length === 1 ? product.category : 'Multiple products',
      amount: total,
      status: 'checkout_started',
      notes: [customer.notes, ready ? ready.label : '', seats.full ? 'Students:\n' + seats.full : ''].filter(Boolean).join('\n'),
      stripe_checkout_session_id: session.id
    });
    await saveOrderRecord(normalized);
    await syncToPulse(normalized);

    return json(res, 200, { id: session.id, url: session.url, order: normalized });
  } catch (error) {
    return json(res, 500, { error: error.message || 'Unable to create checkout session' });
  }
}

async function resolveAedPackage(input, lookup = getProductById) {
  if (!input || !input.aed || !Array.isArray(input.accessories) || input.accessories.length > 30 || !Array.isArray(input.services)) throw new Error('Invalid AED package.');
  const allowedServices = ['Installation inquiry', 'Training inquiry'];
  if (input.services.length > allowedServices.length || new Set(input.services).size !== input.services.length || input.services.some(service => !allowedServices.includes(service))) throw new Error('Invalid AED service selection.');
  const seen = new Set();
  async function resolve(item, expectedType) {
    if (!item || typeof item.productId !== 'string' || seen.has(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Invalid AED package item or quantity.');
    seen.add(item.productId);
    const product = await lookup(item.productId);
    if (!product || product.enabled === false) throw new Error('An AED package item is no longer available.');
    const catalog = AedCatalog.build([product]);
    const result = (expectedType === 'aed' ? catalog.aeds : catalog.accessories)[0];
    if (!result) throw new Error('Invalid AED package item.');
    return { ...result, quantity: item.quantity };
  }
  const aed = await resolve(input.aed, 'aed');
  const accessories = [];
  for (const item of input.accessories) {
    const accessory = await resolve(item, 'accessory');
    if (!AedCatalog.compatible(aed, accessory)) throw new Error('An accessory is not verified as compatible with the selected AED.');
    accessories.push(accessory);
  }
  const groups = new Set();
  for (const accessory of accessories) {
    const group = accessory.exclusive_group || AedCatalog.exclusiveGroup(accessory);
    if (!group) continue;
    if (groups.has(group)) throw new Error('Only one ' + group + ' selection is allowed. Remove one or choose Not sure? Request a quote.');
    groups.add(group);
  }
  return { aed, accessories, services: input.services };
}

async function resolveQuoteCart(input, lookup = getProductById) {
  if (!input || !Array.isArray(input.items) || input.items.length < 1 || input.items.length > 30 || !Array.isArray(input.services)) throw new Error('Choose between 1 and 30 quote items.');
  const allowedServices = ['Installation inquiry', 'Training inquiry'];
  if (input.services.length > allowedServices.length || new Set(input.services).size !== input.services.length || input.services.some(service => !allowedServices.includes(service))) throw new Error('Invalid service selection.');
  const seen = new Set(), items = [];
  for (const item of input.items) {
    if (!item || typeof item.productId !== 'string' || !item.productId || item.productId.length > 150 || seen.has(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Invalid quote item or quantity.');
    seen.add(item.productId);
    const product = await lookup(item.productId);
    if (!product || product.enabled === false) throw new Error('A quote item is no longer available.');
    if (isRedCrossCourse(product)) {
      items.push({ product, quantity: item.quantity, participants: readStudents(item) });
    } else items.push({ product, quantity: item.quantity });
  }
  validateAedCompatibility(items);
  return { items, services:input.services };
}

function describeQuoteCart(quote) {
  const details = quote.items.map(({ product, quantity, participants }) => {
    const people = Array.isArray(participants) && participants.length ? ' (' + participants.map((person) => (person.firstName ? person.firstName + ' ' + person.lastName : person.name) + ' <' + person.email + '>').join('; ') + ')' : '';
    return `${product.name} [${product.id}]${AedCatalog.partNumber(product) ? `, manufacturer part ${AedCatalog.partNumber(product)}` : ''} x ${quantity}${people}`;
  });
  const lines = ['Equipment quote', ...details, ...quote.services];
  if (quote.items.some((item) => isRedCrossCourse(item.product))) lines.push('Online courses are non-refundable.');
  return lines.join(' | ');
}

async function quoteRequest(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  if (honeypotFilled(body)) {
    noteQuoteAttempt(req);
    logQuoteBlock('honeypot');
    return json(res, 200, { ok: true });
  }
  if (!String(body.name || '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email || '').trim())) {
    return json(res, 400, { error: 'Please provide your name and a valid email address.' });
  }
  let packageDetails = '';
  let requestId;
  if (body.quoteCart !== undefined) {
    for (const [field, limit] of Object.entries({ name:150, organization:150, email:254, phone:50, deliveryLocation:200, message:2000 })) {
      if (body[field] !== undefined && (typeof body[field] !== 'string' || body[field].length > limit)) return json(res, 400, { error: `Invalid ${field}.` });
    }
    if (body.aedPackage !== undefined || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(body.requestId || ''))) return json(res, 400, { error: 'Invalid quote request ID.' });
    requestId = body.requestId;
    try {
      const quote = await resolveQuoteCart(body.quoteCart);
      packageDetails = describeQuoteCart(quote);
    } catch (error) { return json(res, 400, { error: error.message }); }
  }
  if (body.aedPackage !== undefined) {
    try {
      const pack = await resolveAedPackage(body.aedPackage);
      const format = item => `${item.name} [${item.id}] x ${item.quantity} - ${item.price == null ? 'Price on request' : `CAD ${(item.price * item.quantity / 100).toFixed(2)}`}`;
      packageDetails = ['AED Configurator Quote', ...[pack.aed, ...pack.accessories].map(format), ...pack.services, 'Final total subject to quotation'].join(' | ');
    } catch (error) { return json(res, 400, { error: error.message }); }
  }
  const blocked = await screenQuoteSubmission(body, req);
  if (blocked) {
    if (blocked.silent) return json(res, 200, { ok: true });
    return json(res, blocked.status, { error: blocked.error });
  }
  const normalized = normalizeLeadOrder({
    type: 'quote_request',
    customer: body.name,
    organization: body.organization,
    email: body.email,
    phone: body.phone,
    product: body.serviceInterest,
    category: body.serviceInterest,
    amount: 0,
    status: 'New Lead',
    notes: [packageDetails, body.message, body.deliveryPreference ? `Delivery preference: ${String(body.deliveryPreference).slice(0, 100)}` : '', body.deliveryLocation ? `Delivery location: ${String(body.deliveryLocation).slice(0, 200)}` : '', body.preferredContactMethod, body.preferredTimeline].filter(Boolean).join(' | '),
    preferred_contact_method: body.preferredContactMethod,
    preferred_timeline: body.preferredTimeline
  });
  let saved;
  try {
    saved = await saveQuoteRequest(normalized, requestId);
  } catch (error) {
    console.error('[quote] Could not save request:', error.message);
    return json(res, 503, { error: 'Your request could not be saved. Please contact Soteria directly.' });
  }
  if (!saved?.duplicate) await syncToPulse(normalized);
  const notice = await notifyQuoteInquiry({
    duplicate: !!saved?.duplicate,
    name: body.name,
    organization: body.organization,
    email: body.email,
    phone: body.phone,
    deliveryLocation: body.deliveryLocation,
    message: body.message,
    serviceInterest: body.serviceInterest,
    tier: body.tier,
    aedModel: body.aedModel,
    orderReference: body.orderReference
  });
  if (saved && !saved.duplicate) {
    try {
      await notifyQuoteConfirmation(body);
    } catch (error) {
      console.error('[quote-confirmation] Customer confirmation failed. The quote was still saved.');
    }
  }
  return json(res, 200, { ok: true, duplicate: !!saved?.duplicate, quote: saved?.duplicate ? undefined : normalized, emailNotification: notice.emailNotification, emailReason: notice.reason || '', ...(notice.emailDiag ? { emailDiag: notice.emailDiag } : {}) });
}

async function stripeWebhook(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const stripe = getStripe();
  if (!stripe) return json(res, 503, { error: 'Stripe is not configured' });
  const webhookSecret = stripeWebhookSecret();
  if (!webhookSecret) {
    const gate = checkoutGate();
    return json(res, 503, { error: 'Webhook verification is not configured', checkoutReason: gate.code, checkoutDetail: gate.detail || '', vercelEnv: gate.vercelEnv, liveSwitch: gate.liveSwitch });
  }
  const rawBody = await readRaw(req);
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, req.headers['stripe-signature'], webhookSecret);
  } catch (error) {
    return json(res, 400, { error: `Webhook signature verification failed: ${error.message}` });
  }

  const object = event.data && event.data.object ? event.data.object : {};
  let reviewSource = object;
  if (event.type === 'checkout.session.completed' && !stripeShippingPostal(object) && object.id) {
    try { reviewSource = await stripe.checkout.sessions.retrieve(object.id); } catch (error) { reviewSource = object; }
  }
  const review = event.type === 'checkout.session.completed' ? checkoutReview(reviewSource) : { line: '', flag: '', markedYes: false };
  const normalized = normalizeLeadOrder({
    type: 'purchase',
    customer: object.customer_details && object.customer_details.name,
    organization: object.metadata && object.metadata.organization,
    email: object.customer_details && object.customer_details.email,
    phone: (object.customer_details && object.customer_details.phone) || (object.metadata && object.metadata.phone),
    product: object.metadata && object.metadata.product_id,
    category: object.metadata && object.metadata.product_category,
    amount: object.amount_total || object.amount_received || object.amount || 0,
    status: event.type,
    notes: [object.metadata && object.metadata.notes, review.line, review.flag].filter(Boolean).join(' | '),
    stripe_checkout_session_id: object.id && String(object.object) === 'checkout.session' ? object.id : '',
    stripe_payment_intent_id: object.payment_intent || object.id || '',
    stripe_event_id: event.id || ''
  });

  let saved = null;
  switch (event.type) {
    case 'checkout.session.completed':
    case 'payment_intent.succeeded':
    case 'payment_intent.payment_failed':
    case 'charge.refunded':
      saved = await saveOrderRecord(normalized);
      if (!saved || saved.skipped || saved.error) {
        const reason = saved && saved.error && (saved.error.code || saved.error.message) || (saved && saved.reason) || 'unconfigured';
        console.error('[order] Could not save order. Stripe will retry.', String(reason).replace(/[\r\n]+/g, ' ').slice(0, 180));
        return json(res, 500, { error: 'Order could not be saved' });
      }
      if (saved.inserted) await syncToPulse(normalized);
      else console.info('[order] Duplicate Stripe order ignored.', normalized.stripe_checkout_session_id || normalized.stripe_event_id || '');
      break;
    default:
      break;
  }

  if (event.type === 'checkout.session.completed' && saved && saved.inserted) {
    try { await notifyPaidOrder(stripe, event); } catch (error) { console.error('[order-email] Notification failed. The webhook was still accepted.', error); }
    try { await notifyCustomerOrder(stripe, event); } catch (error) { console.error('[order-email] Customer confirmation failed. The webhook was still accepted.', error); }
    try { await notifyOrderChat(stripe, event); } catch (error) { console.error('[order-chat] Notification failed. The webhook was still accepted.'); }
  }

  return json(res, 200, { received: true, duplicate: !!(saved && saved.duplicate), type: event.type, order: normalized });
}

async function checkoutSessionSummary(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const url = new URL(req.url || '/', 'http://localhost');
  const id = String(url.searchParams.get('session_id') || '');
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return json(res, 400, { error: 'A checkout session id is required.' });
  const stripe = getStripe();
  if (!stripe) return json(res, 503, { error: 'Stripe is not configured' });
  try {
    const session = await stripe.checkout.sessions.retrieve(id, { expand: ['line_items.data.price.product'] });
    return json(res, 200, summarizeSession(session));
  } catch (error) {
    console.error('[checkout-session] Lookup failed.', String(error && error.message || 'lookup failed').replace(/[\r\n]+/g, ' ').slice(0, 180));
    return json(res, 404, { error: 'That checkout session could not be found.' });
  }
}

async function shippingRates(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const requested = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
  const goods = [];
  for (const item of requested) {
    const product = item && item.productId ? await getProductById(item.productId) : null;
    if (product) goods.push({ ...product, quantity: Number(item.quantity) || 1 });
  }
  const postal = body.postal || body.postalCode || '';
  if (body.fulfilment === 'install') {
    if (!installationEligible(postal)) return json(res, 400, { error: 'Installation is not available for this postal code.' });
    return json(res, 200, { source: 'install', amountCents: 0, services: [], fallbackReason: '', placeholder: false, serviceCode: 'install', serviceName: 'Free in-person installation by Soteria (we deliver and install)' });
  }
  return json(res, 200, await rateShipment(goods, postal, { serviceCode: body.shippingService }));
}

async function installationPreview(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  let body;
  try { body = await readJson(req); } catch { return json(res, 400, { error: 'Invalid JSON body' }); }
  const ids = Array.isArray(body.productIds) ? body.productIds.slice(0, 30) : [];
  const products = [];
  for (const id of ids) {
    const product = await getProductById(id);
    if (product) products.push(product);
  }
  const postal = body.postal || body.postalCode || '';
  const config = publicInstallationConfig();
  return json(res, 200, {
    eligible: installationEligible(postal),
    installation: quoteInstallation(products, { postal }),
    fulfilment: config.fulfilment,
    eligibleCopy: config.eligibleCopy,
    ineligibleCopy: config.ineligibleCopy
  });
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/products') return productsHandler(req, res);
  if (pathname === '/api/installation-preview') return installationPreview(req, res);
  if (pathname === '/api/shipping-rates') return shippingRates(req, res);
  if (pathname === '/api/create-checkout-session') return createCheckoutSession(req, res);
  if (pathname === '/api/quote-request') return quoteRequest(req, res);
  if (pathname === '/api/stripe-webhook') return stripeWebhook(req, res);
  if (pathname === '/api/checkout-session') return checkoutSessionSummary(req, res);
  return false;
}

module.exports = { handleApi, createCheckoutSession, checkoutGate, checkoutSessionSummary, resolveCheckoutItems, resolveAedPackage, resolveQuoteCart, describeQuoteCart, quoteRequest, stripeWebhook, productsHandler, installationPreview, shippingRates, checkoutLineDescription };
