function productOf(line) {
  const price = line && line.price;
  const product = price && price.product;
  return product && typeof product === 'object' ? product : {};
}

function summarizeSession(session) {
  const lines = session && session.line_items && Array.isArray(session.line_items.data) ? session.line_items.data : [];
  const models = [];
  let containsCourse = String(session && session.metadata && session.metadata.course_access || '') === 'yes';
  for (const line of lines) {
    const product = productOf(line);
    const meta = product.metadata || {};
    if (String(meta.online_course || '') === 'true') containsCourse = true;
    if (String(meta.aed_device || '') !== 'true') continue;
    const name = String(product.name || line.description || '').replace(/ - Deposit$/, '').trim();
    if (name && !models.includes(name)) models.push(name.slice(0, 150));
  }
  const details = session && session.customer_details || {};
  const cents = session && session.amount_total != null && session.amount_total !== '' ? Number(session.amount_total) : NaN;
  const code = String(session && session.currency || '').trim().toLowerCase();
  return {
    containsAed: models.length > 0,
    containsCourse,
    aedModels: models,
    name: String(details.name || '').trim().slice(0, 150),
    email: String(details.email || '').trim().slice(0, 254),
    phone: String(details.phone || '').trim().slice(0, 50),
    reference: String(session && session.id || '').trim().slice(0, 80),
    value: Number.isFinite(cents) ? Math.round(cents) / 100 : null,
    currency: /^[a-z]{3}$/.test(code) ? code.toUpperCase() : 'CAD'
  };
}

module.exports = { summarizeSession };
