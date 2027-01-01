const expansionSeo = {
  '/medical-services': ['Medical Services in Chatham-Kent and Southwestern Ontario | Soteria Services', 'Plan event medical coverage and on-site medical coverage for remote workplaces and camps with Soteria Services in Wallaceburg, Chatham-Kent, and Southwestern Ontario.'],
  '/remote-medical-services': ['Remote & Industrial Medical Services | Soteria Services', 'Explore remote medical coverage, rotational staffing inquiries and response planning for industrial and northern sites.'],
  '/emergency-management': ['Emergency Management in Wallaceburg and Southwestern Ontario | Soteria Services', 'HIRA, emergency response plans, exercises, EOC procedures, business continuity, and IMS and EM training from Soteria Services in Wallaceburg, Chatham-Kent, and Southwestern Ontario.'],
  '/health-safety': ['Workplace Health and Safety in Wallaceburg, Chatham-Kent | Soteria Services', 'Close workforce training gaps with WHMIS, TDG, PPE and workplace readiness support from Soteria Services in Wallaceburg and Southwestern Ontario.'],
  '/corporate-training': ['Corporate First Aid & CPR Training in Southwestern Ontario | Soteria Services', 'Request workplace first aid, CPR and AED training for your organization in Wallaceburg, Chatham-Kent, Sarnia, Windsor, London and southwestern Ontario.'],
  '/medical-coverage-request': ['Request Medical Coverage | Soteria Services', 'Request event or remote medical coverage for your organization.'],
  '/about': ['About Soteria Services | Wallaceburg, Ontario', 'Founded in 2017 and currently based in Wallaceburg, Ontario. Soteria Services is a Canadian emergency preparedness, health and safety, and training company. We help organizations protect their people through practical training, equipment, and planning.'],
  '/shop': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse available AEDs, first aid equipment and workplace safety products.'],
  '/shop-equipment': ['Shop AEDs and First Aid Equipment | Soteria Services', 'Browse available AEDs, first aid equipment and workplace safety products.'],
  '/soteria-ready': ['Soteria Ready AED Programs in Wallaceburg & Southwestern Ontario | Soteria Services', 'Soteria Ready tracks AED pad and battery expiry dates, with inspection and preparedness review packages for workplaces in Wallaceburg, Chatham-Kent and southwestern Ontario.'],
  '/online-courses': ['Online First Aid and Safety Courses | Soteria Services', 'Canadian Red Cross online first aid and safety courses offered by Soteria Services in Wallaceburg, Ontario, with enrollment and refund details in one place.']
};
if (typeof FirstAidTrainingCopy !== 'undefined') {
  expansionSeo['/courses'] = [FirstAidTrainingCopy.TITLE, FirstAidTrainingCopy.DESCRIPTION];
}
if (typeof LocalSeoPages !== 'undefined' && LocalSeoPages.seo) {
  Object.assign(expansionSeo, LocalSeoPages.seo());
}

function trustStripMarkup() {
  if (typeof TrustStrip === 'undefined' || !TrustStrip || typeof TrustStrip.html !== 'function') return '';
  return TrustStrip.html();
}

function expansionPage(title, summary, sections, cta, href) {
  return hero(esc(title), esc(summary), 'Contact Us') + '<section class="section"><div class="grid two">' + sections.map(section => '<article><h2>' + esc(section[0]) + '</h2><p>' + esc(section[1]) + '</p></article>').join('') + '</div><div class="actions"><a class="btn" href="' + href + '" data-link>' + esc(cta) + '</a></div></section>';
}

function quoteTurnstileMarkup() {
  const settings = typeof siteSettings === 'undefined' ? null : siteSettings;
  const key = settings && settings.turnstileSiteKey ? String(settings.turnstileSiteKey).trim() : '';
  if (!key) return '';
  const safe = typeof esc === 'function' ? esc(key) : String(key).replace(/[&<>"']/g, '');
  if (typeof document !== 'undefined' && document.head && typeof document.createElement === 'function' && typeof document.getElementById === 'function' && !document.getElementById('cf-turnstile-script')) {
    const script = document.createElement('script');
    script.id = 'cf-turnstile-script';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
  return '<div class="cf-turnstile" data-sitekey="' + safe + '"></div>';
}

function quoteGuardMarkup(id) {
  return '<div class="quote-hp" aria-hidden="true"><label for="' + id + '">Website</label><input id="' + id + '" name="company_website" type="text" tabindex="-1" autocomplete="off" value=""></div><input type="hidden" name="formRenderedAt" value="' + Date.now() + '">' + quoteTurnstileMarkup();
}

function quoteGuardBody(source) {
  const read = source && typeof source.get === 'function' ? (key) => source.get(key) : (key) => (source ? source[key] : '');
  const body = {};
  const website = read('company_website');
  const rendered = read('formRenderedAt');
  const token = read('cf-turnstile-response') || read('turnstileToken');
  if (website) body.company_website = website;
  if (rendered) body.formRenderedAt = rendered;
  if (token) body.turnstileToken = token;
  return body;
}

function businessInquiry(kind) {
  const medical = kind === 'medical';
  const fields = medical
    ? [['project','Project or event name'],['location','Location'],['dates','Dates'],['participants','Number of participants or workers'],['operations','Nature of operations and medical risks'],['hours','Coverage hours and staffing requirements'],['qualifications','Required medical qualifications'],['infrastructure','Existing medical infrastructure and evacuation arrangements']]
    : [['location','Training location'],['course','Requested course'],['participants','Number of participants'],['dates','Preferred dates'],['renewal','Certification renewal deadlines'],['requirements','Additional training requirements']];
  const serviceType = medical ? '<div class="field"><label for="business-serviceType">Service type</label><select id="business-serviceType" name="serviceType"><option>Event Medical</option><option>Remote Medical</option></select></div>' : '';
  return hero(medical?'Request Medical Coverage':'Corporate First Aid Training for Workplaces', medical?'Tell us about your event or worksite.':'Plan workplace first aid, CPR and AED training for your team in Wallaceburg, Chatham-Kent and southwestern Ontario.', 'Contact Us') + (medical?'':trustStripMarkup()) + '<section class="section"><form id="business-inquiry" class="card" data-kind="'+kind+'">' + quoteGuardMarkup('business-website') + '<div class="form-grid"><div class="field"><label for="business-name">Contact name</label><input id="business-name" name="name" required></div><div class="field"><label for="business-org">Organization</label><input id="business-org" name="organization" required></div><div class="field"><label for="business-email">Email</label><input id="business-email" type="email" name="email" required></div><div class="field"><label for="business-phone">Phone</label><input id="business-phone" type="tel" name="phone" required></div>' + serviceType + fields.map(([name,label])=>'<div class="field"><label for="business-'+name+'">'+label+'</label><input id="business-'+name+'" name="'+name+'"></div>').join('') + '</div><div class="actions"><button class="btn" type="submit">Submit Inquiry</button></div><div id="business-inquiry-message" role="status"></div></form></section>';
}

function equipmentCategory(category) { return CatalogueSections.isEquipmentCategory(category); }
function publicShopProduct(product) {
  if (!product || product.enabled === false) return false;
  if (CatalogueSections.isInternalNonProduct(product)) return false;
  if (/pulse/i.test([product.name, product.category, product.id].join(' '))) return false;
  if (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product) || CatalogueSections.isTrainingProduct(product)) return false;
  if (isCourseOrService(product)) return false;
  return CatalogueSections.isEquipmentProduct(product) || CatalogueSections.isAedPageProduct(product);
}
function categoryAnchor(label) {
  return 'cat-' + String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
function shopCategorySlug(product) {
  if (typeof CatalogueSections !== 'undefined' && CatalogueSections.shopSlugForCategory) {
    return CatalogueSections.shopSlugForCategory(product && product.category);
  }
  return String(product && product.category || '').trim().toLowerCase();
}
function shopCategoryLabels(inventory) {
  const present = new Set((inventory || []).map((product) => shopCategorySlug(product)).filter(Boolean));
  const labels = [];
  const catalog = (typeof CatalogueSections !== 'undefined' && CatalogueSections.shopCategories) || [];
  for (const item of catalog) {
    if (present.has(item.slug)) labels.push(item.label);
  }
  return labels;
}
const SHOP_PAGE_SIZE = 48;
let shopResultPage = 1;
function shopCategoryName(product) {
  return String(product && product.category || '').trim().toLowerCase();
}
function isPrestanTrainingProduct(product) {
  const slug = shopCategorySlug(product);
  if (slug === 'cpr-manikins' || slug === 'aed-trainers' || slug === 'training-supplies' || slug === 'replacement-parts') return true;
  if (/^prestan\b/i.test(shopCategoryName(product))) return true;
  return isTrainingManikinProduct(product);
}
function isTrainingManikinProduct(product) {
  const category = shopCategoryName(product);
  const slug = shopCategorySlug(product);
  if (slug !== 'cpr-manikins' && slug !== 'replacement-parts' && category !== 'manikins & supplies' && category !== 'cpr prompt') return false;
  const name = String(product && product.name || '');
  if (/skeleton/i.test(name)) return false;
  return /manikin|cpr prompt|little anne|actar/i.test([name, product && product.description, product && product.category].join(' '));
}
function isShopAedProduct(product) {
  const slug = shopCategorySlug(product);
  return slug === 'aeds' || slug === 'aed-pads-batteries' || slug === 'aed-cabinets-accessories' || ['aed devices', 'aed sales', 'aed pads & batteries', 'aed accessories', 'physio aed', 'stryker'].includes(shopCategoryName(product));
}
function isMenuAedProduct(product) {
  if (typeof CatalogueSections !== 'undefined' && CatalogueSections.isAedDeviceProduct) return CatalogueSections.isAedDeviceProduct(product);
  return ['aeds', 'aed devices', 'aed sales', 'physio aed', 'stryker'].includes(shopCategoryName(product));
}
function isFirstAidKitProduct(product) {
  const slug = shopCategorySlug(product);
  const category = shopCategoryName(product);
  return slug === 'first-aid-kits-refills' || category === 'first aid kits' || category === 'first aid kits & refills';
}
function isCourseOrService(product) {
  if (typeof CatalogueSections !== 'undefined' && (CatalogueSections.isSupplierTrainingCourse(product) || CatalogueSections.isRedCrossCourse(product) || CatalogueSections.isTrainingProduct(product))) return true;
  const category = shopCategoryName(product);
  if (category === 'training courses' || category === 'first aid training' || category === 'online courses') return true;
  if (/soteria ready|event medical|consulting/.test(category)) return true;
  const name = String(product && product.name || '').trim();
  const description = String(product && product.description || '').trim();
  if (!description || description === name) return /\b(course|training program|first aid training|cpr training|recertification)\b/i.test(name);
  return false;
}
function isOtherSupply(product) {
  if (!publicShopProduct(product)) return false;
  if (isShopAedProduct(product) || isFirstAidKitProduct(product) || isPrestanTrainingProduct(product) || isCourseOrService(product)) return false;
  return true;
}
const SHOP_GROUPS = {
  aeds: { id: 'aeds', heading: 'AEDs', summary: 'AED devices and packages.', slug: 'aeds' },
  'aed-accessories': { id: 'aed-accessories', heading: 'AED Pads & Batteries', summary: 'AED pads, batteries, and accessories.', slug: 'aed-pads-batteries' },
  prestan: { id: 'prestan', heading: 'CPR Manikins', summary: 'CPR manikins, trainers, and training supplies.', slug: 'cpr-manikins' },
  supplies: { id: 'supplies', heading: 'Other Supplies', summary: 'First aid and workplace safety supplies.', slug: '' }
};
function shopGroup(search) {
  const id = String(new URLSearchParams(search || '').get('group') || '').trim().toLowerCase();
  return SHOP_GROUPS[id] || null;
}
function shopRequestedSlug(search) {
  const params = new URLSearchParams(search || '');
  const category = String(params.get('category') || '').trim();
  if (category && typeof CatalogueSections !== 'undefined' && CatalogueSections.shopSlugForCategory) {
    const slug = CatalogueSections.shopSlugForCategory(category);
    if (slug && slug !== 'other-safety-supplies') return slug;
  }
  const group = shopGroup(search);
  if (group && group.slug) return group.slug;
  return '';
}
const shopDefaultHeading = { title: 'Shop Equipment', summary: 'Explore available AEDs, supplies and safety equipment.' };
function shopViewHeading(category, group) {
  const slug = typeof CatalogueSections !== 'undefined' && CatalogueSections.shopSlugForCategory ? CatalogueSections.shopSlugForCategory(category) : '';
  const item = slug && CatalogueSections.shopCategoryBySlug ? CatalogueSections.shopCategoryBySlug(slug) : null;
  if (item) return { title: item.label, summary: item.label === 'AEDs' ? 'AED devices and packages.' : 'Browse ' + item.label.toLowerCase() + '.' };
  if (!category && group) return { title: group.heading, summary: group.summary };
  return shopDefaultHeading;
}
function syncShopHeading(category, group) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const view = shopViewHeading(category, group);
  const title = document.querySelector('#app h1');
  if (title) {
    title.textContent = view.title;
    const summary = title.nextElementSibling;
    if (summary && String(summary.tagName || '').toUpperCase() === 'P') summary.textContent = view.summary;
  }
  if (typeof document.title === 'string') document.title = (view.title === 'Shop Equipment' ? 'Shop AEDs and First Aid Equipment' : view.title) + ' | Soteria Services';
}
function markShopCanonical(slug) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const href = slug ? 'https://www.soteriaservices.net/shop?category=' + encodeURIComponent(slug) : 'https://www.soteriaservices.net/shop';
  const link = document.querySelector('link[rel="canonical"]');
  if (link && link.setAttribute) link.setAttribute('href', href);
  const og = document.querySelector('meta[property="og:url"]');
  if (og && og.setAttribute) og.setAttribute('content', href);
}
function markShopGroupCanonical(group) {
  markShopCanonical(group && group.slug ? group.slug : '');
  if (group) syncShopHeading('', group);
}
function shopBrandName(product) {
  const brand = String(product && product.brand || '').trim();
  if (brand) return brand;
  const name = String(product && product.name || '');
  const known = ['Prestan', 'ZOLL', 'Philips', 'Defibtech', 'Mediana', 'Stryker', 'HeartSine', 'Cardiac Science', 'Water-Jel', 'Laerdal', 'Physio-Control'];
  for (const item of known) {
    if (new RegExp('\\b' + item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(name)) return item === 'ZOLL' ? 'ZOLL' : item;
  }
  return '';
}
function shopBrandLabels(inventory) {
  const labels = new Map();
  for (const product of inventory || []) {
    const brand = shopBrandName(product);
    if (!brand) continue;
    const key = brand.toLowerCase();
    if (!labels.has(key)) labels.set(key, brand);
  }
  return [...labels.values()].sort((a, b) => a.localeCompare(b, 'en'));
}
function shopProductCard(product, inventory) {
  const variantsApi = typeof AedVariants !== 'undefined' ? AedVariants : null;
  const group = variantsApi && variantsApi.groupFor(product);
  if (!group) return productCard(product);
  const variants = variantsApi.variantsFor(product, inventory || products());
  const selected = variants.find((item) => item.id === product.id) || product;
  const listing = variantsApi.listingName(selected);
  const image = '<a href="' + productPath(selected) + '" data-link>' + productImage(selected) + '</a>';
  return '<article class="card service-card aed-variant-card" data-aed-group="' + esc(group.id) + '">' + image + '<div><span class="pill">' + esc(selected.category) + '</span><h3><a href="' + productPath(selected) + '" data-link data-aed-variant-link>' + esc(listing) + '</a></h3>' + variantsApi.selectorMarkup(selected, variants, esc) + '<div data-aed-variant-body>' + (typeof productFacts === 'function' ? productFacts(selected) : '') + productDescription(selected, true) + productPriceMarkup(selected) + availabilityMarkup(selected, true) + '</div><p class="aed-pads-link"><a href="' + esc(variantsApi.padsHref(selected)) + '" data-link>Pads & batteries for this AED</a></p></div><label class="quote-quantity">Quantity <input type="number" min="1" max="99" value="1" data-quote-card-quantity aria-label="Quantity for ' + esc(selected.name) + '"></label><div class="actions" data-aed-variant-action>' + productAction(selected) + '</div></article>';
}
function shopResultSections(items, inventory) {
  const groups = new Map();
  for (const product of items) {
    const label = String(product.category || 'Other').trim() || 'Other';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(product);
  }
  return [...groups.entries()].map(([label, groupItems]) => '<section class="shop-category" id="' + esc(categoryAnchor(label)) + '"><h2><a href="#' + esc(categoryAnchor(label)) + '">' + esc(label) + '</a></h2><div class="grid three">' + groupItems.map((product) => shopProductCard(product, inventory)).join('') + '</div></section>').join('');
}
function shopMatchesQuery(product, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;
  return [product.name, product.brand, product.part_number, product.model].some((value) => String(value || '').toLowerCase().includes(q));
}
function shopFilteredProducts(inventory, query, category, brand, group) {
  const selectedSlug = typeof CatalogueSections !== 'undefined' && CatalogueSections.shopSlugForCategory ? CatalogueSections.shopSlugForCategory(category) : '';
  const selectedLabel = String(category || '').trim().toLowerCase();
  const brandKey = String(brand || '').trim().toLowerCase();
  const groupSlug = group && group.slug ? group.slug : '';
  const matched = (inventory || []).filter((product) => {
    const slug = shopCategorySlug(product);
    const label = String(product.category || '').trim().toLowerCase();
    if (selectedSlug && slug !== selectedSlug && label !== selectedLabel) return false;
    if (!selectedSlug && selectedLabel && label !== selectedLabel && slug !== selectedLabel) return false;
    if (!selectedSlug && !selectedLabel && group) {
      if (group.id === 'supplies') {
        if (!isOtherSupply(product)) return false;
      } else if (group.id === 'prestan') {
        if (!isPrestanTrainingProduct(product)) return false;
      } else if (group.id === 'aed-accessories') {
        if (slug !== 'aed-pads-batteries' && slug !== 'aed-cabinets-accessories') return false;
      } else if (groupSlug && slug !== groupSlug) return false;
    }
    if (brandKey && shopBrandName(product).toLowerCase() !== brandKey) return false;
    return shopMatchesQuery(product, query);
  });
  if (typeof AedVariants !== 'undefined') return AedVariants.collapseListings(matched);
  return matched;
}
function shopResultsMarkup(inventory, query, category, group, page, brand) {
  const matches = shopFilteredProducts(inventory, query, category, brand, group);
  if (!matches.length) return '<p>No matching products. Contact us for assistance.</p>';
  const size = SHOP_PAGE_SIZE;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const current = Math.min(Math.max(Number(page) || 1, 1), pages);
  const start = (current - 1) * size;
  const visible = matches.slice(start, start + size);
  const sections = shopResultSections(visible, inventory);
  if (pages === 1) return sections;
  const from = start + 1;
  const to = start + visible.length;
  const prevDisabled = current > 1 ? '' : ' disabled';
  const nextDisabled = current < pages ? '' : ' disabled';
  return sections + '<div class="actions shop-pager" aria-label="Product pages"><button class="btn secondary" type="button" data-shop-page="' + (current - 1) + '"' + prevDisabled + '>Previous</button><span>Showing ' + from + '–' + to + ' of ' + matches.length + '</span><button class="btn secondary" type="button" data-shop-page="' + (current + 1) + '"' + nextDisabled + '>Next</button></div>';
}
function shopShowsWsibAedCallout(category, group) {
  if (group) return group.id === 'aeds';
  if (category) {
    const slug = typeof CatalogueSections !== 'undefined' && CatalogueSections.shopSlugForCategory ? CatalogueSections.shopSlugForCategory(category) : '';
    if (slug === 'aeds') return true;
    const label = String(category).trim().toLowerCase();
    if (/accessor|pad|batter/.test(label)) return false;
    return label === 'aed devices' || label === 'aed sales' || label === 'aeds';
  }
  return true;
}
function wsibAedPhoneLink() {
  if (typeof companyPhoneMarkup === 'function') return companyPhoneMarkup();
  return '<a class="contact-link" data-company-phone href="tel:+15483782140">548-378-2140</a>';
}
function wsibConstructionAedCallout(options) {
  const opts = options || {};
  const email = typeof serviceEmailAddress === 'function' ? serviceEmailAddress() : 'josh@soteriaservices.net';
  const quoteHref = '/request-quote?service=' + encodeURIComponent('AED Sales') + '&details=' + encodeURIComponent('Multi-site contractor quote for Ontario construction AEDs, including invoice details for a WSIB reimbursement claim.');
  const shopCta = opts.shopAeds ? '<a class="btn" href="/shop?category=aeds" data-link>Shop AEDs</a>' : '';
  const quoteClass = opts.shopAeds ? 'btn secondary' : 'btn';
  return '<aside class="card wsib-aed-callout" id="wsib-aed-reimbursement" aria-labelledby="wsib-aed-reimbursement-title"><span class="pill">Ontario construction</span><h2 id="wsib-aed-reimbursement-title">WSIB Construction AED Reimbursement</h2><p>Eligible Ontario constructors can be reimbursed up to <strong>$2,500 per AED</strong> — one AED for each qualifying construction project site. Approved reimbursements are issued as a WSIB account credit.</p><ul class="wsib-aed-facts"><li><strong>Who qualifies:</strong> Ontario constructors with an active WSIB account, running a project expected to last 3 months or longer with 20 or more workers (including subcontractors), and a trained first aider on site (O. Reg. 213/91 s. 27.1).</li><li><strong>Purchase window:</strong> AEDs must be purchased by June 30, 2027. Eligible purchases run from July 1, 2025 through June 30, 2027.</li><li><strong>Claim deadline:</strong> Submit the claim to WSIB by July 31, 2027 through the WSIB Business Safety Portal, with proof of purchase and the Notice of Project.</li></ul><p>Soteria supplies the AED with an invoice ready for WSIB submission, plus on-site First Aid/CPR training and ongoing Soteria Ready pad and battery compliance. WSIB covers the AED purchase only, not training or maintenance.</p><div class="actions">' + shopCta + '<a class="' + quoteClass + '" href="' + quoteHref + '" data-link>Request a contractor quote</a><a class="btn secondary" href="https://www.wsib.ca/en/AED" target="_blank" rel="noopener noreferrer">Official WSIB program page</a></div><p class="wsib-aed-contact">Multi-site contractor quotes: <a href="mailto:' + esc(email) + '">' + esc(email) + '</a> or ' + wsibAedPhoneLink() + '.</p></aside>';
}
function wsibAedCalloutWrap(category, group, options) {
  const show = shopShowsWsibAedCallout(category, group);
  return '<div class="wsib-aed-wrap"' + (show ? '' : ' hidden') + '>' + wsibConstructionAedCallout(options) + '</div>';
}
function syncWsibAedCallout(category, group) {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
  const wrap = document.querySelector('.wsib-aed-wrap');
  if (wrap) wrap.hidden = !shopShowsWsibAedCallout(category, group);
}
function shopCurrentFilters() {
  const query = document.getElementById('shop-search') ? document.getElementById('shop-search').value : '';
  const category = document.getElementById('shop-category') ? document.getElementById('shop-category').value : '';
  const brand = document.getElementById('shop-brand') ? document.getElementById('shop-brand').value : '';
  const slug = category && CatalogueSections.shopSlugForCategory ? CatalogueSections.shopSlugForCategory(category) : '';
  return { query, category, brand, slug };
}
function syncShopFilterUrl(filters) {
  if (typeof history === 'undefined' || !history.replaceState || typeof location === 'undefined') return;
  const params = new URLSearchParams();
  if (filters.slug) params.set('category', filters.slug);
  if (filters.query) params.set('q', filters.query);
  if (filters.brand) params.set('brand', filters.brand);
  const next = '/shop' + (params.toString() ? '?' + params.toString() : '');
  if (location.pathname + location.search !== next) history.replaceState(null, '', next);
  markShopCanonical(filters.slug);
}
function paintShopResults() {
  const results = document.getElementById('shop-results');
  if (!results) return;
  const filters = shopCurrentFilters();
  const group = filters.category ? null : shopGroup(location.search);
  syncShopHeading(filters.category, group);
  syncWsibAedCallout(filters.category, group);
  results.innerHTML = shopResultsMarkup(products().filter(publicShopProduct), filters.query, filters.category, group, shopResultPage, filters.brand);
  syncShopFilterUrl(filters);
}
function shopPackagePrompt(group, slug) {
  if ((group && group.id === 'aeds') || slug === 'aeds') return '<p class="aed-package-link">Choose an AED to configure compatible add-ons and Soteria Ready on its product page.</p>';
  if (group || slug) return '';
  return '<div class="actions"><a class="btn" href="/shop?category=aeds" data-link>Shop AEDs</a></div>';
}
function shopCategoryNav(inventory, selectedSlug) {
  const counts = {};
  const listings = typeof AedVariants !== 'undefined' ? AedVariants.collapseListings(inventory) : inventory;
  for (const product of listings) {
    const slug = shopCategorySlug(product);
    if (!slug) continue;
    counts[slug] = (counts[slug] || 0) + 1;
  }
  const items = (CatalogueSections.shopCategories || []).filter((item) => counts[item.slug]);
  const chips = items.map((item) => {
    const current = item.slug === selectedSlug ? ' aria-current="page"' : '';
    return '<a class="shop-chip' + (item.slug === selectedSlug ? ' is-active' : '') + '" href="/shop?category=' + encodeURIComponent(item.slug) + '" data-link data-shop-category="' + esc(item.slug) + '"' + current + '>' + esc(item.label) + ' <span>' + counts[item.slug] + '</span></a>';
  }).join('');
  const listingCount = typeof AedVariants !== 'undefined' ? AedVariants.collapseListings(inventory).length : inventory.length;
  return '<nav class="shop-category-nav" aria-label="Shop categories"><a class="shop-chip' + (!selectedSlug ? ' is-active' : '') + '" href="/shop" data-link' + (!selectedSlug ? ' aria-current="page"' : '') + '>All products <span>' + listingCount + '</span></a>' + chips + '</nav>';
}
function shopEquipment() {
  const inventory = products().filter(publicShopProduct);
  const categories = shopCategoryLabels(inventory);
  const params = new URLSearchParams(location.search);
  const requestedSlug = shopRequestedSlug(location.search);
  const selectedItem = requestedSlug && CatalogueSections.shopCategoryBySlug ? CatalogueSections.shopCategoryBySlug(requestedSlug) : null;
  const selected = selectedItem ? selectedItem.label : '';
  const group = selected ? null : shopGroup(location.search);
  const query = String(params.get('q') || '');
  const brand = String(params.get('brand') || '');
  shopResultPage = Math.max(1, Number(params.get('page')) || 1);
  markShopCanonical(requestedSlug);
  const view = shopViewHeading(selected, group);
  const onAedView = (group && group.id === 'aeds') || requestedSlug === 'aeds' || (!!selected && shopShowsWsibAedCallout(selected, group));
  const brands = shopBrandLabels(inventory);
  const brandOptions = brands.map((item) => '<option value="' + esc(item) + '"' + (item.toLowerCase() === brand.toLowerCase() ? ' selected' : '') + '>' + esc(item) + '</option>').join('');
  return hero(view.title, view.summary, 'Contact Us') + '<section class="section shop-layout"><aside class="shop-sidebar">' + shopCategoryNav(inventory, requestedSlug) + '</aside><div class="shop-main"><div class="form-grid shop-filters"><div class="field"><label for="shop-search">Search products</label><input id="shop-search" type="search" placeholder="Search name, brand, or part number" value="' + esc(query) + '"></div><div class="field"><label for="shop-category">Category</label><select id="shop-category"><option value="">All categories</option>' + categories.map(category => '<option value="'+esc(category)+'" '+(category===selected?'selected':'')+'>'+esc(category)+'</option>').join('') + '</select></div><div class="field"><label for="shop-brand">Brand</label><select id="shop-brand"><option value="">All brands</option>' + brandOptions + '</select></div></div>' + wsibAedCalloutWrap(selected, group, { shopAeds: !onAedView }) + shopPackagePrompt(group, requestedSlug) + '<div id="shop-results" style="margin-top:24px">' + shopResultsMarkup(inventory, query, selected, group, shopResultPage, brand) + '</div></div></section>';
}

const crcLoginNote = 'After purchase, you\'ll receive an email with instructions to log in to your course.';
const crcAccessNote = 'You\'ll receive course access within 24 hours of payment';
const crcRefundNote = 'Online courses are non-refundable.';
const ONLINE_COURSE_GROUPS = [
  ['community-safety', 'Community Safety'],
  ['mental-health', 'Mental Health'],
  ['workplace-safety', 'Workplace Safety'],
  ['industrial-safety', 'Industrial Safety'],
  ['healthcare', 'Healthcare'],
  ['remote-wilderness', 'Remote & Wilderness Safety']
];
function redCrossCourses() { return products().filter(product => product.category === 'Online Courses' && product.tag === 'Canadian Red Cross'); }
function courseHref(course) {
  if (typeof productPath === 'function') return productPath(course);
  return '/products/' + encodeURIComponent(course && course.id || '');
}
function trainingCourseCard(course) {
  const action = typeof productAction === 'function' ? productAction(course) : (typeof CatalogueSections !== 'undefined' && CatalogueSections.productAction ? CatalogueSections.productAction(course, esc, typeof quoteUrl === 'function' ? quoteUrl : undefined) : '');
  return '<article class="card service-card course-card"><div><span class="pill">In-person training</span><h3><a href="' + courseHref(course) + '" data-link>' + esc(course.name) + '</a></h3><p>' + esc(course.description || '') + '</p>' + (typeof CourseSheets !== 'undefined' ? CourseSheets.linkHtml(course, esc) : '') + (typeof productPriceMarkup === 'function' ? productPriceMarkup(course) : '') + '</div>' + (action ? '<div class="actions">' + action + '</div>' : '') + '</article>';
}
function redCrossCard(course) {
  const audience = course.audience ? '<p><strong>Who it\'s for:</strong> ' + esc(course.audience) + '</p>' : '';
  return '<article class="card service-card course-card"><div><span class="pill">Canadian Red Cross</span><h3><a href="' + productPath(course) + '" data-link>' + esc(course.name) + '</a></h3><p>' + esc(course.description || '') + '</p>' + audience + '<p>' + esc(course.language) + '</p><p><strong>' + money(course.amount) + '</strong></p>' + (typeof CourseSheets !== 'undefined' ? CourseSheets.linkHtml(course, esc) : '') + '</div><label class="quote-quantity">Seats <input type="number" min="1" max="99" value="1" data-quote-card-quantity aria-label="Seats for ' + esc(course.name) + '"></label><div class="actions">' + CatalogueSections.productAction(course, esc, typeof quoteUrl === 'function' ? quoteUrl : undefined) + '</div></article>';
}
function onlineEnrollmentSection() {
  return '<section class="section" id="online-enrollment"><div class="card"><h2>Enrollment and refunds</h2><p>Soteria Services is an authorized training partner and reseller of the Canadian Red Cross. These online courses are offered as an authorized reseller.</p><p>' + esc(crcLoginNote) + '</p><p>' + esc(crcAccessNote) + '</p><p>' + esc(crcRefundNote) + '</p><p>Choose a course below, add the seats you need, and enter each learner\'s name and email in the cart.</p></div></section>';
}
function groupedRedCrossCourses(courses) {
  const used = new Set();
  const sections = ONLINE_COURSE_GROUPS.map(([id, label]) => {
    const items = courses.filter(course => course.online_group === id);
    items.forEach(course => used.add(course.id));
    if (!items.length) return '';
    return '<section class="section shop-category" id="online-' + esc(id) + '"><h2><a href="#online-' + esc(id) + '">' + esc(label) + '</a></h2><div class="grid three">' + items.map(redCrossCard).join('') + '</div></section>';
  }).join('');
  const leftover = courses.filter(course => !used.has(course.id));
  const extra = leftover.length ? '<section class="section shop-category" id="online-more"><h2>More online courses</h2><div class="grid three">' + leftover.map(redCrossCard).join('') + '</div></section>' : '';
  return sections + extra;
}
function onlineJumpLinks(courses) {
  const links = ONLINE_COURSE_GROUPS.filter(([id]) => courses.some(course => course.online_group === id)).map(([id, label]) => '<a class="btn secondary" href="#online-' + esc(id) + '">' + esc(label) + '</a>');
  if (!links.length) return '';
  return '<nav class="course-jump" aria-label="Online course categories">' + links.join('') + '</nav>';
}
function redCrossSection() {
  const courses = redCrossCourses();
  return '<section class="section" id="canadian-red-cross-online-courses"><h2>Canadian Red Cross Online Courses</h2><p>These online courses are offered as an authorized reseller.</p>' + onlineJumpLinks(courses) + '</section>' + (courses.length ? groupedRedCrossCourses(courses) : '<section class="section"><p>Contact us for current course availability.</p></section>');
}
function trainingCatalog() {
  const courses = products().filter(p => CatalogueSections.isTrainingProduct(p) && p.tag !== 'Canadian Red Cross');
  const catalog = expansionPage('First Aid and CPR Training in Chatham-Kent, Sarnia and Windsor', 'First aid, CPR, and Professional Responder training for individuals and organizations in Wallaceburg, Chatham-Kent, Sarnia, Windsor, London and southwestern Ontario.', [
    ['First aid and CPR', 'Ask about emergency first aid, standard first aid, CPR/AED and basic life support options.'],
    ['Corporate training', 'Discuss group bookings and training at your workplace where appropriate.'],
    ['Workplace safety', 'Ask about available online and in-person safety courses. Course availability, certification and provider details are confirmed before booking.']
  ], 'Request Corporate Training', '/corporate-training');
  const serviceArea = FirstAidTrainingCopy.cardHtml(esc);
  const page = catalog.replace('<section class="section">', serviceArea + '<section class="section">') + '<section class="section"><h2>Online Courses</h2><p>Explore online course availability and enrollment inquiries.</p><a class="btn secondary" href="/online-courses" data-link>Canadian Red Cross Online Courses</a><h2>Available Training</h2><p>Group and workplace bookings are available in Wallaceburg, across Chatham-Kent, and on-site for companies and workplaces.</p><div class="grid three course-grid">' + (courses.length ? courses.map(trainingCourseCard).join('') : '<p>Contact us for current courses and dates.</p>') + '</div></section>';
  return page.replace('</section>', '</section>' + trustStripMarkup() + (typeof FirstAidTrainingCopy !== 'undefined' && FirstAidTrainingCopy.crcPartnerHtml ? FirstAidTrainingCopy.crcPartnerHtml() : ''));
}

function onlineCourses() {
  const courses = products().filter(product => product.category === 'Online Courses' && product.tag !== 'Canadian Red Cross' && !CatalogueSections.isSupplierTrainingCourse(product));
  const form = courses.length?'<form id="online-course-inquiry" class="card"><h2>Request Enrollment</h2>'+quoteGuardMarkup('online-website')+'<div class="form-grid"><div class="field"><label for="online-course">Course</label><select id="online-course" name="course">'+courses.map(course=>'<option value="'+esc(course.id)+'">'+esc(course.name)+'</option>').join('')+'</select></div><div class="field"><label for="online-language">Preferred language</label><select id="online-language" name="language"><option>English</option><option>French</option></select></div><div class="field"><label for="online-name">Participant name</label><input id="online-name" name="name" required maxlength="150"></div><div class="field"><label for="online-email">Participant email</label><input id="online-email" name="email" type="email" required maxlength="254"></div><div class="field"><label for="online-org">Organization</label><input id="online-org" name="organization" maxlength="150"></div><div class="field"><label for="online-phone">Phone</label><input id="online-phone" name="phone" type="tel" maxlength="50"></div></div><button class="btn" type="submit">Request Enrollment</button><div id="online-inquiry-message" role="status"></div></form>':'';
  return hero('Online First Aid and Safety Courses','Self-paced Canadian Red Cross courses you can take from home or work in Ontario.','Contact Us')+trustStripMarkup()+(typeof FirstAidTrainingCopy!=='undefined'&&FirstAidTrainingCopy.crcPartnerHtml?FirstAidTrainingCopy.crcPartnerHtml():'')+onlineEnrollmentSection()+redCrossSection()+(courses.length?'<section class="section"><h2>Other online course inquiries</h2><div class="grid three">'+courses.map(productCard).join('')+'</div>'+form+'</section>':'');
}

function readyPrefill() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    return JSON.parse(sessionStorage.getItem('soteria-ready-prefill') || 'null');
  } catch (error) { return null; }
}
function readyMark(on) {
  return on
    ? '<td class="ready-yes"><span aria-hidden="true">✓</span><span class="visually-hidden">Included</span></td>'
    : '<td><span class="visually-hidden">Not included</span></td>';
}
function readyComparisonTable() {
  const rows = [
    ['Pad and battery expiry tracking with reorder reminder emails', [1, 1, 1, 1]],
    ['Yearly AED and first aid kit inspection', [0, 1, 1, 1]],
    ['Inspection report and certificate', [0, 1, 1, 1]],
    ['Monthly inspections and reports', [0, 0, 1, 1]],
    ['Priority service', [0, 0, 1, 1]],
    ['Inventory tracking', [0, 0, 1, 1]],
    ['Yearly preparedness review', [0, 0, 1, 1]],
    ['Additional equipment and preparedness categories (fire extinguishers, eyewash, naloxone and more)', [0, 0, 0, 1]]
  ];
  const head = '<thead><tr><th scope="col">Feature</th><th scope="col">Bronze</th><th scope="col">Silver</th><th scope="col">Gold</th><th scope="col">Complete</th></tr></thead>';
  const body = rows.map((row) => '<tr><th scope="row">' + esc(row[0]) + '</th>' + row[1].map(readyMark).join('') + '</tr>').join('');
  const price = '<tr><th scope="row">Price</th><td>Free with AED purchase</td><td>Request a quote</td><td>Request a quote</td><td>Request a quote</td></tr>';
  return '<div class="table-wrap ready-compare"><table><caption>Soteria Ready package comparison</caption>' + head + '<tbody>' + body + price + '</tbody></table></div>';
}
function soteriaReady() {
  const prefill = readyPrefill();
  const fromAed = !!(prefill && prefill.fromAedOrder);
  const tiers = fromAed ? [
    ['Silver', 'Annual AED and first aid kit inspections, a report and certificate.'],
    ['Gold', 'Monthly inspections and reports, priority service, inventory tracking and an annual preparedness review.'],
    ['Complete', 'Gold services plus additional equipment and preparedness categories for review.']
  ] : [
    ['Bronze', 'Included with every AED purchase. Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.'],
    ['Silver', 'Annual AED and first aid kit inspections, a report and certificate.'],
    ['Gold', 'Monthly inspections and reports, priority service, inventory tracking and an annual preparedness review.'],
    ['Complete', 'Gold services plus additional equipment and preparedness categories for review.']
  ];
  const equipment = ['Fire extinguishers','Bleeding control kits','Eyewash stations','Oxygen kits','Naloxone kits','Emergency lighting','Exit maps','Emergency contacts','Emergency preparedness review'];
  return hero('Soteria Ready for AED Tracking and Workplace Preparedness','Preparedness services tailored to your locations and equipment in Wallaceburg, Chatham-Kent and southwestern Ontario.','Contact Us')+'<section class="section"><div class="grid two">'+tiers.map(tier=>'<article><h2>'+esc(tier[0])+'</h2><p>'+esc(tier[1])+'</p><p><a href="#ready-inquiry">Request a quote</a></p></article>').join('')+'</div>'+readyComparisonTable()+'<p>Scope, pricing and service arrangements are confirmed in writing. Services do not guarantee legal compliance.</p><p>Includes Soteria Ready Bronze: Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.</p><form id="ready-inquiry" class="card"><h2>Request a Soteria Ready Quote</h2>'+quoteGuardMarkup('ready-website')+'<input type="hidden" name="aedModel" value="'+esc(fromAed?prefill.aedModels||'':'')+'"><input type="hidden" name="orderReference" value="'+esc(fromAed?prefill.reference||'':'')+'"><div class="form-grid"><div class="field"><label for="ready-tier">Package</label><select id="ready-tier" name="tier">'+tiers.map(tier=>'<option>'+esc(tier[0])+'</option>').join('')+'</select></div>'+[['aeds','Number of AEDs'],['kits','Number of first aid kits'],['buildings','Number of buildings'],['locations','Number of locations']].map(([name,label])=>'<div class="field"><label for="ready-'+name+'">'+label+'</label><input id="ready-'+name+'" name="'+name+'" type="number" min="0" max="10000" value="0"></div>').join('')+'<div class="field"><label for="ready-location">Service location</label><input id="ready-location" name="location" required maxlength="200"></div><div class="field"><label for="ready-name">Name</label><input id="ready-name" name="name" required maxlength="150"></div><div class="field"><label for="ready-organization">Organization</label><input id="ready-organization" name="organization" maxlength="150"></div><div class="field"><label for="ready-email">Email</label><input id="ready-email" name="email" type="email" required maxlength="254"></div><div class="field"><label for="ready-phone">Phone</label><input id="ready-phone" name="phone" type="tel" maxlength="50"></div><div class="field full"><label for="ready-needs">Additional needs</label><textarea id="ready-needs" name="needs" maxlength="2000"></textarea></div></div><fieldset><legend>Additional equipment and preparedness</legend>'+equipment.map((item,index)=>'<label><input type="checkbox" name="equipment" value="'+esc(item)+'"> '+esc(item)+'</label>').join(' ')+'</fieldset><button class="btn" type="submit">Request Quote</button><div id="ready-message" role="status"></div></form></section>';
}

const expansionRoutes = {
  '/admin/supplier': () => supplierAdminPage(),
  '/shop': shopEquipment,
  '/shop-equipment': shopEquipment,
  '/courses': trainingCatalog,
  '/online-courses': onlineCourses,
  '/soteria-ready': soteriaReady,
  '/medical-services': () => serviceOfferingPage(medicalServicesPage),
  '/emergency-management': () => serviceOfferingPage(emergencyManagementPage),
  '/health-safety': () => serviceOfferingPage(healthSafetyPage),
  '/corporate-training': () => businessInquiry('training'),
  '/medical-coverage-request': () => businessInquiry('medical'),
  '/about': aboutPage
};
if (typeof LocalSeoPages !== 'undefined' && LocalSeoPages.routes) {
  Object.assign(expansionRoutes, LocalSeoPages.routes());
}

function aboutPhoneLink() {
  if (typeof companyPhoneMarkup === 'function') return companyPhoneMarkup('about-cta-phone');
  return '<a class="contact-link about-cta-phone" data-company-phone href="tel:+15483782140">548-378-2140</a>';
}

function serviceEmailAddress() {
  if (typeof setting === 'function') {
    const email = String(setting('company_email') || '').trim();
    if (email) return email;
  }
  return 'josh@soteriaservices.net';
}

function serviceEmailLink() {
  const email = serviceEmailAddress();
  const shown = typeof safeEmailText === 'function' ? safeEmailText(email) : esc(email);
  return '<a class="contact-link about-cta-email" href="mailto:' + esc(email) + '">' + shown + '</a>';
}

function serviceOfferCard(offer) {
  return '<article class="card service-offer"><h2>' + esc(offer.title) + '</h2><p>' + esc(offer.summary) + '</p><h3>Who it\'s for</h3><p>' + esc(offer.who) + '</p><h3>What you get</h3><p>' + esc(offer.deliverable) + '</p></article>';
}

function serviceHowItWorks(steps) {
  return '<section class="section" id="how-it-works"><h2>How it works</h2><ol class="service-steps">' + steps.map((step, index) => '<li><strong>' + (index + 1) + '. ' + esc(step[0]) + '</strong><p>' + esc(step[1]) + '</p></li>').join('') + '</ol></section>';
}

function serviceRelatedLinks(intro, links) {
  return '<section class="section" id="related-services"><h2>Related services</h2><p>' + esc(intro) + '</p><div class="service-related">' + links.map((link) => '<a class="btn secondary" href="' + link[1] + '" data-link>' + esc(link[0]) + '</a>').join('') + '</div></section>';
}

function serviceCtaBanner(heading, summary) {
  return '<section class="about-cta" id="service-cta"><div class="about-cta-inner"><h2>' + esc(heading) + '</h2><p>' + esc(summary) + '</p><p class="about-cta-phone-line"><span>Phone</span> ' + aboutPhoneLink() + '</p><p class="about-cta-phone-line"><span>Email</span> ' + serviceEmailLink() + '</p><div class="actions"><a class="btn" href="/request-quote" data-link>Request a Quote</a></div></div></section>';
}

function serviceNotes(notes) {
  return '<section class="section service-notes" id="service-notes"><h2>Notes</h2><ul>' + notes.map((note) => '<li>' + esc(note) + '</li>').join('') + '</ul></section>';
}

function serviceOfferingPage(page) {
  const grid = page.offers.length === 3 ? 'three' : 'two';
  return hero(esc(page.title), esc(page.hero), 'Contact Us')
    + '<section class="section" id="service-offers"><div class="grid ' + grid + '">' + page.offers.map(serviceOfferCard).join('') + '</div></section>'
    + serviceHowItWorks(page.steps)
    + serviceRelatedLinks(page.relatedIntro, page.related)
    + serviceCtaBanner(page.ctaHeading, page.ctaSummary)
    + serviceNotes(page.notes);
}

const emergencyManagementPage = {
  title: 'Emergency Management',
  hero: 'We help you plan for emergencies, practise your response, and keep your organization running when it matters.',
  offers: [
    {
      title: 'Planning and assessment',
      summary: 'We complete a HIRA (Hazard Identification and Risk Assessment) and write emergency response plans for your site.',
      who: 'Organizations and communities that need a HIRA and a clear emergency response plan.',
      deliverable: 'A HIRA for your site, plus a written emergency response plan.'
    },
    {
      title: 'Exercises and improvement',
      summary: 'We run tabletop and functional exercises, then review what worked and what to improve.',
      who: 'Teams that need to practise their plans with the people who will use them.',
      deliverable: 'An exercise, an after-action review, and a short improvement plan.'
    },
    {
      title: 'Emergency operations',
      summary: 'We write standard operating procedures and standard operating guidelines for Emergency Operations Centres, and practical business continuity plans so you can keep operating during and after a disruption.',
      who: 'Organizations that run an Emergency Operations Centre, or that need to keep essential work going through a disruption.',
      deliverable: 'EOC procedures and guidelines, plus a business continuity plan your team can use.'
    },
    {
      title: 'IMS and EM training',
      summary: 'We provide IMS and EM training so staff know how to manage an emergency.',
      who: 'Organizations that want staff prepared for emergencies and how to manage them.',
      deliverable: 'Professional training by certified instructors with real experience.'
    }
  ],
  steps: [
    ['Tell us what you need', 'Share your sites, your current plans, and the help you are looking for.'],
    ['We review and recommend', 'We look at where you are now and recommend planning, exercises, operations support, or training.'],
    ['We do the work and write it down', 'We complete the agreed work and leave you with the plan, findings, or exercise notes.']
  ],
  relatedIntro: 'Medical coverage, workplace safety, equipment programs, and training each have their own page.',
  related: [
    ['Medical Services', '/medical-services'],
    ['Safety and Consulting', '/health-safety'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Ready to get your plans in place?',
  ctaSummary: 'Request a quote for planning, exercises, emergency operations, or IMS and EM training.',
  notes: [
    'Official IMS and EM course delivery is subject to the required authorization and permissions.',
    'Our services do not guarantee legal compliance.'
  ]
};

const medicalServicesPage = {
  title: 'Medical Services',
  hero: 'We help you plan medical support for an event or a remote workplace or camp, then confirm coverage after we review your request.',
  offers: [
    {
      title: 'Event coverage',
      summary: 'We provide first aid coverage, medical standby, incident notes, AED access, first aid station setup, planning, and a post-event summary.',
      who: 'People organizing festivals, sports, concerts, community events, workplace events, private events, training events, and public gatherings.',
      deliverable: 'A coverage plan, a first aid station, incident notes, and a post-event summary.'
    },
    {
      title: 'Remote medical coverage',
      summary: 'We provide on-site medical coverage for remote workplaces and camps, such as remote mines and remote work sites.',
      who: 'Organizations that need on-site medical coverage at remote workplaces and camps, including remote mines and remote work sites.',
      deliverable: 'On-site medical coverage for your remote workplace or camp. We confirm availability and scope after you send the request.'
    }
  ],
  steps: [
    ['Tell us what you need', 'Share the site, the dates, and how many people will be there.'],
    ['We review and recommend', 'We look at the request and recommend event or remote medical coverage.'],
    ['We confirm and document', 'We confirm the arrangements after the request and document the coverage provided.']
  ],
  relatedIntro: 'Emergency planning, workplace safety, equipment programs, and training are on their own pages.',
  related: [
    ['Emergency Management', '/emergency-management'],
    ['Safety and Consulting', '/health-safety'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Need medical coverage for an event or remote workplace?',
  ctaSummary: 'Request a quote and tell us the site, dates, and crew size.',
  notes: [
    'Submitting a request does not confirm coverage.',
    'Availability and scope are confirmed after the request.',
    'This page does not confirm coverage.'
  ]
};

const healthSafetyPage = {
  title: 'Workplace Safety',
  hero: 'We help you close training gaps and keep your workplace ready.',
  offers: [
    {
      title: 'Workplace training',
      summary: 'We train staff in WHMIS, transportation of dangerous goods, PPE, fire safety, lockout/tagout, and confined space awareness.',
      who: 'Workplaces that need staff trained in these safety topics.',
      deliverable: 'Training sessions for the topics your team needs.'
    },
    {
      title: 'Training needs',
      summary: 'We review training needs, workplace emergency procedures, and practical safety program support.',
      who: 'Organizations that want a clear view of training gaps and workplace procedures.',
      deliverable: 'A findings and recommendations report on training needs, emergency procedures, and safety program support.'
    },
    {
      title: 'Equipment and readiness',
      summary: 'We help with AED programs, first aid supplies, and compliance support.',
      who: 'Workplaces setting up or maintaining first aid and AED readiness.',
      deliverable: 'AED program recommendations, first aid supply guidance, and compliance support.'
    }
  ],
  steps: [
    ['Tell us what you need', 'Share your workplace, your team, and the training or readiness help you need.'],
    ['We review and recommend', 'We look for training gaps and recommend training, procedures, or equipment support.'],
    ['We do the work and write it down', 'We complete the agreed work and document what was delivered.']
  ],
  relatedIntro: 'Emergency planning, medical coverage, equipment programs, and first aid training each have their own page.',
  related: [
    ['Emergency Management', '/emergency-management'],
    ['Medical Services', '/medical-services'],
    ['Soteria Ready', '/soteria-ready'],
    ['Training', '/courses']
  ],
  ctaHeading: 'Need help with workplace training or readiness?',
  ctaSummary: 'Request a quote for workplace training, a training needs review, or equipment and readiness support.',
  notes: [
    'Awareness courses are distinct from regulated certifications.',
    'Availability and qualifications are confirmed before booking.',
    'Our services do not guarantee legal compliance.'
  ]
};

function aboutPage() {
  const intro = 'Founded in 2017 and currently based in Wallaceburg, Ontario. Soteria Services is a Canadian emergency preparedness, health and safety, and training company. We help businesses, industries, communities, and organizations protect their people, strengthen operational resilience, and prepare for emergencies through professional training, specialized equipment, consulting, and emergency response solutions. From everyday workplace safety to complex emergency preparedness, Soteria Services is your trusted partner in building safer, more resilient organizations.';
  const oneStop = 'We are a one-stop shop for emergency management, health and safety, and event medical and remote medical services: emergency action plans, trained personnel through first aid, CPR and AED training, first aid kits and AEDs, and business continuity plans.';
  const sections = [
    ['First aid and CPR/AED training', 'We provide first aid and CPR/AED training, including in-person First Aid and CPR training on request for companies and workplaces. Emergency management courses are part of the same work.'],
    ['AEDs, first aid kits, and safety supplies', 'We sell AEDs, first aid kits, and safety supplies online. Orders ship within Canada.'],
    ['Consulting', 'We offer emergency preparedness consulting for workplaces and organizations, including emergency management planning and health and safety consulting.'],
    ['One place for preparedness', oneStop],
    ['Soteria Ready', 'Soteria Ready offers preparedness services tailored to your locations and equipment. Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included. Other packages can include inspections, reports, and an annual preparedness review. Scope, pricing, and service arrangements are confirmed in writing.'],
    ['Who we serve', 'We work with workplaces, organizations, and community groups in Southwestern Ontario, including Chatham-Kent. In-person first aid and CPR training is available on request for companies and workplaces in southwestern Ontario, and we can travel further on request.'],
    ['Our purpose', 'Soteria Services exists because emergency preparedness should never be an afterthought. We help organizations protect their people through practical training, equipment, and planning.'],
    ['Be prepared.', 'Prepared Today. Protected Tomorrow. Our aim is planning and forethought, so that when the time comes you do not have to stress, because you are prepared and everything is already in place.']
  ];
  const articles = sections.map(section => {
    const paragraphs = Array.isArray(section[1]) ? section[1] : [section[1]];
    return '<article><h2>' + esc(section[0]) + '</h2>' + paragraphs.map(paragraph => '<p>' + esc(paragraph) + '</p>').join('') + '</article>';
  }).join('');
  const cta = '<section class="about-cta" id="about-cta"><div class="about-cta-inner"><h2>Is Your Organization Ready for an Emergency?</h2><p>Let us help you protect your people, strengthen your preparedness, and build a safer workplace.</p><p class="about-cta-phone-line"><span>Phone</span> ' + aboutPhoneLink() + '</p><div class="actions"><a class="btn" href="/request-quote" data-link>Request a Quote</a><a class="btn secondary" href="/contact" data-link>Speak With Our Team</a></div></div></section>';
  return hero(esc('About Soteria Services'), esc(intro), 'Contact Us') + '<section class="section" id="about-soteria"><p>' + esc('Soteria Services is an authorized training partner and reseller of the Canadian Red Cross.') + '</p><div class="grid two">' + articles + '</div></section>' + cta;
}

document.addEventListener('input', event => {
  if (!['shop-search', 'shop-category', 'shop-brand'].includes(event.target.id)) return;
  shopResultPage = 1;
  paintShopResults();
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'online-course-inquiry') return;
  event.preventDefault();
  const form=event.target, data=new FormData(form), button=form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const course=products().find(product=>product.category==='Online Courses' && product.id===data.get('course'));
  if (!course) return setMessage('online-inquiry-message','<p class="notice" role="alert">This course is no longer available.</p>');
  button.disabled=true;
  try {
    const response=await fetch('/api/quote-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),organization:data.get('organization'),phone:data.get('phone'),serviceInterest:'Online course inquiry',message:'Course: '+course.name+' ['+course.id+']\nPreferred language: '+data.get('language'),...quoteGuardBody(data)})});
    const result=await jsonResponse(response);
    if (!response.ok) throw new Error(result.error||'Your inquiry could not be submitted.');
    setMessage('online-inquiry-message','<p class="notice">Your enrollment inquiry was received. Enrollment and access are not yet confirmed.</p>'); if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead('course_inquiry'); form.reset();
  } catch(error) { setMessage('online-inquiry-message','<p class="notice" role="alert">'+esc(error.message||'Your inquiry could not be submitted.')+'</p>'); }
  finally { button.disabled=false; }
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'ready-inquiry') return;
  event.preventDefault();
  const form = event.target, data = new FormData(form), button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  const fields = ['tier','aeds','kits','buildings','locations','location','needs'];
  const message = ['Soteria Ready package inquiry', ...fields.map(field=>field+': '+String(data.get(field)||'')), 'Additional equipment: '+data.getAll('equipment').join(', ')].join('\n');
  try {
    const response = await fetch('/api/quote-request', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ name:data.get('name'), organization:data.get('organization'), email:data.get('email'), phone:data.get('phone'), serviceInterest:'Soteria Ready', tier:data.get('tier'), deliveryLocation:data.get('location'), aedModel:data.get('aedModel'), orderReference:data.get('orderReference'), message, ...quoteGuardBody(data) }) });
    const result = await jsonResponse(response);
    if (!response.ok) throw new Error(result.error || 'Your request could not be submitted.');
    setMessage('ready-message','<p class="notice">Your request was received. Soteria Services will follow up.</p>'); if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead('quote'); form.reset();
  } catch (error) { setMessage('ready-message','<p class="notice" role="alert">'+esc(error.message||'Your request could not be submitted.')+'</p>'); }
  finally { button.disabled = false; }
});
document.addEventListener('change', event => {
  if (event.target.id === 'shop-category' || event.target.id === 'shop-brand') event.target.dispatchEvent(new Event('input', { bubbles: true }));
  const variant = event.target && event.target.closest && event.target.closest('[data-aed-variant]');
  if (!variant) return;
  const product = products().find((item) => item.id === variant.value);
  if (!product) return;
  const card = variant.closest('.aed-variant-card');
  if (card) {
    const inventory = products().filter(publicShopProduct);
    card.outerHTML = shopProductCard(product, inventory);
    return;
  }
  if (typeof productPath === 'function' && typeof go === 'function') go(productPath(product));
});
document.addEventListener('click', event => {
  const button = event.target && event.target.closest && event.target.closest('[data-shop-page]');
  if (!button || button.disabled) return;
  const next = Number(button.getAttribute('data-shop-page'));
  if (!Number.isInteger(next) || next < 1) return;
  event.preventDefault();
  shopResultPage = next;
  paintShopResults();
  const results = document.getElementById('shop-results');
  if (results && results.scrollIntoView) results.scrollIntoView();
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'business-inquiry') return;
  event.preventDefault();
  const form = event.target, data = Object.fromEntries(new FormData(form)), button = form.querySelector('button[type="submit"]');
  const medical = form.dataset.kind === 'medical';
  const message = Object.entries(data).filter(([key, value]) => !['name','organization','email','phone','company_website','formRenderedAt','cf-turnstile-response','turnstileToken'].includes(key) && value).map(([key, value]) => key + ': ' + value).join('\n');
  button.disabled = true;
  try {
    const response = await fetch('/api/quote-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, serviceInterest: medical ? 'Event Medical' : 'First Aid Training', message }) });
    const result = await jsonResponse(response);
    if (!response.ok) throw new Error(result.error || 'Your inquiry could not be submitted.');
    setMessage('business-inquiry-message', '<p class="notice">Your inquiry was received. Soteria Services will follow up.</p>');
    if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead(medical ? 'contact' : 'course_inquiry');
    form.reset();
  } catch (error) {
    setMessage('business-inquiry-message', '<p class="notice" role="alert">' + esc(error.message) + '</p>');
  } finally { button.disabled = false; }
});
