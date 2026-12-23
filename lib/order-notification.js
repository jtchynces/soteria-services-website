const { sendMail, notificationRecipient } = require('./mail');
const { reviewFulfilment, stripeShippingPostal } = require('./installation');
const { formatToronto } = require('./order-chat');
const { checkoutGate } = require('./env-flag');

const notifiedSessions = new Set();

function money(cents) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format((Number(cents) || 0) / 100);
}

function addressLines(address, name) {
  if (!address) return [];
  return [
    name || address.name || '',
    address.line1 || '',
    address.line2 || '',
    [address.city, address.state || address.province, address.postal_code || address.postalCode].filter(Boolean).join(', '),
    address.country || ''
  ].filter(Boolean);
}

function lineFromStripe(line) {
  const product = line.price && line.price.product && typeof line.price.product === 'object' ? line.price.product : {};
  const meta = product.metadata || {};
  const quantity = Number(line.quantity) || 0;
  const unit = Number(line.price && line.price.unit_amount) || 0;
  return {
    name: line.description || product.name || '',
    partNumber: meta.part_number || '',
    quantity,
    unitAmount: unit,
    lineAmount: unit * quantity
  };
}

function orderIsTestMode(session) {
  if (session && session.livemode === true) return false;
  if (session && session.livemode === false) return true;
  const hinted = String(session && session.mode || '').trim().toLowerCase();
  if (hinted === 'test' || hinted === 'sandbox') return true;
  if (hinted === 'live') return false;
  const gate = checkoutGate();
  return !!(gate && gate.ok && gate.mode === 'sandbox');
}

function openingLine(session) {
  const follow = 'Place the supplier order with SOS only after you confirm stock, tax, and the shipping address.';
  if (orderIsTestMode(session)) return 'A Soteria order was completed in test mode. ' + follow;
  return 'A Soteria order was completed. ' + follow;
}

function orderSubject(session) {
  const id = String(session && session.id || '').replace(/[\r\n]+/g, '').trim();
  const label = id ? 'Soteria order ' + id : 'Soteria order';
  return orderIsTestMode(session) ? label + ' (test mode)' : label;
}

function orderTime(session) {
  const created = session && session.created ? new Date(Number(session.created) * 1000) : new Date();
  return formatToronto(created);
}

function sessionForNotice(session, event) {
  if (!session || typeof session !== 'object') return session;
  if (typeof session.livemode === 'boolean') return session;
  if (event && typeof event.livemode === 'boolean') return Object.assign({}, session, { livemode: event.livemode });
  return session;
}

function formatOrderEmail(session) {
  const details = session.customer_details || {};
  const shipping = session.shipping_details || session.collected_information && session.collected_information.shipping_details || {};
  const meta = session.metadata || {};
  const lines = ((session.line_items && session.line_items.data) || []).map(lineFromStripe);
  const tax = session.total_details && session.total_details.amount_tax;
  const shippingAmount = session.total_details && session.total_details.amount_shipping;
  const installationRequested = meta.fulfilment === 'install' || meta.installation_requested === 'yes';
  const review = reviewFulfilment(installationRequested, stripeShippingPostal(session));
  const formAddress = [meta.shipping_line1, meta.shipping_city, meta.shipping_province, meta.shipping_postal, 'CA'].filter(Boolean);
  const stripeAddress = addressLines(shipping.address, shipping.name || details.name);

  const studentKeys = Object.keys(meta).filter((key) => /^course_students_\d+$/.test(key)).sort();
  const students = studentKeys.map((key) => meta[key]).join('');
  const itemLines = lines.map((line) => [
    line.name,
    line.partNumber ? `Part ${line.partNumber}` : 'Part number not recorded',
    `Qty ${line.quantity}`,
    `Unit ${money(line.unitAmount)}`,
    `Line ${money(line.lineAmount)}`
  ].join(' | '));

  const text = [
    openingLine(session),
    `Order time: ${orderTime(session)}`,
    '',
    `Customer: ${details.name || meta.customer_name || ''}`,
    `Email: ${details.email || session.customer_email || ''}`,
    `Phone: ${details.phone || meta.phone || ''}`,
    `Organization: ${meta.organization || ''}`,
    '',
    'Stripe shipping address:',
    ...(stripeAddress.length ? stripeAddress : ['Not collected']),
    '',
    'Address entered for installation eligibility:',
    ...(formAddress.length ? formAddress : ['Not collected']),
    '',
    review.line,
    review.flag,
    '',
    'Items:',
    ...(itemLines.length ? itemLines : ['No line items were returned by Stripe.']),
    ...(meta.soteria_ready ? ['', meta.soteria_ready] : []),
    ...(students ? ['', "You'll receive course access within 24 hours of payment", 'Students:', students] : []),
    ...(meta.course_students_overflow === 'order_notes' ? ['The full student list is on the order record. It did not fit in Stripe metadata.'] : []),
    '',
    `Shipping: ${money(shippingAmount || meta.shipping_rate_cents || 0)}${meta.shipping_placeholder === 'true' ? ' (placeholder flat rate, not final)' : ''}`,
    meta.shipping_service_code || meta.shipping_service_name ? `Shipping service: ${meta.shipping_service_name || 'Shipping'} (${meta.shipping_service_code || 'unspecified'}) ${money(meta.shipping_rate_cents || shippingAmount || 0)}` : '',
    `Tax: ${money(tax || 0)}${tax ? '' : ' (tax is not configured in Stripe yet; confirm before the supplier order)'}`,
    `Total: ${money(session.amount_total || 0)}`,
    `Currency: ${(session.currency || 'cad').toUpperCase()}`,
    `Stripe session: ${session.id}`,
    meta.availability_note === 'yes' ? "Availability confirmed after order; we'll contact you if there's a delay." : ''
  ].filter((line) => line !== '').join('\n');
  return text;
}

async function notifyPaidOrder(stripe, event, options) {
  const settings = options || {};
  try {
    const to = notificationRecipient();
    const sessionId = event && event.data && event.data.object && event.data.object.id;
    if (!sessionId) {
      console.warn('[order-email] Completed checkout had no session id. Email not sent.');
      return { skipped: true, reason: 'session' };
    }
    const id = String(sessionId);
    if (notifiedSessions.has(id)) return { skipped: true, reason: 'duplicate' };
    if (!stripe || !stripe.checkout || !stripe.checkout.sessions || typeof stripe.checkout.sessions.retrieve !== 'function') {
      return { skipped: true, reason: 'session' };
    }
    const retrieved = await stripe.checkout.sessions.retrieve(id, {
      expand: ['line_items.data.price.product']
    });
    if (!retrieved || typeof retrieved !== 'object') return { skipped: true, reason: 'session' };
    const sentId = String(retrieved.id || id);
    if (notifiedSessions.has(sentId)) return { skipped: true, reason: 'duplicate' };
    const session = sessionForNotice(retrieved, event);
    const text = formatOrderEmail(session);
    const deliver = settings.sendMail || ((payload) => sendMail(payload, settings));
    const result = await deliver({
      to,
      subject: orderSubject(session),
      text,
      html: `<pre style="font-family:ui-sans-serif,system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>`
    });
    if (result && result.ok && !result.skipped) {
      notifiedSessions.add(id);
      notifiedSessions.add(sentId);
    }
    if (result && (result.skipped || result.ok === false)) console.error('[order-email]', result.reason || 'send failed');
    return result;
  } catch (error) {
    const reason = 'fetch_threw: ' + (error && error.name || 'Error') + ': ' + String(error && error.message || 'send failed').replace(/[\r\n]+/g, ' ').slice(0, 160);
    console.error('[order-email]', reason);
    return { skipped: true, reason };
  }
}

function clearNotifiedOrders() {
  notifiedSessions.clear();
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
}

module.exports = { notifyPaidOrder, formatOrderEmail, clearNotifiedOrders };
