const assert = require('node:assert/strict');
const fs = require('node:fs');
const structured = require('../lib/structured-data');
const { publicProducts } = require('./generate-sitemap');
const { applyProductHtml } = require('../lib/product-page-html');
const { prerenderPublicHtml } = require('../lib/prerender');

function jsonOf(html) {
  return structured.readJsonLd(html);
}

(async () => {
  const quoted = {
    id: 'quote-only',
    name: 'Quoted Kit',
    description: 'Price on request for this kit.',
    amount: 14124,
    currency: 'cad',
    price_verified: false,
    inventory_status: 'available',
    image: '/assets/placeholders/supplies.svg'
  };
  const quotedSchema = structured.productGraph(quoted);
  structured.assertProduct(quotedSchema, quoted);
  assert.equal(structured.findType(quotedSchema, 'Product').offers, undefined);

  const contact = { id: 'contact-course', name: 'Basic Life Support', description: 'A basic life support course.', amount: 9000, currency: 'cad', price_verified: true, contact_for_pricing: true, category: 'First Aid Training', training_source: 'config' };
  const contactSchema = structured.productGraph(contact);
  structured.assertProduct(contactSchema, contact);
  assert.equal(structured.findType(contactSchema, 'Product').offers, undefined);
  assert.ok(structured.findType(contactSchema, 'Course'));

  const priced = {
    id: 'sos-zoll-aed-plus',
    name: 'ZOLL AED Plus',
    description: 'An AED from ZOLL. Contact Soteria for a quotation and configuration details.',
    amount: 226500,
    currency: 'cad',
    price_verified: true,
    brand: 'Zoll',
    part_number: 'ZOLL AED PLUS',
    inventory_status: 'quote_required',
    stock_label: 'In stock',
    image: 'https://cdn.shopify.com/s/files/1/0287/5300/2571/files/8000-004007-01-01-04.jpg',
    category: 'AED Sales',
    tax_behavior: 'confirm_manually'
  };
  const pricedSchema = structured.productGraph(priced);
  structured.assertProduct(pricedSchema, priced);
  assert.equal(structured.findType(pricedSchema, 'Product').brand.name, 'Zoll');
  const philips = structured.productGraph({ ...priced, id: 'philips-aed', name: 'Philips OnSite AED', brand: 'Philips', description: 'An AED from Philips.' });
  assert.equal(structured.findType(philips, 'Product').brand.name, 'Philips');
  const offer = structured.findType(pricedSchema, 'Product').offers;
  assert.equal(offer.price, '2265.00');
  assert.equal(offer.priceCurrency, 'CAD');
  assert.equal(offer.availability, 'https://schema.org/InStock');
  assert.equal(offer.priceSpecification.valueAddedTaxIncluded, false);
  assert.equal(structured.findType(pricedSchema, 'Course'), null);

  const unknown = { ...priced, id: 'unknown-stock', stock_label: 'Availability unknown — call to order', inventory_status: 'availability_unknown' };
  assert.equal(structured.productGraph(unknown)['@graph'][0].offers.availability, 'https://schema.org/LimitedAvailability');

  const pulse = { id: 'soteria-pulse-discovery', name: 'Soteria Pulse Discovery Call', description: 'Request a Soteria Pulse discovery call.', amount: 0, currency: 'cad' };
  const pulseSchema = structured.productGraph(pulse);
  structured.assertProduct(pulseSchema, pulse);
  assert.doesNotMatch(JSON.stringify(pulseSchema), /Soteria Pulse|pulse\.soteriaservices\.net/);

  const forcedPhone = structured.homepageGraph({ telephone: '555-0100', googleBusinessProfileUrl: 'https://pulse.soteriaservices.net/', sameAs: ['https://pulse.soteriaservices.net/about'], streetAddress: '' });
  structured.assertHomepage(forcedPhone);
  const redCrossRole = 'Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.';
  const definition = 'Soteria Services provides emergency preparedness, workplace safety, professional training, AED solutions and medical services to businesses, industries, communities and organizations across Southwestern Ontario. Founded in 2017 and currently based in Wallaceburg, Ontario.';
  const homeOrg = forcedPhone['@graph'].find((node) => node['@type'] === 'Organization');
  const homeBiz = forcedPhone['@graph'].find((node) => node['@type'] === 'MedicalBusiness');
  assert.equal(homeOrg.description, definition + ' ' + redCrossRole);
  assert.equal(homeBiz.description, definition + ' ' + redCrossRole);
  assert.equal(homeOrg.foundingDate, '2017');
  assert.equal(homeBiz.foundingDate, '2017');
  assert.equal(homeOrg.founder, undefined);
  assert.equal(homeBiz.founder, undefined);
  assert.ok(homeOrg.sameAs.includes('https://www.linkedin.com/company/soteria-services'));
  assert.ok(homeBiz.sameAs.includes('https://www.facebook.com/p/Soteria-Services-61587248365823/'));
  assert.equal(homeOrg.telephone, '+1-548-378-2140');
  assert.equal(homeBiz.telephone, '+1-548-378-2140');
  assert.ok(homeBiz.areaServed.some((area) => area.name === 'southwestern Ontario'));
  assert.equal(homeOrg.memberOf, undefined);
  assert.equal(homeOrg.award, undefined);
  assert.equal(homeBiz.memberOf, undefined);
  assert.equal(homeBiz.award, undefined);
  assert.equal(JSON.stringify(forcedPhone).includes('555-0100'), false);
  assert.equal(JSON.stringify(forcedPhone).includes('+1-548-378-2140'), true);
  assert.equal(JSON.stringify(forcedPhone).includes('pulse.soteriaservices.net'), false);
  assert.equal(JSON.stringify(forcedPhone).includes('Joshua'), false);
  assert.equal(JSON.stringify(forcedPhone).includes('Chynces'), false);
  assert.doesNotMatch(JSON.stringify(forcedPhone), /founded in 2017 in Wallaceburg/i);
  assert.match(homeOrg.description, /Founded in 2017 and currently based in Wallaceburg, Ontario\./);
  assert.equal(homeOrg.foundingDate, '2017');

  const withPlace = structured.homepageGraph({ googleBusinessProfileUrl: 'https://maps.google.com/?cid=1', streetAddress: '1 Example Street', postalCode: 'N8A 1A1', sameAs: ['https://www.facebook.com/soteria'] });
  structured.assertHomepage(withPlace);
  const placed = withPlace['@graph'].find((node) => node['@type'] === 'MedicalBusiness');
  assert.equal(placed.address.streetAddress, '1 Example Street');
  assert.equal(placed.address.postalCode, 'N8A 1A1');
  assert.ok(placed.sameAs.includes('https://maps.google.com/?cid=1'));
  assert.ok(placed.sameAs.includes('https://www.facebook.com/soteria'));
  assert.equal(placed.openingHours, undefined);

  const shell = fs.readFileSync('index.html', 'utf8');
  const homeHtml = await prerenderPublicHtml(shell, '/');
  structured.assertHomepage(jsonOf(homeHtml));
  assert.match(homeHtml, /property="og:image" content="https:\/\/www\.soteriaservices\.net\/assets\/soteria-logo\.png"/);
  for (const route of ['/about', '/contact', '/privacy-policy', '/terms-of-use', '/accessibility-statement']) {
    const page = jsonOf(await prerenderPublicHtml(shell, route));
    assert.equal(page['@type'], 'WebPage', route);
    assert.notEqual(page['@type'], 'Service', route);
    assert.notEqual(page['@type'], 'Course', route);
    structured.assertNoForbidden(page, route);
  }
  const pricedHtml = applyProductHtml(shell, priced);
  assert.match(pricedHtml, /property="og:image" content="https:\/\/cdn\.shopify\.com\/s\/files\/1\/0287\/5300\/2571\/files\/8000-004007-01-01-04\.jpg"/);
  assert.equal(jsonOf(pricedHtml)['@graph'].find((node) => node['@type'] === 'Product').image, structured.shareImage(priced));
  assert.match(applyProductHtml(shell, quoted), /property="og:image" content="https:\/\/www\.soteriaservices\.net\/assets\/soteria-logo\.png"/);
  const coursesHtml = await prerenderPublicHtml(shell, '/courses');
  const coursesSchema = jsonOf(coursesHtml);
  assert.equal(coursesSchema['@type'], 'Course');
  assert.ok(Array.isArray(coursesSchema.hasPart) && coursesSchema.hasPart.length > 0);
  assert.ok(coursesSchema.hasPart.every((course) => course['@type'] === 'Course' && course.name && course.description && course.provider));
  structured.assertNoForbidden(coursesSchema, '/courses');
  const onlineHtml = await prerenderPublicHtml(shell, '/online-courses');
  const onlineSchema = jsonOf(onlineHtml);
  assert.equal(onlineSchema['@type'], 'Course');
  assert.ok(onlineSchema.hasPart.some((course) => course.provider.name === 'Canadian Red Cross'));
  const ready = jsonOf(await prerenderPublicHtml(shell, '/soteria-ready'));
  assert.equal(ready['@type'], 'Service');
  structured.assertNoForbidden(ready, '/soteria-ready');
  for (const route of ['/emergency-management', '/medical-services', '/health-safety']) {
    const schema = jsonOf(await prerenderPublicHtml(shell, route));
    const offerings = structured.SERVICE_PAGE_OFFERINGS[route];
    assert.equal(schema['@type'], undefined, route);
    assert.deepEqual(schema['@graph'].map((node) => node.name), offerings.map((item) => item.name));
    assert.ok(schema['@graph'].every((node) => node['@type'] === 'Service'));
    structured.assertNoForbidden(schema, route);
  }

  const products = await publicProducts();
  assert.equal(products.filter((product) => /sostor|emergency response technologies|^sos(?:\s+technologies)?$/i.test(String(product.brand || ''))).length, 0);
  const heartsine = products.find((product) => /\bHeartSine\b/i.test(product.name));
  assert.ok(heartsine);
  assert.equal(structured.brandName(heartsine), 'HeartSine');
  const philipsProduct = products.find((product) => product.brand === 'Philips' || product.brand === 'PHILIPS');
  assert.ok(philipsProduct);
  assert.equal(structured.brandName(philipsProduct), philipsProduct.brand);
  const prestan = products.find((product) => product.brand === 'Prestan');
  assert.ok(prestan);
  assert.equal(structured.brandName(prestan), 'Prestan');
  let offers = 0;
  let coursePages = 0;
  const stamped = applyProductHtml(shell, { id: 'kit&pack', name: 'Kit & Pack', description: 'A "quoted" kit <sample>.' });
  const parsed = jsonOf(stamped);
  assert.equal(parsed['@graph'][0].name, 'Kit & Pack');
  assert.match(stamped, /\\u003csample/);
  assert.doesNotMatch(stamped, /<script type="application\/ld\+json"[^>]*>[\s\S]*<sample>/);
  for (const product of products) {
    const schema = structured.productGraph(product);
    structured.assertProduct(schema, product);
    const html = applyProductHtml(shell, product);
    const fromHtml = jsonOf(html);
    structured.assertProduct(fromHtml, product);
    const slug = require('../lib/product-slugs').publicSlug(product);
    assert.match(html, new RegExp('rel="canonical" href="' + structured.SITE + '/products/' + slug + '"'));
    assert.doesNotMatch(html, /\/products\/sos-/);
    if (structured.showsPrice(product)) offers += 1;
    if (structured.isCourseProduct(product)) coursePages += 1;
  }
  assert.ok(offers > 0, 'expected some priced offers');
  assert.ok(coursePages > 0, 'expected course product pages');
  const vm = require('node:vm');
  const app = fs.readFileSync('app.js', 'utf8');
  const lines = app.split(/\n/);
  const bundle = [
    fs.readFileSync('config/business.js', 'utf8'),
    fs.readFileSync('lib/structured-data.js', 'utf8'),
    lines.find((line) => line.startsWith('const seo=')),
    lines.filter((line) => line.startsWith('function canonical')).join('\n'),
    lines.find((line) => line.startsWith('function productSeo(')),
    lines.find((line) => line.startsWith('function meta('))
  ].join('\n');
  const elements = {};
  function element() {
    return {
      attrs: {},
      textContent: '',
      setAttribute(key, value) { this.attrs[key] = value; },
      getAttribute(key) { return this.attrs[key] || ''; }
    };
  }
  const schemaNode = element();
  schemaNode.textContent = JSON.stringify(structured.productGraph(priced));
  elements['meta[property="og:image"]'] = element();
  elements['meta[property="og:image"]'].attrs.content = 'https://cdn.shopify.com/s/files/1/0287/5300/2571/files/8000-004007-01-01-04.jpg';
  const context = {
    SITE: structured.SITE,
    expansionSeo: {},
    absoluteUrl: (value) => new URL(value, structured.SITE + '/').href,
    brandLogo: () => '/assets/soteria-logo.svg',
    FirstAidTrainingCopy: { TITLE: 'Training', DESCRIPTION: 'Training description' },
    products: () => [],
    document: {
      title: '',
      head: { appendChild() {} },
      querySelector: (selector) => elements[selector] || element(),
      createElement: element,
      getElementById: () => schemaNode
    }
  };
  vm.createContext(context);
  vm.runInContext(bundle + '\nthis.meta = meta;', context);
  context.meta('/products/sos-zoll-aed-plus');
  assert.equal(JSON.parse(schemaNode.textContent)['@graph'][0]['@type'], 'Product');
  assert.equal(elements['meta[property="og:image"]'].attrs.content, 'https://cdn.shopify.com/s/files/1/0287/5300/2571/files/8000-004007-01-01-04.jpg');
  context.products = () => [priced];
  context.meta('/products/sos-zoll-aed-plus');
  const hydrated = JSON.parse(schemaNode.textContent);
  assert.equal(hydrated['@graph'].find((node) => node['@type'] === 'Product')['@type'], 'Product');
  assert.equal(hydrated['@type'], undefined);
  assert.equal(hydrated['@graph'].find((node) => node['@type'] === 'Product').offers.price, '2265.00');
  assert.ok(hydrated['@graph'].some((node) => node['@type'] === 'BreadcrumbList'));
  assert.equal(elements['meta[property="og:image"]'].attrs.content, structured.shareImage(priced));
  context.meta('/about');
  assert.equal(JSON.parse(schemaNode.textContent)['@type'], 'WebPage');
  context.meta('/contact');
  assert.equal(JSON.parse(schemaNode.textContent)['@type'], 'WebPage');
  context.meta('/privacy-policy');
  assert.notEqual(JSON.parse(schemaNode.textContent)['@type'], 'Service');
  console.log('Structured data checks passed for ' + products.length + ' products, ' + offers + ' offers, and ' + coursePages + ' course pages.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
