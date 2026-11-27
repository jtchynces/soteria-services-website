const assert = require('node:assert/strict');
const fs = require('node:fs');
const { installationEligible, normalizePostal, postalFsa, eligibleCopy, ineligibleCopy } = require('../installation-eligibility');
const { quoteInstallation, resolveFulfilment, reviewFulfilment, checkoutReview, REVIEW_FLAG } = require('../lib/installation');
const { formatOrderEmail } = require('../lib/order-notification');
const Hst = require('../lib/hst');
const shipping = require('../config/shipping');

const installLabel = 'Free in-person installation by Soteria (we deliver and install)';
const shipLabel = 'Ship it to my address';
const aed = { id: 'aed', installation_group: 'aed', catalogue: 'sos', shippable: true, amount: 10000, tax_behavior: 'taxable' };

assert.equal(shipping.fulfilment.install.shippingCents, 0);
assert.equal(shipping.fulfilment.ship.shippingCents, 1999);
assert.equal(shipping.fulfilment.install.label, installLabel);
assert.equal(shipping.fulfilment.ship.label, shipLabel);
const flat = shipping.rules.find((rule) => rule.active && rule.customerPays === 'flat_per_order');
assert.equal(flat.amountCents, shipping.fulfilment.ship.shippingCents);
assert.equal(fs.readFileSync('config/shipping.js', 'utf8').split('1999').length - 1, 1);
for (const file of ['lib/commerce.js', 'lib/installation.js', 'quote-cart.js', 'app.js']) {
  assert.equal(fs.readFileSync(file, 'utf8').includes('1999'), false, file);
}

assert.equal(eligibleCopy, 'Free installation by Soteria for postal codes starting with N (Southwestern Ontario)');
assert.equal(ineligibleCopy, "Shipping only: installation isn't available outside postal codes starting with N");
assert.equal(installationEligible('N6A 1A1'), true);
assert.equal(installationEligible(' n1a 1a1 '), true);
assert.equal(installationEligible('N'), true);
assert.equal(normalizePostal(' n1a 1a1 '), 'N1A1A1');
assert.equal(postalFsa(' n1a 1a1 '), 'N1A');
for (const postal of ['K1A 0B1', 'M5V 2T6', 'L4B 1A1', '', '   ', '12345', '1N1A1A', 'D1A1A1']) {
  assert.equal(installationEligible(postal), false, postal);
}
assert.equal(quoteInstallation([aed], { postal: 'N6A 1A1' }).available, true);
assert.equal(quoteInstallation([aed], { postal: 'K1A 0B1', province: 'ON', country: 'CA' }).available, false);

const install = resolveFulfilment([aed], { postal: 'N6A 1A1', fulfilment: 'install' });
assert.equal(install.rejected, false);
assert.equal(install.shippingCents, shipping.fulfilment.install.shippingCents);
assert.equal(install.installationCents, 0);
assert.equal(install.label, installLabel);
const shipped = resolveFulfilment([aed], { postal: ' n1a 1a1 ', fulfilment: 'ship' });
assert.equal(shipped.shippingCents, shipping.fulfilment.ship.shippingCents);
assert.equal(shipped.label, shipLabel);
const outside = resolveFulfilment([aed], { postal: 'M5V 2T6', fulfilment: 'ship' });
assert.equal(outside.rejected, false);
assert.equal(outside.shippingCents, shipping.fulfilment.ship.shippingCents);
const spoofed = resolveFulfilment([aed], { postal: 'K1A 0B1', installationRequested: true, fulfilment: 'install' });
assert.equal(spoofed.rejected, true);

function hstFor(choice) {
  return Hst.summarize([{ amountCents: 10000, quantity: 1, taxable: true }], choice.shippingCents, choice.installationCents);
}
const installTax = hstFor(install);
assert.equal(installTax.shippingTax, 0);
assert.equal(installTax.installationTax, 0);
assert.equal(installTax.taxCents, Hst.on(10000));
const shipTax = hstFor(shipped);
assert.equal(shipTax.shippingTax, Hst.on(1999));
assert.equal(shipTax.taxCents, Hst.on(10000) + Hst.on(1999));
assert.deepEqual(hstFor(outside), shipTax);

const mismatch = checkoutReview({
  metadata: { fulfilment: 'install', installation_requested: 'yes' },
  shipping_details: { address: { postal_code: 'K1A 0B1' } }
});
assert.equal(mismatch.markedYes, false);
assert.equal(mismatch.line, 'Fulfilment: Shipped');
assert.equal(mismatch.flag, REVIEW_FLAG);
assert.equal(mismatch.flag, 'installation requested but address not eligible, review');
const accepted = reviewFulfilment(true, ' n1a 1a1 ');
assert.equal(accepted.markedYes, true);
assert.equal(accepted.line, 'Fulfilment: Free in-person installation (postal code N1A)');
assert.equal(accepted.flag, '');
assert.equal(reviewFulfilment(false, 'N6A 1A1').line, 'Fulfilment: Shipped');

const installedMail = formatOrderEmail({
  id: 'cs_test_install',
  metadata: { fulfilment: 'install', installation_requested: 'yes', shipping_postal: 'N6A 1A1' },
  shipping_details: { address: { postal_code: 'N6A 1A1' } },
  customer_details: { name: 'Ada', email: 'ada@example.com' }
});
assert.match(installedMail, /Fulfilment: Free in-person installation \(postal code N6A\)/);
assert.doesNotMatch(installedMail, /installation requested but address not eligible, review/);
const mismatchMail = formatOrderEmail({
  id: 'cs_test_mismatch',
  metadata: { fulfilment: 'install', installation_requested: 'yes' },
  collected_information: { shipping_details: { address: { postal_code: 'L4B 1A1' } } }
});
assert.match(mismatchMail, /Fulfilment: Shipped/);
assert.match(mismatchMail, /installation requested but address not eligible, review/);

const commerce = fs.readFileSync('lib/commerce.js', 'utf8');
assert.match(commerce, /fulfilment\.shippingCents/);
assert.doesNotMatch(commerce, /body\.shippingCents|body\.amountCents/);
assert.match(commerce, /checkoutReview\(reviewSource\)/);
assert.match(fs.readFileSync('server.js', 'utf8'), /installation-eligibility\.js/);
assert.match(fs.readFileSync('index.html', 'utf8'), /\/installation-eligibility\.js/);
assert.match(fs.readFileSync('quote-cart.js', 'utf8'), /install\.label/);
assert.match(fs.readFileSync('app.js', 'utf8'), /aed-fulfilment-choices/);

const os = require('node:os');
const path = require('node:path');
const { assertOutputAssets, rootFiles } = require('./deploy-assets');
assert.ok(rootFiles.includes('installation-eligibility.js'));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'soteria-assets-'));
fs.writeFileSync(path.join(temp, 'index.html'), '<script src="/installation-eligibility.js"></script><link rel="stylesheet" href="/styles.css">');
assert.throws(() => assertOutputAssets(temp), /installation-eligibility\.js/);
fs.writeFileSync(path.join(temp, 'installation-eligibility.js'), 'var InstallationEligibility = {};');
fs.writeFileSync(path.join(temp, 'styles.css'), '');
assertOutputAssets(temp);
const { installationEligible: serverEligible } = require('../lib/installation');
assert.equal(serverEligible('N6A 1A1'), true);
console.log('Installation eligibility checks passed.');
