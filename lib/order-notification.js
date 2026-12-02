const { sendMail, notificationRecipient } = require('./mail');
const { reviewFulfilment, stripeShippingPostal } = require('./installation');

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
    'A Soteria test-mode checkout was completed. Place the supplier order with SOS only after you confirm stock, tax, and the shipping address.',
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

async function notifyPaidOrder(stripe, event) {
  const to = notificationRecipient();
  const sessionId = event && event.data && event.data.object && event.data.object.id;
  if (!sessionId) {
    console.warn('[order-email] Completed checkout had no session id. Email not sent.');
    return { skipped: true, reason: 'session' };
  }
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['line_items.data.price.product']
  });
  const text = formatOrderEmail(session);

  try {
    const result = await sendMail({
      to,
      subject: `Soteria order ${session.id}`,
      text,
      html: `<pre style="font-family:ui-sans-serif,system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>`
    });
    if (result && (result.skipped || result.ok === false)) console.error('[order-email]', result.reason || 'send failed');
    return result;
  } catch (error) {
    const reason = 'fetch_threw: ' + (error && error.name || 'Error') + ': ' + String(error && error.message || 'send failed').replace(/[\r\n]+/g, ' ').slice(0, 160);
    console.error('[order-email]', reason);
    return { skipped: true, reason };
  }
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
}

module.exports = { notifyPaidOrder, formatOrderEmail };
