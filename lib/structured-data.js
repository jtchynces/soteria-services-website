// Browser and Node. Keep this file free of top-level requires.
var StructuredData = (function () {
  var SITE = 'https://www.soteriaservices.net';
  var LOGO = SITE + '/assets/soteria-logo.png';
  var BUSINESS_EMAIL = 'josh@soteriaservices.net';
  var RED_CROSS_RELATIONSHIP = 'Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.';
  var COMPANY_DEFINITION = 'Soteria Services provides emergency preparedness, workplace safety, professional training, AED solutions and medical services to businesses, industries, communities and organizations across Southwestern Ontario. Founded in 2017 and currently based in Wallaceburg, Ontario.';
  var ORGANIZATION_DESCRIPTION = COMPANY_DEFINITION + ' ' + RED_CROSS_RELATIONSHIP;
  var NAME_BRANDS = [
    'Cardiac Science',
    'Physio-Control',
    'Canadian Red Cross',
    'HeartSine',
    'Defibtech',
    'PRESTAN',
    'Philips',
    'Stryker',
    'Mediana',
    'Laerdal',
    'ZOLL'
  ];
  var AVAILABILITY = {
    in_stock: 'https://schema.org/InStock',
    available: 'https://schema.org/InStock',
    out_of_stock: 'https://schema.org/OutOfStock',
    unavailable: 'https://schema.org/OutOfStock',
    sold_out: 'https://schema.org/SoldOut',
    availability_unknown: 'https://schema.org/LimitedAvailability'
  };
  var AREA_SERVED = [
    { '@type': 'City', name: 'Wallaceburg', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'AdministrativeArea', name: 'Chatham-Kent', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Chatham', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Sarnia', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'AdministrativeArea', name: 'Sarnia-Lambton', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Windsor', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'AdministrativeArea', name: 'Windsor-Essex', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'London', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Dresden', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Blenheim', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Tilbury', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Ridgetown', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Point Edward', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Petrolia', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'LaSalle', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Tecumseh', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Lakeshore', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Leamington', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Kingsville', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'City', name: 'Strathroy', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } },
    { '@type': 'AdministrativeArea', name: 'southwestern Ontario', containedInPlace: { '@type': 'AdministrativeArea', name: 'Ontario', addressCountry: 'CA' } }
  ];

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function absoluteUrl(value) {
    var raw = clean(value);
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.indexOf('//') === 0) return 'https:' + raw;
    try { return new URL(raw, SITE + '/').href; } catch (error) { return ''; }
  }

  function isPulseUrl(value) {
    return /pulse\.soteriaservices\.net/i.test(String(value || ''));
  }

  function isSoteriaPulse(product) {
    var blob = [product && product.id, product && product.name, product && product.category, product && product.tag].join(' ');
    return /soteria[\s-]*pulse/i.test(blob);
  }

  var COMPANY_TELEPHONE = '+1-548-378-2140';

  function omitTelephone(value) {
    if (Array.isArray(value)) return value.map(omitTelephone);
    if (!value || typeof value !== 'object') return value;
    var out = {};
    Object.keys(value).forEach(function (key) {
      if (key === 'phone') return;
      if (key === 'telephone' && value[key] !== COMPANY_TELEPHONE) return;
      out[key] = omitTelephone(value[key]);
    });
    return out;
  }

  function stampCompanyTelephone(value) {
    if (Array.isArray(value)) {
      value.forEach(stampCompanyTelephone);
      return value;
    }
    if (!value || typeof value !== 'object') return value;
    var type = value['@type'];
    if ((type === 'Organization' || type === 'MedicalBusiness' || type === 'LocalBusiness') && (!value.name || value.name === 'Soteria Services')) {
      value.telephone = COMPANY_TELEPHONE;
    }
    Object.keys(value).forEach(function (key) {
      if (key !== 'telephone') stampCompanyTelephone(value[key]);
    });
    return value;
  }

  function finalizeSchema(value) {
    return stampCompanyTelephone(omitTelephone(value));
  }

  function sameAs(profile) {
    var urls = [];
    var defaults = [
      'https://www.linkedin.com/company/soteria-services',
      'https://www.facebook.com/p/Soteria-Services-61587248365823/'
    ];
    var source = profile && Array.isArray(profile.sameAs) ? profile.sameAs : [];
    defaults.concat(source).concat([profile && profile.googleBusinessProfileUrl]).forEach(function (value) {
      var url = absoluteUrl(value);
      if (!url || isPulseUrl(url) || urls.indexOf(url) !== -1) return;
      urls.push(url);
    });
    return urls;
  }

  function showsPrice(product) {
    if (!product || product.contact_for_pricing || isSoteriaPulse(product)) return false;
    if (product.price_verified !== true) return false;
    var amount = Number(product.amount);
    if (!Number.isInteger(amount) || amount <= 0) return false;
    return String(product.currency || 'cad').toLowerCase() === 'cad';
  }

  function priceText(cents) {
    return (Number(cents) / 100).toFixed(2);
  }

  function availabilityFor(product) {
    var label = clean(product && product.stock_label).toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
    var status = clean(product && product.inventory_status).toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
    if (/\bout of stock\b|\bunavailable\b/.test(label) || status === 'out of stock' || status === 'unavailable') {
      return 'https://schema.org/OutOfStock';
    }
    if (label === 'in stock') return 'https://schema.org/InStock';
    if (label.indexOf('unknown') !== -1 || label.indexOf('call to order') !== -1) return 'https://schema.org/LimitedAvailability';
    return AVAILABILITY[clean(product && product.inventory_status).toLowerCase()] || '';
  }

  function isRedCross(product) {
    var id = String(product && product.id || '');
    var tag = clean(product && product.tag).toLowerCase();
    return id.indexOf('crc-online-') === 0 || tag === 'canadian red cross';
  }

  function isCourseProduct(product) {
    if (!product || isSoteriaPulse(product)) return false;
    var id = String(product.id || '');
    var category = clean(product.category).toLowerCase();
    if (isRedCross(product)) return true;
    if (category === 'online courses' || category === 'first aid training') return true;
    if (id.indexOf('soteria-training-') === 0 || product.training_source) return true;
    return false;
  }

  function brandName(product) {
    var direct = clean(product && product.brand);
    if (direct && !/soteria[\s-]*pulse/i.test(direct)) return direct;
    if (isRedCross(product)) return 'Canadian Red Cross';
    var name = clean(product && product.name);
    var found = '';
    NAME_BRANDS.forEach(function (brand) {
      if (found) return;
      var pattern = new RegExp('(^|[^A-Za-z0-9])' + brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9]|$)', 'i');
      if (pattern.test(name)) found = brand;
    });
    if (found) return found;
    var id = String(product && product.id || '');
    var category = clean(product && product.category).toLowerCase();
    if (id.indexOf('soteria-training-') === 0 || product.training_source || category === 'first aid training') return 'Soteria Services';
    return '';
  }

  function slugApi() {
    if (typeof ProductSlugs !== 'undefined') return ProductSlugs;
    try { return require('./product-slugs'); } catch (error) { return null; }
  }

  function productUrl(id) {
    var api = slugApi();
    var slug = api ? api.publicSlug(id) : String(id && typeof id === 'object' ? id.id : id || '');
    return SITE + '/products/' + encodeURIComponent(slug);
  }

  function descriptionOf(product) {
    var text = clean(product && product.description);
    if (text) return text;
    return (clean(product && product.name) || 'Product') + ' from Soteria Services.';
  }

  function shareImage(product) {
    var image = absoluteUrl(product && (product.image || product.image_url));
    var placeholder = !!(product && product.image_placeholder);
    if (image && !placeholder && !/\.svg(?:$|\?)/i.test(image)) return image;
    return LOGO;
  }

  function imageOf(product) {
    return shareImage(product);
  }

  function taxIncluded(product) {
    return clean(product && product.tax_behavior).toLowerCase() === 'non_taxable';
  }

  function offerFor(product) {
    if (!showsPrice(product)) return null;
    var price = priceText(product.amount);
    var offer = {
      '@type': 'Offer',
      url: productUrl(product.id),
      priceCurrency: 'CAD',
      price: price,
      itemCondition: 'https://schema.org/NewCondition',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: price,
        priceCurrency: 'CAD',
        valueAddedTaxIncluded: taxIncluded(product)
      },
      seller: {
        '@type': 'Organization',
        name: 'Soteria Services',
        url: SITE + '/'
      }
    };
    var availability = availabilityFor(product);
    if (availability) offer.availability = availability;
    return offer;
  }

  function courseLanguage(product) {
    var language = clean(product && product.language).toLowerCase();
    if (language.indexOf('french') !== -1 && language.indexOf('english') !== -1) return ['en', 'fr'];
    if (language.indexOf('french') !== -1) return 'fr';
    if (language.indexOf('english') !== -1) return 'en';
    return 'en-CA';
  }

  function courseProvider(product) {
    if (isRedCross(product)) {
      return { '@type': 'Organization', name: 'Canadian Red Cross', url: 'https://www.redcross.ca/' };
    }
    return { '@type': 'Organization', name: 'Soteria Services', url: SITE + '/' };
  }

  function courseNode(product) {
    var node = {
      '@type': 'Course',
      '@id': productUrl(product.id) + '#course',
      name: clean(product.name) || 'Course',
      description: descriptionOf(product),
      url: productUrl(product.id),
      provider: courseProvider(product),
      inLanguage: courseLanguage(product)
    };
    var offer = offerFor(product);
    if (offer) node.offers = offer;
    return node;
  }

  function sectionCrumb(product) {
    if (isRedCross(product) || clean(product && product.category).toLowerCase() === 'online courses') {
      return { name: 'Online Courses', item: SITE + '/online-courses' };
    }
    if (isCourseProduct(product)) return { name: 'Training', item: SITE + '/courses' };
    return { name: 'Shop', item: SITE + '/shop' };
  }

  function breadcrumb(product) {
    var crumbs = [
      { name: 'Home', item: SITE + '/' },
      sectionCrumb(product),
      { name: clean(product.name) || 'Product', item: productUrl(product.id) }
    ];
    return {
      '@type': 'BreadcrumbList',
      '@id': productUrl(product.id) + '#breadcrumb',
      itemListElement: crumbs.map(function (crumb, index) {
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: crumb.item
        };
      })
    };
  }

  function productNode(product) {
    var url = productUrl(product.id);
    var node = {
      '@type': 'Product',
      '@id': url + '#product',
      name: clean(product.name) || 'Product',
      description: descriptionOf(product),
      image: imageOf(product),
      url: url
    };
    var brand = brandName(product);
    if (brand) node.brand = { '@type': 'Brand', name: brand };
    var sku = clean(product.sku || product.part_number);
    if (sku) node.sku = sku;
    if (clean(product.category)) node.category = clean(product.category);
    var offer = offerFor(product);
    if (offer) node.offers = offer;
    return node;
  }

  function productGraph(product) {
    if (!product || isSoteriaPulse(product)) {
      return finalizeSchema({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Soteria Ready',
        url: SITE + '/soteria-ready',
        isPartOf: { '@id': SITE + '/#website' }
      });
    }
    var graph = [productNode(product), breadcrumb(product)];
    if (isCourseProduct(product)) graph.push(courseNode(product));
    return finalizeSchema({ '@context': 'https://schema.org', '@graph': graph });
  }

  function addressFor(profile) {
    var address = {
      '@type': 'PostalAddress',
      addressLocality: 'Wallaceburg',
      addressRegion: 'ON',
      addressCountry: 'CA'
    };
    var street = clean(profile && profile.streetAddress);
    var postal = clean(profile && profile.postalCode);
    if (street) address.streetAddress = street;
    if (postal) address.postalCode = postal;
    return address;
  }

  function homepageGraph(profile) {
    var links = sameAs(profile);
    var organization = {
      '@type': 'Organization',
      '@id': SITE + '/#organization',
      name: 'Soteria Services',
      url: SITE + '/',
      description: ORGANIZATION_DESCRIPTION,
      foundingDate: '2017',
      email: BUSINESS_EMAIL,
      logo: {
        '@type': 'ImageObject',
        '@id': SITE + '/#logo',
        url: LOGO,
        contentUrl: LOGO
      },
      slogan: 'Prepared Today. Protected Tomorrow.',
      areaServed: AREA_SERVED
    };
    var business = {
      '@type': 'MedicalBusiness',
      '@id': SITE + '/#business',
      name: 'Soteria Services',
      url: SITE + '/',
      description: ORGANIZATION_DESCRIPTION,
      foundingDate: '2017',
      email: BUSINESS_EMAIL,
      logo: LOGO,
      image: LOGO,
      slogan: 'Prepared Today. Protected Tomorrow.',
      address: addressFor(profile),
      areaServed: AREA_SERVED,
      parentOrganization: { '@id': SITE + '/#organization' }
    };
    if (links.length) {
      organization.sameAs = links;
      business.sameAs = links;
    }
    return finalizeSchema({
      '@context': 'https://schema.org',
      '@graph': [
        organization,
        business,
        {
          '@type': 'WebSite',
          '@id': SITE + '/#website',
          name: 'Soteria Services',
          url: SITE + '/',
          inLanguage: 'en-CA',
          publisher: { '@id': SITE + '/#organization' }
        }
      ]
    });
  }

  function courseParts(route, products) {
    return (Array.isArray(products) ? products : []).filter(function (product) {
      if (!product || product.enabled === false || product.training_suppressed || !isCourseProduct(product)) return false;
      var category = clean(product.category).toLowerCase();
      if (route === '/online-courses') return category === 'online courses' || isRedCross(product);
      if (route === '/courses') return category === 'first aid training';
      return false;
    }).sort(function (a, b) {
      return clean(a.name) < clean(b.name) ? -1 : clean(a.name) > clean(b.name) ? 1 : 0;
    }).map(courseNode);
  }

  function coursePageSchema(route, context) {
    var area = route === '/courses'
      ? ['Lambton County', 'Chatham-Kent', 'Essex County', 'Ontario']
      : 'Ontario';
    var schema = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: clean(context.serviceType) || 'Soteria Services training',
      description: clean(context.description) || 'Training from Soteria Services.',
      url: context.url,
      provider: {
        '@type': 'LocalBusiness',
        name: 'Soteria Services',
        url: SITE,
        description: RED_CROSS_RELATIONSHIP,
        logo: LOGO,
        email: BUSINESS_EMAIL,
        areaServed: area
      }
    };
    var parts = courseParts(route, context.products);
    if (parts.length) schema.hasPart = parts;
    return finalizeSchema(schema);
  }

  var WEB_PAGE_ROUTES = {
    '/about': true,
    '/contact': true,
    '/privacy-policy': true,
    '/terms-of-use': true,
    '/accessibility-statement': true
  };

  function webPageSchema(context) {
    var name = clean(context.serviceType) || 'Soteria Services';
    var description = clean(context.description);
    if (/soteria[\s-]*pulse/i.test(name)) name = 'Soteria Services';
    if (/soteria[\s-]*pulse/i.test(description)) description = description.replace(/soteria[\s-]*pulse/ig, 'Soteria Ready');
    return finalizeSchema({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: name,
      description: description,
      url: context.url,
      isPartOf: { '@id': SITE + '/#website' },
      about: { '@id': SITE + '/#organization' }
    });
  }

  var SERVICE_PAGE_OFFERINGS = {
    '/emergency-management': [
      { name: 'Planning and assessment', description: 'HIRA (Hazard Identification and Risk Assessment) and emergency response plans for the site.' },
      { name: 'Exercises and improvement', description: 'Tabletop and functional exercises, after-action reviews, and improvement planning.' },
      { name: 'Emergency operations', description: 'Standard operating procedures and standard operating guidelines for Emergency Operations Centres, and practical business continuity plans so organizations can keep operating during and after a disruption.' },
      { name: 'IMS and EM training', description: 'IMS and EM training so staff are prepared for emergencies and how to manage them. Official course delivery is subject to the required authorization and permissions.' }
    ],
    '/medical-services': [
      { name: 'Event coverage', description: 'Event first aid coverage, medical standby, incident documentation, AED availability, first aid station setup, planning, and post-event summaries.' },
      { name: 'Remote medical coverage', description: 'On-site medical coverage for remote workplaces and camps, such as remote mines and remote work sites. Availability and scope are confirmed after the request.' }
    ],
    '/health-safety': [
      { name: 'Workplace training', description: 'Workplace training in WHMIS, transportation of dangerous goods, PPE, fire safety, lockout/tagout, and confined space awareness.' },
      { name: 'Training needs', description: 'Training needs assessments, workplace emergency procedures, and practical safety program support.' },
      { name: 'Equipment and readiness', description: 'AED program development, first aid supplies, and compliance support.' }
    ]
  };

  function serviceProvider() {
    return {
      '@type': 'Organization',
      '@id': SITE + '/#organization',
      name: 'Soteria Services',
      url: SITE + '/'
    };
  }

  function serviceSchema(context) {
    var name = clean(context.serviceType) || 'Soteria Services';
    if (/soteria[\s-]*pulse/i.test(name)) name = 'Soteria Ready';
    var description = clean(context.description);
    if (/soteria[\s-]*pulse/i.test(description)) description = description.replace(/soteria[\s-]*pulse/ig, 'Soteria Ready');
    return finalizeSchema({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: name,
      description: description,
      url: context.url,
      serviceType: name,
      areaServed: context.areaServed || 'Ontario',
      provider: serviceProvider()
    });
  }

  function serviceOfferingsSchema(route, context) {
    var offerings = SERVICE_PAGE_OFFERINGS[route] || [];
    return finalizeSchema({
      '@context': 'https://schema.org',
      '@graph': offerings.map(function (item) {
        return {
          '@type': 'Service',
          name: item.name,
          description: item.description,
          url: context.url,
          serviceType: item.name,
          areaServed: context.areaServed || 'Ontario',
          provider: serviceProvider()
        };
      })
    });
  }

  function pageSchema(route, context) {
    var path = String(route || '/');
    var ctx = context || {};
    var products = Array.isArray(ctx.products) ? ctx.products : [];
    if (path === '/' || path === '') return homepageGraph(ctx.profile);
    if (path === '/courses' || path === '/online-courses' || path === '/corporate-training') return coursePageSchema(path, ctx);
    if (WEB_PAGE_ROUTES[path]) return webPageSchema(ctx);
    if (SERVICE_PAGE_OFFERINGS[path]) return serviceOfferingsSchema(path, ctx);
    if (path.indexOf('/products/') === 0) {
      var id = '';
      try { id = decodeURIComponent(path.slice('/products/'.length)); } catch (error) { id = ''; }
      var product = null;
      var slugs = slugApi();
      if (slugs) product = slugs.findProduct(products, id);
      if (!product) {
        products.forEach(function (item) {
          if (!product && item && item.id === id && item.enabled !== false) product = item;
        });
      }
      if (product) return productGraph(product);
      return null;
    }
    return serviceSchema(ctx);
  }

  function embedJsonLd(html, data) {
    var json = JSON.stringify(finalizeSchema(data)).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    var pattern = /<script type="application\/ld\+json" id="schema-json">[\s\S]*?<\/script>/;
    if (!pattern.test(String(html))) throw new Error('HTML is missing the schema-json script.');
    return String(html).replace(pattern, '<script type="application/ld+json" id="schema-json">' + json + '</script>');
  }

  function readJsonLd(html) {
    var match = String(html).match(/<script type="application\/ld\+json" id="schema-json">([\s\S]*?)<\/script>/);
    if (!match || !clean(match[1])) throw new Error('HTML is missing JSON-LD.');
    return JSON.parse(match[1]);
  }

  function collectKey(value, keyName, found) {
    if (Array.isArray(value)) {
      value.forEach(function (item) { collectKey(item, keyName, found); });
      return;
    }
    if (!value || typeof value !== 'object') return;
    Object.keys(value).forEach(function (key) {
      if (key === keyName) found.push(value[key]);
      else collectKey(value[key], keyName, found);
    });
  }

  function assertNoForbidden(schema, label) {
    var json = JSON.stringify(schema);
    var telephones = [];
    var phones = [];
    collectKey(schema, 'telephone', telephones);
    collectKey(schema, 'phone', phones);
    if (phones.length) throw new Error((label || 'JSON-LD') + ' must not include a phone property.');
    telephones.forEach(function (phone) {
      if (phone !== COMPANY_TELEPHONE) throw new Error((label || 'JSON-LD') + ' telephone must be ' + COMPANY_TELEPHONE + '.');
    });
    if (/soteria[\s-]*pulse/i.test(json)) throw new Error((label || 'JSON-LD') + ' must not mention Soteria Pulse.');
    if (/pulse\.soteriaservices\.net/i.test(json)) throw new Error((label || 'JSON-LD') + ' must not link to Soteria Pulse.');
    if (/Joshua|Chynces/i.test(json)) throw new Error((label || 'JSON-LD') + ' must not include a personal name.');
    if (/"founder"\s*:/.test(json) || /"@type":"Person"/.test(json)) throw new Error((label || 'JSON-LD') + ' must not include a founder or Person.');
    if (/founded in 2017 in Wallaceburg/i.test(json)) throw new Error((label || 'JSON-LD') + ' must not state a founding location.');
  }

  function graphNodes(schema) {
    if (schema && Array.isArray(schema['@graph'])) return schema['@graph'];
    return schema ? [schema] : [];
  }

  function findType(schema, type) {
    var found = null;
    graphNodes(schema).forEach(function (node) {
      if (!found && node && node['@type'] === type) found = node;
    });
    return found;
  }

  function assertHomepage(schema) {
    assertNoForbidden(schema, 'Homepage JSON-LD');
    if (!schema || schema['@context'] !== 'https://schema.org' || !Array.isArray(schema['@graph'])) {
      throw new Error('Homepage JSON-LD must be a schema.org @graph.');
    }
    var organization = findType(schema, 'Organization');
    var business = findType(schema, 'MedicalBusiness');
    var website = findType(schema, 'WebSite');
    if (!organization) throw new Error('Homepage JSON-LD must include Organization.');
    if (!business) throw new Error('Homepage JSON-LD must include MedicalBusiness.');
    if (!website) throw new Error('Homepage JSON-LD must include WebSite.');
    if (organization.email !== BUSINESS_EMAIL || business.email !== BUSINESS_EMAIL) {
      throw new Error('Homepage JSON-LD email must be ' + BUSINESS_EMAIL + '.');
    }
    if (organization.description !== ORGANIZATION_DESCRIPTION || business.description !== ORGANIZATION_DESCRIPTION) {
      throw new Error('Homepage JSON-LD description must be the company definition followed by the Red Cross relationship.');
    }
    if (organization.foundingDate !== '2017' || business.foundingDate !== '2017') {
      throw new Error('Homepage JSON-LD foundingDate must be 2017.');
    }
    if (organization.founder || business.founder) {
      throw new Error('Homepage JSON-LD must not include a founder.');
    }
    if (organization.telephone !== COMPANY_TELEPHONE || business.telephone !== COMPANY_TELEPHONE) {
      throw new Error('Homepage JSON-LD telephone must be ' + COMPANY_TELEPHONE + '.');
    }
    if (business.openingHours || business.openingHoursSpecification) {
      throw new Error('Homepage JSON-LD must not invent opening hours.');
    }
    var address = business.address || {};
    if (address.addressLocality !== 'Wallaceburg' || address.addressRegion !== 'ON' || address.addressCountry !== 'CA') {
      throw new Error('Homepage JSON-LD address must be Wallaceburg, ON, CA.');
    }
    var names = (business.areaServed || []).map(function (area) { return area && area.name || area; });
    ['Wallaceburg', 'Chatham-Kent', 'Sarnia', 'Windsor', 'London', 'southwestern Ontario'].forEach(function (name) {
      if (names.indexOf(name) === -1) throw new Error('Homepage JSON-LD areaServed is missing ' + name + '.');
    });
    var sameAs = (organization.sameAs || []).concat(business.sameAs || []);
    ['https://www.linkedin.com/company/soteria-services', 'https://www.facebook.com/p/Soteria-Services-61587248365823/'].forEach(function (url) {
      if (sameAs.indexOf(url) === -1) throw new Error('Homepage JSON-LD sameAs is missing ' + url + '.');
    });
    [organization.logo && (organization.logo.url || organization.logo), business.logo, business.image, website.url].forEach(function (value) {
      if (!/^https:\/\/www\.soteriaservices\.net\//.test(String(value || ''))) {
        throw new Error('Homepage JSON-LD logo, image, and WebSite url must be absolute.');
      }
    });
    (organization.sameAs || []).concat(business.sameAs || []).forEach(function (url) {
      if (!/^https?:\/\//.test(url) || isPulseUrl(url)) throw new Error('Homepage sameAs has an invalid URL.');
    });
  }

  function assertProduct(schema, product) {
    var label = 'Product ' + (product && product.id);
    assertNoForbidden(schema, label);
    if (isSoteriaPulse(product)) {
      if (findType(schema, 'Product') || findType(schema, 'Offer')) throw new Error(label + ' must not be a Product or Offer.');
      return;
    }
    var node = findType(schema, 'Product');
    if (!node) throw new Error(label + ' is missing Product.');
    if (!clean(node.name) || !clean(node.description)) throw new Error(label + ' needs a name and description.');
    var image = Array.isArray(node.image) ? node.image[0] : node.image;
    if (!/^https?:\/\//.test(String(image || ''))) throw new Error(label + ' image must be an absolute URL.');
    var brand = brandName(product);
    if (brand && (!node.brand || node.brand.name !== brand)) throw new Error(label + ' brand must be ' + brand + '.');
    if (!brand && node.brand) throw new Error(label + ' must not invent a brand.');
    var sku = clean(product.sku || product.part_number);
    if (sku && node.sku !== sku) throw new Error(label + ' sku must be the catalogue part number.');
    if (!sku && node.sku) throw new Error(label + ' must not invent a sku.');
    var offer = node.offers;
    if (!showsPrice(product)) {
      if (offer) throw new Error(label + ' must not include an offer when the page does not show a price.');
    } else {
      if (!offer || offer.priceCurrency !== 'CAD') throw new Error(label + ' offer must use CAD.');
      if (offer.price !== priceText(product.amount)) throw new Error(label + ' offer price must be the catalogue dollars.');
      if (String(offer.price) === String(product.amount)) throw new Error(label + ' offer price must not be cents.');
      if (offer.url !== productUrl(product.id)) throw new Error(label + ' offer url must be the product url.');
      if (offer.itemCondition !== 'https://schema.org/NewCondition') throw new Error(label + ' offer needs itemCondition.');
      var availability = availabilityFor(product);
      if (availability && offer.availability !== availability) throw new Error(label + ' availability does not match stock.');
      if (!availability && offer.availability) throw new Error(label + ' must not invent availability.');
    }
    var crumbs = findType(schema, 'BreadcrumbList');
    if (!crumbs || !Array.isArray(crumbs.itemListElement) || crumbs.itemListElement.length < 2) {
      throw new Error(label + ' needs a BreadcrumbList.');
    }
    crumbs.itemListElement.forEach(function (crumb, index) {
      if (crumb.position !== index + 1 || !crumb.name || !/^https?:\/\//.test(crumb.item)) {
        throw new Error(label + ' breadcrumb is incomplete.');
      }
    });
    var course = findType(schema, 'Course');
    if (isCourseProduct(product)) {
      if (!course || !clean(course.name) || !clean(course.description) || !course.provider) {
        throw new Error(label + ' needs Course schema.');
      }
    } else if (course) {
      throw new Error(label + ' must not be marked as a Course.');
    }
  }

  return {
    SITE: SITE,
    BUSINESS_EMAIL: BUSINESS_EMAIL,
    showsPrice: showsPrice,
    availabilityFor: availabilityFor,
    brandName: brandName,
    isCourseProduct: isCourseProduct,
    isSoteriaPulse: isSoteriaPulse,
    productGraph: productGraph,
    homepageGraph: homepageGraph,
    shareImage: shareImage,
    pageSchema: pageSchema,
    SERVICE_PAGE_OFFERINGS: SERVICE_PAGE_OFFERINGS,
    embedJsonLd: embedJsonLd,
    readJsonLd: readJsonLd,
    assertNoForbidden: assertNoForbidden,
    assertHomepage: assertHomepage,
    assertProduct: assertProduct,
    findType: findType
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = StructuredData;
