const { sendMail } = require('./mail');
const { normalizeEnvValue } = require('./env-flag');
const { formatToronto } = require('./order-chat');
const { reviewFulfilment, stripeShippingPostal } = require('./installation');

const DEFAULT_FROM = 'Soteria Services <orders@soteriaservices.net>';
const REPLY_TO = 'josh@soteriaservices.net';
const LOGO_URL = 'https://www.soteriaservices.net/assets/soteria-logo-email.png';
const LOGO_WIDTH = 220;
const LOGO_HEIGHT = 165;
const TAGLINE = 'Prepared Today. Protected Tomorrow.';
const ACCESS_NOTE = "You'll receive course access within 24 hours of payment";
const AVAILABILITY_NOTE = "Availability confirmed after order; we'll contact you if there's a delay.";
const OVERFLOW_NOTE = 'The full student list is on the order record. It did not fit in Stripe metadata.';
function supplierPatterns() {
  return [
    /https?:\/\/(?:www\.)?sostor\.com[^\s<>"']*/gi,
    /SOS Emergency Response Technologies|SOS Technologies/gi,
    /(?:www\.)?sostor\.com/gi
  ];
}

const confirmedSessions = new Set();

const COLORS = {
  blue: '#093b76',
  blue2: '#0c4f97',
  ink: '#102033',
  muted: '#607287',
  line: '#d9e3ef',
  soft: '#f5faff',
  white: '#ffffff'
};

function customerFromAddress() {
  const read = normalizeEnvValue('CUSTOMER_CONFIRMATION_FROM', process.env.CUSTOMER_CONFIRMATION_FROM);
  return read.value || DEFAULT_FROM;
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function headerSafe(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function stripSupplier(value) {
  let text = String(value == null ? '' : value);
  for (const pattern of supplierPatterns()) text = text.replace(pattern, '');
  text = text.replace(/https?:\/\/[^\s<>"']+/gi, '');
  return text
    .replace(/\b(?:supplied|sold|distributed|available)\s+by\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/^[\s,.;:-]+/g, '')
    .replace(/[\s,;:-]+$/g, '')
    .replace(/\b(?:from|via|through)\s*$/i, '')
    .trim();
}

function stripSupplierMarkup(value) {
  let text = String(value == null ? '' : value);
  for (const pattern of supplierPatterns()) text = text.replace(pattern, '');
  return text;
}

function money(cents, currency) {
  const code = String(currency || 'cad').toUpperCase();
  const amount = (Number(cents) || 0) / 100;
  try {
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: code }).format(amount);
  } catch (error) {
    return '$' + amount.toFixed(2);
  }
}

function customerEmailAddress(session) {
  const details = session && session.customer_details || {};
  return headerSafe(details.email || (session && session.customer_email) || '');
}

function orderReference(session) {
  return headerSafe(session && session.id || '');
}

function sessionForNotice(session, event) {
  if (!session || typeof session !== 'object') return session;
  if (typeof session.livemode === 'boolean') return session;
  if (event && typeof event.livemode === 'boolean') return Object.assign({}, session, { livemode: event.livemode });
  return session;
}

function orderTime(session) {
  const created = session && session.created ? new Date(Number(session.created) * 1000) : new Date();
  return formatToronto(created);
}

function currencyCode(session) {
  return String(session && session.currency || 'cad').toUpperCase();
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

function shippingBlock(session) {
  const details = session && session.customer_details || {};
  const shipping = (session && (session.shipping_details || (session.collected_information && session.collected_information.shipping_details))) || {};
  return addressLines(shipping.address, shipping.name || details.name);
}

function lineFromStripe(line) {
  const product = line.price && line.price.product && typeof line.price.product === 'object' ? line.price.product : {};
  const meta = product.metadata || {};
  const quantity = Number(line.quantity) || 0;
  const unit = Number(line.price && line.price.unit_amount) || 0;
  const name = stripSupplier(product.name || line.description || 'Item').replace(/\s+/g, ' ').trim() || 'Item';
  const noteSource = product.description && product.description !== product.name ? product.description : '';
  const note = stripSupplier(noteSource).replace(/\s+/g, ' ').trim();
  return {
    name,
    note: note && note !== name ? note : '',
    partNumber: stripSupplier(meta.part_number || ''),
    productId: String(meta.product_id || '').trim(),
    onlineCourse: String(meta.online_course || '') === 'true',
    quantity,
    unitAmount: unit,
    lineAmount: unit * quantity
  };
}

function lineItems(session) {
  const rows = session && session.line_items && Array.isArray(session.line_items.data) ? session.line_items.data : [];
  return rows.map(lineFromStripe);
}

function studentText(session) {
  const meta = session && session.metadata || {};
  const keys = Object.keys(meta).filter((key) => /^course_students_\d+$/.test(key)).sort();
  return keys.map((key) => meta[key]).join('');
}

let catalogueCourseNames;

function catalogueCourseName(id) {
  if (!id) return '';
  if (!catalogueCourseNames) {
    catalogueCourseNames = new Map();
    try {
      const { publicCourses } = require('./red-cross-online-courses');
      for (const course of publicCourses()) catalogueCourseNames.set(course.id, course.name);
    } catch (error) {
      catalogueCourseNames = new Map();
    }
  }
  return catalogueCourseNames.get(id) || '';
}

function parseStudentLine(line) {
  const parts = String(line || '').split('|').map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return null;
  if (parts.length >= 3) {
    return { courseId: parts[0], name: parts.slice(1, -1).join(' ').trim(), email: parts[parts.length - 1] };
  }
  if (parts.length === 2) {
    if (parts[1].includes('@')) return { courseId: parts[0], name: '', email: parts[1] };
    return { courseId: parts[0], name: parts[1], email: '' };
  }
  if (parts[0].includes('@')) return { courseId: '', name: '', email: parts[0] };
  return { courseId: '', name: parts[0], email: '' };
}

function studentLabel(person) {
  const name = stripSupplier(person.name || '');
  const email = stripSupplier(person.email || '');
  if (name && email) return name + ', ' + email;
  return name || email;
}

function studentGroups(session, lines) {
  const people = studentText(session).split(/\r?\n/).map(parseStudentLine).filter(Boolean);
  const byId = new Map();
  const online = [];
  for (const line of lines) {
    if (line.productId && line.name) byId.set(line.productId, line.name);
    if (line.onlineCourse && line.name) online.push(line.name);
  }
  const groups = [];
  const seen = new Map();
  for (const person of people) {
    const label = studentLabel(person);
    if (!label) continue;
    let course = person.courseId && byId.get(person.courseId) || '';
    if (!course && person.courseId) course = catalogueCourseName(person.courseId);
    if (!course && online.length === 1) course = online[0];
    course = stripSupplier(course) || 'Course';
    let group = seen.get(course);
    if (!group) {
      group = { course, students: [] };
      seen.set(course, group);
      groups.push(group);
    }
    group.students.push(label);
  }
  return groups;
}

function studentPlainLines(groups) {
  const lines = [];
  for (const group of groups) {
    lines.push(group.course);
    for (const student of group.students) lines.push(student);
  }
  return lines;
}

function totals(session, lines) {
  const meta = session && session.metadata || {};
  const details = session && session.total_details || {};
  const currency = currencyCode(session);
  const subtotal = session && session.amount_subtotal != null && session.amount_subtotal !== ''
    ? Number(session.amount_subtotal) || 0
    : lines.reduce((sum, line) => sum + line.lineAmount, 0);
  const shipping = details.amount_shipping || meta.shipping_rate_cents || 0;
  const tax = details.amount_tax || 0;
  const total = session && session.amount_total || 0;
  return { currency, subtotal, shipping, tax, total };
}

function installationLine(session) {
  const meta = session && session.metadata || {};
  const requested = meta.fulfilment === 'install' || meta.installation_requested === 'yes';
  const review = reviewFulfilment(requested, stripeShippingPostal(session));
  return review.markedYes ? review.line : '';
}

function confirmationModel(session) {
  const details = session && session.customer_details || {};
  const meta = session && session.metadata || {};
  const lines = lineItems(session);
  const amounts = totals(session, lines);
  const students = studentGroups(session, lines);
  const name = headerSafe(details.name || meta.customer_name || '');
  return {
    reference: orderReference(session),
    when: orderTime(session),
    name,
    email: customerEmailAddress(session),
    lines,
    amounts,
    address: shippingBlock(session),
    students,
    accessNote: students.length || studentText(session).trim() ? ACCESS_NOTE : '',
    overflowNote: meta.course_students_overflow === 'order_notes' ? OVERFLOW_NOTE : '',
    availabilityNote: meta.availability_note === 'yes' ? AVAILABILITY_NOTE : '',
    installation: installationLine(session),
    testMode: !!(session && session.livemode === false)
  };
}

function textLines(model) {
  const amounts = model.amounts;
  const itemLines = model.lines.map((line) => [
    line.name,
    line.note || '',
    line.partNumber ? 'Part ' + line.partNumber : '',
    'Qty ' + line.quantity,
    'Unit ' + money(line.unitAmount, amounts.currency),
    'Line ' + money(line.lineAmount, amounts.currency)
  ].filter(Boolean).join(' | '));
  return [
    model.name ? 'Thank you for your order, ' + model.name + '.' : 'Thank you for your order.',
    'We received your payment. Soteria Services will follow up to confirm the details and fulfillment.',
    model.testMode ? 'This payment was completed in test mode.' : '',
    '',
    'Order reference: ' + (model.reference || 'Not available'),
    'Order date: ' + model.when,
    '',
    'Items:',
    ...(itemLines.length ? itemLines : ['No line items were included with this order.']),
    '',
    'Subtotal: ' + money(amounts.subtotal, amounts.currency),
    'Shipping: ' + money(amounts.shipping, amounts.currency),
    'Tax: ' + money(amounts.tax, amounts.currency),
    'Total: ' + money(amounts.total, amounts.currency),
    'Currency: ' + amounts.currency,
    model.installation,
    '',
    ...(model.address.length ? ['Shipping address:', ...model.address, ''] : []),
    model.accessNote,
    ...(model.students.length ? ['Students:', ...studentPlainLines(model.students)] : []),
    model.overflowNote,
    model.availabilityNote,
    '',
    'Questions about this order? Email ' + REPLY_TO + '.',
    '',
    'Soteria Services',
    TAGLINE
  ].filter((line) => line !== '');
}

function cell(html, style, attrs) {
  return '<td' + (attrs ? ' ' + attrs : '') + ' style="' + style + '">' + html + '</td>';
}

function itemRows(model) {
  const font = 'font-family:Arial,Helvetica,sans-serif;';
  if (!model.lines.length) {
    return '<tr>' + cell(
      'No line items were included with this order.',
      font + 'padding:14px 16px;color:' + COLORS.muted + ';font-size:14px;line-height:1.5;',
      'colspan="2"'
    ) + '</tr>';
  }
  return model.lines.map((line, index) => {
    const background = index % 2 === 0 ? COLORS.white : COLORS.soft;
    const part = line.partNumber
      ? '<div style="margin-top:4px;color:' + COLORS.muted + ';font-size:12px;">Part ' + escapeHtml(line.partNumber) + '</div>'
      : '';
    const note = line.note
      ? '<div style="margin-top:4px;color:' + COLORS.muted + ';font-size:13px;line-height:1.4;">' + escapeHtml(line.note) + '</div>'
      : '';
    const left = '<div style="color:' + COLORS.ink + ';font-size:15px;font-weight:bold;">' + escapeHtml(line.name) + '</div>' + part + note
      + '<div style="margin-top:6px;color:' + COLORS.muted + ';font-size:13px;">Qty ' + escapeHtml(line.quantity)
      + ' &nbsp;&middot;&nbsp; Unit ' + escapeHtml(money(line.unitAmount, model.amounts.currency)) + '</div>';
    const right = escapeHtml(money(line.lineAmount, model.amounts.currency));
    return '<tr>'
      + cell(left, font + 'padding:14px 16px;background-color:' + background + ';border-top:1px solid ' + COLORS.line + ';vertical-align:top;')
      + cell(right, font + 'padding:14px 16px;background-color:' + background + ';border-top:1px solid ' + COLORS.line + ';color:' + COLORS.ink + ';font-size:15px;font-weight:bold;text-align:right;vertical-align:top;white-space:nowrap;', 'align="right" valign="top"')
      + '</tr>';
  }).join('');
}

function totalRows(model) {
  const font = 'font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.4;';
  const amounts = model.amounts;
  const rows = [
    ['Subtotal', money(amounts.subtotal, amounts.currency), false],
    ['Shipping', money(amounts.shipping, amounts.currency), false],
    ['Tax', money(amounts.tax, amounts.currency), false],
    ['Total (' + amounts.currency + ')', money(amounts.total, amounts.currency), true]
  ];
  return rows.map((row) => {
    const weight = row[2] ? 'font-weight:bold;color:' + COLORS.blue + ';font-size:18px;border-top:2px solid ' + COLORS.blue + ';' : 'color:' + COLORS.ink + ';border-top:1px solid ' + COLORS.line + ';';
    return '<tr>'
      + cell(escapeHtml(row[0]), font + 'padding:10px 0;text-align:left;' + weight)
      + cell(escapeHtml(row[1]), font + 'padding:10px 0 10px 16px;text-align:right;white-space:nowrap;' + weight, 'align="right"')
      + '</tr>';
  }).join('');
}

function stripSupplierFromMessage(message) {
  return {
    to: message.to,
    from: message.from,
    replyTo: message.replyTo,
    subject: stripSupplier(message.subject),
    text: stripSupplierMarkup(message.text),
    html: stripSupplierMarkup(message.html)
  };
}

function noteBlock(text) {
  if (!text) return '';
  return '<tr><td style="padding:0 32px 16px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:' + COLORS.ink + ';">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:12px 14px;background-color:' + COLORS.soft + ';border-left:4px solid ' + COLORS.blue2 + ';font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:' + COLORS.ink + ';">'
    + escapeHtml(text).replace(/\n/g, '<br>')
    + '</td></tr></table></td></tr>';
}

function formatCustomerConfirmation(session) {
  const model = confirmationModel(session);
  const subject = headerSafe('Your Soteria Services order' + (model.reference ? ' ' + model.reference : '') + (model.testMode ? ' (test mode)' : ''));
  const text = textLines(model).join('\n');
  const greeting = model.name
    ? 'Thank you for your order, ' + escapeHtml(model.name) + '.'
    : 'Thank you for your order.';
  const preheader = escapeHtml('Thank you for your order' + (model.reference ? '. Reference ' + model.reference : '') + '. ' + TAGLINE);
  const address = model.address.length
    ? '<tr><td style="padding:8px 32px 20px 32px;font-family:Arial,Helvetica,sans-serif;">'
      + '<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.blue + ';">Shipping address</div>'
      + '<div style="margin-top:6px;font-size:15px;line-height:1.5;color:' + COLORS.ink + ';">' + model.address.map(escapeHtml).join('<br>') + '</div>'
      + '</td></tr>'
    : '';
  const students = model.students.length
    ? '<tr><td style="padding:0 32px 16px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:' + COLORS.ink + ';">'
      + '<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.blue + ';">Students</div>'
      + model.students.map((group) => {
        const people = group.students.map((student) => '<div style="margin-top:2px;color:' + COLORS.ink + ';">' + escapeHtml(student) + '</div>').join('');
        return '<div style="margin-top:10px;font-weight:bold;color:' + COLORS.blue + ';">' + escapeHtml(group.course) + '</div>' + people;
      }).join('')
      + '</td></tr>'
    : '';
  const html = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta http-equiv="Content-Type" content="text/html; charset=utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<title>' + escapeHtml(subject) + '</title>',
    '</head>',
    '<body style="margin:0;padding:0;background-color:' + COLORS.soft + ';">',
    '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">' + preheader + '</div>',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + COLORS.soft + '" style="background-color:' + COLORS.soft + ';margin:0;padding:0;">',
    '<tr><td align="center" style="padding:24px 12px;">',
    '<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->',
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:' + COLORS.white + ';border:1px solid ' + COLORS.line + ';">',
    '<tr><td align="center" style="padding:28px 32px 24px 32px;background-color:' + COLORS.white + ';">',
    '<img src="' + LOGO_URL + '" width="' + LOGO_WIDTH + '" height="' + LOGO_HEIGHT + '" alt="Soteria Services" style="display:block;width:220px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;">',
    '</td></tr>',
    '<tr><td bgcolor="' + COLORS.blue + '" style="padding:22px 32px;background-color:' + COLORS.blue + ';font-family:Arial,Helvetica,sans-serif;color:' + COLORS.white + ';">',
    '<div style="font-size:24px;line-height:1.3;font-weight:bold;">Thank you for your order</div>',
    '<div style="margin-top:8px;font-size:15px;line-height:1.5;color:#e5f2ff;">We received your payment. Soteria Services will follow up to confirm the details and fulfillment.</div>',
    model.testMode ? '<div style="margin-top:10px;font-size:13px;line-height:1.4;color:#b9dcff;">This payment was completed in test mode.</div>' : '',
    '</td></tr>',
    '<tr><td style="padding:20px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:' + COLORS.ink + ';">' + greeting + '</td></tr>',
    '<tr><td style="padding:8px 32px 20px 32px;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">',
    '<tr>',
    cell('<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.muted + ';">Order reference</div><div style="margin-top:4px;font-size:15px;color:' + COLORS.ink + ';word-break:break-all;">' + escapeHtml(model.reference || 'Not available') + '</div>', 'font-family:Arial,Helvetica,sans-serif;padding:0 12px 0 0;vertical-align:top;', 'valign="top"'),
    cell('<div style="font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;color:' + COLORS.muted + ';">Order date</div><div style="margin-top:4px;font-size:15px;color:' + COLORS.ink + ';">' + escapeHtml(model.when) + '</div>', 'font-family:Arial,Helvetica,sans-serif;padding:0;vertical-align:top;', 'align="right" valign="top"'),
    '</tr></table></td></tr>',
    '<tr><td style="padding:0 16px 8px 16px;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">',
    '<tr>',
    cell('Item', 'font-family:Arial,Helvetica,sans-serif;padding:10px 16px;background-color:' + COLORS.blue + ';color:' + COLORS.white + ';font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;', 'bgcolor="' + COLORS.blue + '"'),
    cell('Line total', 'font-family:Arial,Helvetica,sans-serif;padding:10px 16px;background-color:' + COLORS.blue + ';color:' + COLORS.white + ';font-size:12px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;text-align:right;', 'align="right" bgcolor="' + COLORS.blue + '"'),
    '</tr>',
    itemRows(model),
    '</table></td></tr>',
    '<tr><td style="padding:8px 32px 20px 32px;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">',
    totalRows(model),
    '</table>',
    '<div style="margin-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:' + COLORS.muted + ';">Currency: ' + escapeHtml(model.amounts.currency) + '</div>',
    '</td></tr>',
    address,
    noteBlock(model.installation),
    noteBlock(model.accessNote),
    students,
    noteBlock(model.overflowNote),
    noteBlock(model.availabilityNote),
    '<tr><td style="padding:8px 32px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:' + COLORS.ink + ';">Questions about this order? Email <a href="mailto:' + REPLY_TO + '" style="color:' + COLORS.blue2 + ';text-decoration:underline;">' + REPLY_TO + '</a>.</td></tr>',
    '<tr><td bgcolor="' + COLORS.blue + '" align="center" style="padding:22px 32px;background-color:' + COLORS.blue + ';font-family:Arial,Helvetica,sans-serif;color:' + COLORS.white + ';text-align:center;">',
    '<div style="font-size:16px;font-weight:bold;">Soteria Services</div>',
    '<div style="margin-top:6px;font-size:13px;line-height:1.4;color:#dbeeff;">' + escapeHtml(TAGLINE) + '</div>',
    '</td></tr>',
    '</table>',
    '<!--[if mso]></td></tr></table><![endif]-->',
    '</td></tr></table>',
    '</body></html>'
  ].join('');
  return stripSupplierFromMessage({
    to: model.email,
    from: customerFromAddress(),
    replyTo: REPLY_TO,
    subject,
    text,
    html
  });
}

async function notifyCustomerOrder(stripe, event, options) {
  const settings = options || {};
  try {
    const sessionId = event && event.data && event.data.object && event.data.object.id;
    if (!sessionId) {
      console.warn('[order-email] Completed checkout had no session id. Customer confirmation not sent.');
      return { skipped: true, reason: 'session' };
    }
    const id = String(sessionId);
    if (confirmedSessions.has(id)) return { skipped: true, reason: 'duplicate' };
    if (!stripe || !stripe.checkout || !stripe.checkout.sessions || typeof stripe.checkout.sessions.retrieve !== 'function') {
      return { skipped: true, reason: 'session' };
    }
    const retrieved = await stripe.checkout.sessions.retrieve(id, { expand: ['line_items.data.price.product'] });
    if (!retrieved || typeof retrieved !== 'object') return { skipped: true, reason: 'session' };
    const sentId = String(retrieved.id || id);
    if (confirmedSessions.has(sentId)) return { skipped: true, reason: 'duplicate' };
    const session = sessionForNotice(retrieved, event);
    const message = formatCustomerConfirmation(session);
    if (!message.to) {
      confirmedSessions.add(id);
      confirmedSessions.add(sentId);
      return { skipped: true, reason: 'no_customer_email' };
    }
    const deliver = settings.sendMail || ((payload) => sendMail(payload, settings));
    const result = await deliver({
      to: message.to,
      from: message.from,
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
      html: message.html
    });
    if (result && result.ok && !result.skipped) {
      confirmedSessions.add(id);
      confirmedSessions.add(sentId);
    }
    if (result && (result.skipped || result.ok === false)) console.error('[order-email] Customer confirmation not sent.', result.reason || 'send failed');
    return result;
  } catch (error) {
    const reason = 'fetch_threw: ' + (error && error.name || 'Error') + ': ' + String(error && error.message || 'send failed').replace(/[\r\n]+/g, ' ').slice(0, 160);
    console.error('[order-email] Customer confirmation failed.', reason);
    return { skipped: true, reason };
  }
}

function clearCustomerConfirmations() {
  confirmedSessions.clear();
}

module.exports = {
  notifyCustomerOrder,
  formatCustomerConfirmation,
  clearCustomerConfirmations,
  customerFromAddress,
  DEFAULT_FROM,
  REPLY_TO,
  LOGO_URL,
  TAGLINE,
  ACCESS_NOTE,
  AVAILABILITY_NOTE
};
