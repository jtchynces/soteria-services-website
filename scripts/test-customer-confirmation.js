const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { formatOrderEmail, notifyPaidOrder, clearNotifiedOrders } = require('../lib/order-notification');
const { formatToronto } = require('../lib/order-chat');
const {
  formatCustomerConfirmation,
  notifyCustomerOrder,
  clearCustomerConfirmations,
  DEFAULT_FROM,
  REPLY_TO,
  LOGO_URL,
  TAGLINE,
  ACCESS_NOTE,
  AVAILABILITY_NOTE
} = require('../lib/customer-confirmation');

const WINTER = Date.parse('2026-12-02T02:35:00.000Z') / 1000;
const WHEN = 'Dec 1, 2026, 9:35 PM EST';
const SUPPLIER = /sostor\.com|SOS Emergency Response Technologies|SOS Technologies|Soteria Pulse/i;
const PHONE = /519-555-0148|tel:/i;

const envKeys = ['RESEND_API_KEY', 'ORDER_NOTIFICATION_FROM', 'ORDER_NOTIFICATION_EMAIL', 'CUSTOMER_CONFIRMATION_FROM', 'MAIL_PROVIDER'];
const savedEnv = {};
for (const key of envKeys) savedEnv[key] = process.env[key];

function restoreEnv() {
  for (const key of envKeys) {
    if (savedEnv[key] == null) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
}

function sampleSession(extra) {
  return Object.assign({
    id: 'cs_test_preview_7f3a',
    livemode: true,
    currency: 'cad',
    created: WINTER,
    amount_subtotal: 10995,
    amount_total: 14683,
    total_details: { amount_shipping: 1999, amount_tax: 1689 },
    customer_details: {
      name: 'Ava Stone',
      email: 'ava@valid.ca',
      phone: '519-555-0148'
    },
    shipping_details: {
      name: 'Ava Stone',
      address: {
        line1: '120 King St W',
        line2: 'Unit 4',
        city: 'Chatham',
        state: 'ON',
        postal_code: 'N7M 5L1',
        country: 'CA'
      }
    },
    metadata: {
      availability_note: 'yes',
      course_access: 'yes',
      course_students_01: 'crc-online-whmis-2015 | Pat Example | pat@valid.ca',
      phone: '519-555-0148',
      organization: 'Acme'
    },
    line_items: {
      data: [
        {
          description: 'Workplace First Aid Kit',
          quantity: 2,
          price: {
            unit_amount: 4250,
            product: {
              name: 'Workplace First Aid Kit',
              description: 'Packed for a workplace.',
              metadata: { part_number: 'FA-200' }
            }
          }
        },
        {
          description: 'WHMIS 2022',
          quantity: 1,
          price: {
            unit_amount: 2495,
            product: {
              name: 'WHMIS 2022 Online Course',
              description: 'Online course seat.',
              metadata: { product_id: 'crc-online-whmis-2015', part_number: 'WHMIS-2022', online_course: 'true' }
            }
          }
        }
      ]
    }
  }, extra || {});
}

function stripeFor(load) {
  return { checkout: { sessions: { retrieve: async () => load() } } };
}

function eventFor(id, extra) {
  return Object.assign({ data: { object: { id } } }, extra || {});
}

function captureFetch(sent) {
  return async (url, init) => {
    assert.equal(String(url), 'https://api.resend.com/emails');
    sent.push(JSON.parse(init.body));
    return { ok: true, status: 200, text: async () => '' };
  };
}

(async () => {
  clearNotifiedOrders();
  clearCustomerConfirmations();
  delete process.env.CUSTOMER_CONFIRMATION_FROM;
  process.env.RESEND_API_KEY = 're_testkeyvalue';
  process.env.ORDER_NOTIFICATION_FROM = 'Soteria <orders@soteriaservices.net>';
  process.env.ORDER_NOTIFICATION_EMAIL = 'josh@soteriaservices.net';
  delete process.env.MAIL_PROVIDER;

  const commerce = fs.readFileSync(path.join(__dirname, '../lib/commerce.js'), 'utf8');
  assert.match(commerce, /try \{ await notifyPaidOrder\(stripe, event\); \} catch \(error\) \{ console\.error\('\[order-email\] Notification failed\. The webhook was still accepted\.', error\); \}/);
  assert.match(commerce, /try \{ await notifyCustomerOrder\(stripe, event\); \} catch \(error\) \{ console\.error\('\[order-email\] Customer confirmation failed\. The webhook was still accepted\.', error\); \}/);
  assert.ok(commerce.indexOf('notifyPaidOrder') < commerce.indexOf('notifyCustomerOrder'));

  const message = formatCustomerConfirmation(sampleSession());
  assert.equal(message.to, 'ava@valid.ca');
  assert.equal(message.from, DEFAULT_FROM);
  assert.equal(message.from, 'Soteria Services <orders@soteriaservices.net>');
  assert.equal(message.replyTo, REPLY_TO);
  assert.equal(message.replyTo, 'josh@soteriaservices.net');
  assert.equal(message.subject, 'Your Soteria Services order cs_test_preview_7f3a');
  assert.match(message.text, /Thank you for your order, Ava Stone\./);
  assert.match(message.text, /Order reference: cs_test_preview_7f3a/);
  assert.match(message.text, new RegExp('Order date: ' + WHEN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.ok(message.text.includes(formatToronto(new Date(WINTER * 1000))));
  assert.match(message.text, /Workplace First Aid Kit/);
  assert.match(message.text, /Part FA-200/);
  assert.match(message.text, /Qty 2/);
  assert.match(message.text, /Unit \$42\.50/);
  assert.match(message.text, /Line \$85\.00/);
  assert.match(message.text, /WHMIS 2022 Online Course/);
  assert.doesNotMatch(message.text, /WHMIS 2015/);
  assert.match(message.text, /Qty 1/);
  assert.match(message.text, /Unit \$24\.95/);
  assert.match(message.text, /Line \$24\.95/);
  assert.match(message.text, /Subtotal: \$109\.95/);
  assert.match(message.text, /Shipping: \$19\.99/);
  assert.match(message.text, /Tax: \$16\.89/);
  assert.match(message.text, /Total: \$146\.83/);
  assert.match(message.text, /Currency: CAD/);
  assert.match(message.text, /120 King St W/);
  assert.match(message.text, /Unit 4/);
  assert.match(message.text, /Chatham, ON, N7M 5L1/);
  assert.match(message.text, /CA/);
  assert.match(message.text, new RegExp(ACCESS_NOTE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(message.text, /WHMIS 2022 Online Course\nPat Example, pat@valid\.ca/);
  assert.doesNotMatch(message.text, /crc-online-whmis-2015/);
  assert.doesNotMatch(message.html, /crc-online-whmis-2015/);
  assert.match(message.html, /Pat Example, pat@valid\.ca/);
  assert.match(message.text, new RegExp(AVAILABILITY_NOTE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(message.text, new RegExp(TAGLINE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(message.text, /josh@soteriaservices\.net/);
  assert.doesNotMatch(message.text, PHONE);
  assert.doesNotMatch(message.text, SUPPLIER);
  assert.doesNotMatch(message.html, PHONE);
  assert.doesNotMatch(message.html, SUPPLIER);
  assert.match(message.html, /#093b76/);
  assert.match(message.html, /#0c4f97/);
  assert.match(message.html, /#102033/);
  assert.match(message.html, /#607287/);
  assert.match(message.html, /#f5faff/);
  assert.match(message.html, new RegExp('src="' + LOGO_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
  assert.match(message.html, /width="220"/);
  assert.match(message.html, /height="165"/);
  assert.match(message.html, /alt="Soteria Services"/);
  assert.doesNotMatch(message.html, /soteria-logo\.svg/);
  const logoFile = path.join(__dirname, '../assets/soteria-logo-email.png');
  const logoBytes = fs.readFileSync(logoFile);
  assert.ok(logoBytes.length < 60 * 1024);
  assert.equal(logoBytes.readUInt32BE(16), 440);
  assert.equal(logoBytes.readUInt32BE(20), 330);
  assert.match(fs.readFileSync(path.join(__dirname, 'build-static.js'), 'utf8'), /copyDir\(path\.join\(root, 'assets'\)/);
  assert.match(message.html, /role="presentation"/);
  assert.match(message.html, /Prepared Today\. Protected Tomorrow\./);
  assert.equal((message.html.match(/<img\b/g) || []).length, 1);
  assert.doesNotMatch(message.html, /cdn\.shopify\.com/);
  assert.match(message.html, /Packed for a workplace/);
  assert.doesNotMatch(message.html, /519-555-0148/);

  const supplierImage = 'https://www.sostor.com/cdn/gloves.jpg';
  const shopifyImage = 'https://cdn.shopify.com/s/files/1/0287/5300/2571/products/gloves.jpg';
  const scrubbed = formatCustomerConfirmation(sampleSession({
    id: 'cs_test_supplier',
    line_items: {
      data: [{
        description: 'Nitrile gloves from SOS Emergency Response Technologies https://sostor.com/products/gloves',
        quantity: 1,
        price: {
          unit_amount: 1299,
          product: {
            name: 'Nitrile gloves from SOS Emergency Response Technologies',
            description: 'Sold by SOS Technologies. Photo: ' + supplierImage + ' and ' + shopifyImage,
            images: [supplierImage, shopifyImage],
            metadata: { part_number: 'GLV-44', brand: 'SOS Emergency Response Technologies' }
          }
        }
      }]
    }
  }));
  assert.match(scrubbed.text, /Nitrile gloves/);
  assert.match(scrubbed.text, /Qty 1/);
  assert.match(scrubbed.text, /Unit \$12\.99/);
  assert.doesNotMatch(scrubbed.text + scrubbed.html + scrubbed.subject, SUPPLIER);
  assert.doesNotMatch(scrubbed.text + scrubbed.html, /sostor|shopify/i);
  assert.equal((scrubbed.html.match(/<img\b/g) || []).length, 1);
  assert.match(scrubbed.html, /soteria-logo-email\.png/);

  const overflow = formatCustomerConfirmation(sampleSession({
    metadata: {
      course_students_01: 'crc-online-whmis-2015 | Pat Example | pat@valid.ca',
      course_students_overflow: 'order_notes',
      availability_note: 'no'
    }
  }));
  assert.match(overflow.text, /The full student list is on the order record\. It did not fit in Stripe metadata\./);
  assert.doesNotMatch(overflow.text, /Availability confirmed after order/);

  const installed = formatCustomerConfirmation(sampleSession({
    metadata: { fulfilment: 'install', installation_requested: 'yes', shipping_postal: 'N7M 5L1' },
    total_details: { amount_shipping: 0, amount_tax: 0 },
    amount_subtotal: 4250,
    amount_total: 4250
  }));
  assert.match(installed.text, /Fulfilment: Free in-person installation \(postal code N7M\)/);
  assert.doesNotMatch(installed.text, /installation requested but address not eligible/);

  const collected = formatCustomerConfirmation(sampleSession({
    shipping_details: undefined,
    collected_information: { shipping_details: { name: 'Ava Stone', address: { line1: '8 Maple Ave', city: 'Wallaceburg', state: 'ON', postal_code: 'N8A 2A1', country: 'CA' } } }
  }));
  assert.match(collected.text, /8 Maple Ave/);
  assert.match(collected.text, /Wallaceburg, ON, N8A 2A1/);

  const summed = formatCustomerConfirmation(sampleSession({ amount_subtotal: undefined }));
  assert.match(summed.text, /Subtotal: \$109\.95/);

  const fallback = formatCustomerConfirmation(sampleSession({
    customer_details: { name: 'Ava Stone', phone: '519-555-0148' },
    customer_email: 'buyer@valid.ca'
  }));
  assert.equal(fallback.to, 'buyer@valid.ca');
  assert.doesNotMatch(fallback.text + fallback.html, PHONE);

  const roster = [
    'crc-online-whmis-2015 | Pat Example | pat@valid.ca',
    'crc-online-whmis-2015 | Riley Stone |',
    'crc-online-dogs-cats | | sam@valid.ca'
  ].join('\n');
  const grouped = formatCustomerConfirmation(sampleSession({
    metadata: { course_students_01: roster.slice(0, 48), course_students_02: roster.slice(48) }
  }));
  assert.match(grouped.text, /WHMIS 2022 Online Course\nPat Example, pat@valid\.ca\nRiley Stone\nFirst Aid for Dogs & Cats\nsam@valid\.ca/);
  assert.doesNotMatch(grouped.text + grouped.html, /crc-online/);
  const unnamed = formatCustomerConfirmation(sampleSession({
    metadata: { course_students_01: 'not-a-course | | only@valid.ca' },
    line_items: { data: [] }
  }));
  assert.match(unnamed.text, /Course\nonly@valid\.ca/);
  assert.doesNotMatch(unnamed.text, /not-a-course/);

  const noEmail = formatCustomerConfirmation(sampleSession({ customer_details: { name: 'Ava Stone' }, customer_email: '' }));
  assert.equal(noEmail.to, '');

  process.env.CUSTOMER_CONFIRMATION_FROM = 'Shop <receipts@soteriaservices.net>';
  const customFrom = formatCustomerConfirmation(sampleSession());
  assert.equal(customFrom.from, 'Shop <receipts@soteriaservices.net>');
  delete process.env.CUSTOMER_CONFIRMATION_FROM;

  const samplePath = path.join(__dirname, '../samples/order-confirmation.html');
  if (process.env.WRITE_CONFIRMATION_SAMPLE === '1') {
    fs.mkdirSync(path.dirname(samplePath), { recursive: true });
    fs.writeFileSync(samplePath, message.html);
  }
  assert.equal(fs.readFileSync(samplePath, 'utf8'), message.html);

  const ownerBefore = formatOrderEmail(sampleSession());
  assert.match(ownerBefore, /^A Soteria order was completed\. Place the supplier order with SOS only after you confirm stock, tax, and the shipping address\./);
  assert.match(ownerBefore, /Phone: 519-555-0148/);
  assert.match(ownerBefore, /You'll receive course access within 24 hours of payment/);
  assert.match(ownerBefore, /crc-online-whmis-2015 \| Pat Example \| pat@valid\.ca/);
  assert.match(ownerBefore, /Availability confirmed after order; we'll contact you if there's a delay\./);
  let ownerSent = [];
  const ownerResult = await notifyPaidOrder(stripeFor(() => sampleSession()), eventFor('cs_test_preview_7f3a'), { fetchImpl: captureFetch(ownerSent) });
  assert.equal(ownerResult.ok, true);
  assert.equal(ownerSent.length, 1);
  assert.equal(ownerSent[0].to[0], 'josh@soteriaservices.net');
  assert.equal(ownerSent[0].from, 'Soteria <orders@soteriaservices.net>');
  assert.equal(ownerSent[0].subject, 'Soteria order cs_test_preview_7f3a');
  assert.equal(ownerSent[0].text, ownerBefore);
  assert.match(ownerSent[0].html, /^<pre /);
  assert.equal(ownerSent[0].reply_to, undefined);

  clearCustomerConfirmations();
  let customerSent = [];
  const first = await notifyCustomerOrder(stripeFor(() => sampleSession()), eventFor('cs_test_preview_7f3a'), { fetchImpl: captureFetch(customerSent) });
  assert.equal(first.ok, true);
  assert.equal(customerSent.length, 1);
  assert.equal(customerSent[0].to[0], 'ava@valid.ca');
  assert.equal(customerSent[0].from, DEFAULT_FROM);
  assert.equal(customerSent[0].reply_to, REPLY_TO);
  assert.equal(customerSent[0].subject, message.subject);
  assert.equal(customerSent[0].text, message.text);
  const again = await notifyCustomerOrder(stripeFor(() => { throw new Error('duplicate should not retrieve'); }), eventFor('cs_test_preview_7f3a'), {
    fetchImpl: async () => { throw new Error('duplicate should not send'); }
  });
  assert.equal(again.skipped, true);
  assert.equal(again.reason, 'duplicate');
  assert.equal(customerSent.length, 1);

  clearCustomerConfirmations();
  let skippedSends = 0;
  const skipped = await notifyCustomerOrder(
    stripeFor(() => sampleSession({ id: 'cs_test_no_email', customer_details: { name: 'Ava Stone', phone: '519-555-0148' }, customer_email: '  ' })),
    eventFor('cs_test_no_email'),
    { fetchImpl: async () => { skippedSends += 1; throw new Error('should not send'); } }
  );
  assert.equal(skipped.skipped, true);
  assert.equal(skipped.reason, 'no_customer_email');
  assert.equal(skippedSends, 0);
  const skippedAgain = await notifyCustomerOrder(stripeFor(() => { throw new Error('duplicate should not retrieve'); }), eventFor('cs_test_no_email'));
  assert.equal(skippedAgain.reason, 'duplicate');

  clearCustomerConfirmations();
  const emailFallback = await notifyCustomerOrder(
    stripeFor(() => sampleSession({ id: 'cs_test_fallback', customer_details: { name: 'Ava Stone' }, customer_email: 'buyer@valid.ca' })),
    eventFor('cs_test_fallback'),
    { fetchImpl: captureFetch(customerSent) }
  );
  assert.equal(emailFallback.ok, true);
  assert.equal(customerSent[customerSent.length - 1].to[0], 'buyer@valid.ca');

  clearCustomerConfirmations();
  const failedCustomer = await notifyCustomerOrder(stripeFor(() => sampleSession({ id: 'cs_test_customer_fail' })), eventFor('cs_test_customer_fail'), {
    fetchImpl: async () => ({ ok: false, status: 500, text: async () => 'nope' })
  });
  assert.equal(failedCustomer.ok, false);
  assert.equal(ownerSent.length, 1);
  const thrown = await notifyCustomerOrder(stripeFor(() => sampleSession({ id: 'cs_test_customer_throw' })), eventFor('cs_test_customer_throw'), {
    sendMail: async () => { throw new Error('customer mailbox down'); }
  });
  assert.equal(thrown.skipped, true);
  assert.match(thrown.reason, /customer mailbox down/);
  const ownerStill = await notifyPaidOrder(stripeFor(() => sampleSession({ id: 'cs_test_owner_after' })), eventFor('cs_test_owner_after'), { fetchImpl: captureFetch(ownerSent) });
  assert.equal(ownerStill.ok, true);
  assert.equal(ownerSent.length, 2);
  assert.equal(ownerSent[1].to[0], 'josh@soteriaservices.net');
  assert.match(ownerSent[1].text, /^A Soteria order was completed\./);

  restoreEnv();
  clearNotifiedOrders();
  clearCustomerConfirmations();
  console.log('Customer confirmation checks passed.');
})().catch((error) => {
  restoreEnv();
  clearNotifiedOrders();
  clearCustomerConfirmations();
  console.error(error);
  process.exitCode = 1;
});
