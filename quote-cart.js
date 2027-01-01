const QuoteCart = (() => {
  const key = 'soteria-quote-cart-v1';
  const services = ['Installation inquiry', 'Training inquiry'];
  let busy = false, notice = '', legacyError = '', shippingRequest = 0;

  function readyApi() {
    if (typeof AedInline !== 'undefined') return AedInline;
    return null;
  }
  function normalizeReady(value) {
    const api = readyApi();
    const raw = value && typeof value === 'object' ? (value.upgrade || '') : value;
    const upgrade = api ? api.normalizeUpgrade(raw) : (['Silver','Gold','Complete'].includes(String(raw || '')) ? String(raw) : '');
    const label = api ? api.readyLabel(upgrade) : (upgrade ? 'Soteria Ready: Bronze (included) — Upgrade requested: ' + upgrade : 'Soteria Ready: Bronze (included)');
    return { included:'Bronze', upgrade, label };
  }
  function cartReady(cart) {
    if (cart && cart.soteriaReady) return normalizeReady(cart.soteriaReady);
    const item = (cart && cart.items || []).find(entry => entry && entry.soteriaReady);
    return item ? normalizeReady(item.soteriaReady) : null;
  }
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return { items:Array.isArray(value.items) ? value.items : [], services:Array.isArray(value.services) ? value.services : [], requestId:typeof value.requestId === 'string' ? value.requestId : '', soteriaReady:value.soteriaReady || null };
    } catch { return { items:[], services:[], requestId:'', soteriaReady:null }; }
  }
  function write(cart) { localStorage.setItem(key, JSON.stringify(cart)); updateCount(); }
  function migrateLegacy() {
    try {
      if (localStorage.getItem('soteria-unified-cart-migrated-v1')) return;
      const raw = localStorage.getItem('soteria-cart');
      if (!raw) { localStorage.setItem('soteria-unified-cart-migrated-v1', '1'); return; }
      const legacy = JSON.parse(raw), cart = read();
      if (!Array.isArray(legacy) || (cart.requestId && legacy.length)) throw new Error('The previous cart needs review before it can be combined.');
      for (const item of legacy) {
        const id = item.productId || item.id, quantity = Number(item.quantity);
        if (typeof id !== 'string' || !id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('The previous cart contains an invalid item.');
        const existing = cart.items.find(entry => entry.productId === id);
        if (existing && existing.quantity + quantity > 99) throw new Error('The combined cart exceeds the per-item quantity limit.');
        if (existing) existing.quantity += quantity; else cart.items.push({ productId:id, quantity });
        if (item.soteriaReady) {
          const ready = normalizeReady(item.soteriaReady);
          if (existing) existing.soteriaReady = ready;
          else cart.items[cart.items.length - 1].soteriaReady = ready;
          cart.soteriaReady = ready;
        }
      }
      if (cart.items.length > 30) throw new Error('The combined cart exceeds the item limit.');
      if (legacy.length) { cart.requestId = ''; localStorage.setItem(key, JSON.stringify(cart)); }
      localStorage.setItem('soteria-unified-cart-migrated-v1', '1');
    } catch (error) { legacyError = error.message || 'The previous cart could not be combined.'; }
  }
  function updateCount() {
    const badge = document.getElementById('quote-cart-count');
    if (badge) badge.textContent = String(read().items.reduce((sum, item) => sum + (Number.isInteger(item.quantity) ? item.quantity : 0), 0));
  }
  function isRedCrossCourse(product) { return !!(product && product.category === 'Online Courses' && product.tag === 'Canadian Red Cross'); }
  function stockBlocksPurchase(product) {
    if (typeof CatalogueSections !== 'undefined' && typeof CatalogueSections.knownOutOfStock === 'function') return CatalogueSections.knownOutOfStock(product);
    const text = (String(product && product.inventory_status || '') + ' ' + String(product && product.stock_label || '')).toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return /\bout of stock\b|\bunavailable\b|\bsold out\b/.test(text);
  }
  function participantFields(index, quantity, participants) {
    const people = Array.isArray(participants) ? participants : [];
    let html = '';
    for (let seat = 0; seat < quantity; seat += 1) {
      const person = people[seat] || {};
      html += '<div class="form-grid"><div class="field"><label>Student ' + (seat + 1) + ' first name</label><input data-crc-first="' + index + '" data-crc-seat="' + seat + '" value="' + esc(person.firstName || '') + '" maxlength="80"></div><div class="field"><label>Student ' + (seat + 1) + ' last name</label><input data-crc-last="' + index + '" data-crc-seat="' + seat + '" value="' + esc(person.lastName || '') + '" maxlength="80"></div><div class="field"><label>Student ' + (seat + 1) + ' email</label><input type="email" data-crc-email="' + index + '" data-crc-seat="' + seat + '" value="' + esc(person.email || '') + '" maxlength="254"></div></div>';
    }
    return html;
  }
  function add(items, selectedServices = []) {
    if (busy) throw new Error('Wait for the current quote request to finish.');
    const cart = read();
    for (const item of items) {
      if (!item || typeof item.productId !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Quantity must be between 1 and 99.');
      const existing = cart.items.find(entry => entry.productId === item.productId);
      if (existing && existing.quantity + item.quantity > 99) throw new Error('Maximum quantity is 99 per product.');
      if (existing) existing.quantity += item.quantity;
      else cart.items.push({ productId:item.productId, quantity:item.quantity, participants:Array.isArray(item.participants) ? item.participants : [] });
      const stored = cart.items.find(entry => entry.productId === item.productId);
      if (item.soteriaReady && stored) {
        stored.soteriaReady = normalizeReady(item.soteriaReady);
        cart.soteriaReady = stored.soteriaReady;
      }
    }
    if (cart.items.length > 30) throw new Error('A quote can contain up to 30 products.');
    cart.services = [...new Set([...cart.services, ...selectedServices.filter(service => services.includes(service))])];
    cart.requestId = '';
    notice = '';
    write(cart);
  }
  function addPackage(items) {
    add(items.filter(item => item.productId).map(item => ({ productId:item.productId, quantity:item.quantity })), items.filter(item => item.type === 'service').map(item => item.name));
  }
  function refreshPreservingContact() {
    const form = document.getElementById('quote-cart-form');
    const values = form ? Object.fromEntries(new FormData(form)) : null;
    render();
    const updated = document.getElementById('quote-cart-form');
    if (values && updated) for (const [name, value] of Object.entries(values)) if (updated.elements[name]) updated.elements[name].value = value;
  }
  function pricedRows(cart) {
    const catalog = products();
    const eligible = product => !!product && product.enabled !== false && product.checkout_verified === true && product.price_verified === true && product.fulfillment_verified === true && product.shipping_verified === true && ['buy_now','deposit_only'].includes(product.mode) && product.currency === 'cad' && Number.isSafeInteger(product.amount) && product.amount >= 50 && !stockBlocksPurchase(product);
    const resolved = cart.items.map(item => ({ item, product:catalog.find(entry => entry.id === item.productId) }));
    const quantityOk = row => Number.isInteger(row.item.quantity) && row.item.quantity >= 1 && row.item.quantity <= 99;
    const devices = resolved.filter(row => row.product && AedCatalog.build([row.product]).aeds.length);
    const incompatible = resolved.filter(row => row.product && AedCatalog.build([row.product]).accessories.length && devices.length && !devices.some(device => AedCatalog.compatible(device.product, row.product)));
    const buy = resolved.filter(row => eligible(row.product) && quantityOk(row) && !incompatible.includes(row));
    const held = resolved.filter(row => !buy.includes(row));
    const canCheckout = !legacyError && buy.length > 0 && buy.length <= 30 && new Set(buy.map(row => row.item.productId)).size === buy.length;
    return { catalog, resolved, buy, held, canCheckout };
  }
  function selectedFulfilment() {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function' || typeof document.querySelector !== 'function') return 'ship';
    const choice = document.getElementById('install-choice');
    if (!choice || choice.hidden) return 'ship';
    const selected = document.querySelector('input[name="fulfilment"]:checked');
    return selected && selected.value === 'install' ? 'install' : 'ship';
  }
  function selectedShippingOptions() {
    const fulfilment = selectedFulfilment();
    const options = { fulfilment };
    if (fulfilment === 'install' || typeof document === 'undefined' || typeof document.querySelector !== 'function') return options;
    const service = document.querySelector('input[name="shipping-service"]:checked');
    const cents = service && service.dataset ? Number(service.dataset.shippingCents) : NaN;
    if (Number.isInteger(cents) && cents >= 0) {
      options.shippingCents = cents;
      options.shippingSource = service.value === 'flat' ? 'flat' : 'selected';
      if (service.dataset.shippingLabel) options.shippingLabel = service.dataset.shippingLabel;
    }
    return options;
  }
  function checkoutSummaryMarkup(buy) {
    const totals = CheckoutTotals.summarizeCheckout(buy.map(row => ({ ...row.product, quantity: row.item.quantity })), selectedShippingOptions());
    return '<h2>Order summary</h2>' + CheckoutTotals.markup(totals, money);
  }
  function updateCheckoutSummary() {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
    const box = document.getElementById('cart-checkout-summary');
    if (!box) return;
    const selection = pricedRows(read());
    if (!selection.canCheckout) return;
    box.innerHTML = checkoutSummaryMarkup(selection.buy);
  }
  function guardFields(id) {
    if (typeof quoteGuardMarkup === 'function') return quoteGuardMarkup(id);
    return '<div class="quote-hp" aria-hidden="true"><label for="'+id+'">Website</label><input id="'+id+'" name="company_website" type="text" tabindex="-1" autocomplete="off" value=""></div><input type="hidden" name="formRenderedAt" value="'+Date.now()+'">';
  }
  function renderPage() {
    const cart = read();
    const selection = pricedRows(cart);
    const catalog = selection.catalog;
    const resolved = selection.resolved;
    const buy = selection.buy;
    const held = selection.held;
    const canCheckout = selection.canCheckout;
    const heldNames = held.map(row => row.product && row.product.name || 'An item').concat(canCheckout ? cart.services : []);
    const heldNote = canCheckout && heldNames.length ? '<p class="notice" data-checkout-held>Not included in checkout. Request these separately: '+heldNames.map(esc).join(', ')+'.</p>' : '';
    const availabilityNote = buy.some(row => String(row.product && row.product.inventory_status || '').toLowerCase()==='availability_unknown') ? '<p class="notice" data-availability-note>Availability confirmed after order; we\'ll contact you if there\'s a delay.</p>' : '';
    const hasAed = resolved.some(row => row.product && (row.product.installation_group === 'aed' || AedCatalog.build([row.product]).aeds.length));
    const installBlock = hasAed ? '<div class="card" id="install-offer"><h2>Free installation</h2><p id="install-rule">Free installation by Soteria for postal codes starting with N (Southwestern Ontario)</p><p id="install-status"></p><p>Includes Soteria Ready Bronze: Purchase your AED from us, and we keep track of your pad and battery expiry dates and send you a reorder reminder email. Replacement pads and batteries are not included.</p><div class="form-grid"><div class="field"><label for="install-line1">Shipping address</label><input id="install-line1" autocomplete="address-line1"></div><div class="field"><label for="install-city">City</label><input id="install-city"></div><div class="field"><label for="install-province">Province</label><input id="install-province" maxlength="40"></div><div class="field"><label for="install-postal">Postal code</label><input id="install-postal" placeholder="N6A 1A1"></div></div><div id="install-choice" hidden><p id="install-copy"></p></div><div id="shipping-rates"></div></div>' : '';
    const hasCourse = buy.some(row => isRedCrossCourse(row.product)) || resolved.some(row => isRedCrossCourse(row.product));
    const rows = cart.items.map((item, index) => {
      const product = catalog.find(entry => entry.id === item.productId);
      const sku = product && AedCatalog.partNumber(product);
      const course = isRedCrossCourse(product);
      const thumb = product && typeof CatalogueSections !== 'undefined' ? CatalogueSections.productImageMarkup(product, esc).replace('product-image', 'product-image cart-thumb') : '';
      const device = product && (product.category_id === 'aed-devices' || (product.category === 'AED Devices' || product.category === 'AEDs') || product.installation_group === 'aed' || (typeof AedCatalog !== 'undefined' && AedCatalog.build([product]).aeds.length));
      const ready = item.soteriaReady ? normalizeReady(item.soteriaReady) : (device ? (cartReady(cart) || normalizeReady('')) : null);
      return '<tr><td>'+thumb+esc(product?.name || 'Product no longer available')+(sku?'<br><small>Manufacturer part: '+esc(sku)+'</small>':'')+(ready?'<br><small class="cart-ready-note">'+esc(ready.label)+'</small>':'')+(course?'<div id="crc-seats-'+index+'">'+participantFields(index, item.quantity, item.participants)+'</div>':'')+'</td><td><label>'+(course?'Seats':'Quantity')+' <input type="number" min="1" max="99" value="'+esc(item.quantity)+'" data-quote-quantity="'+index+'"></label></td><td><button class="btn secondary" type="button" data-quote-remove="'+index+'">Remove</button></td></tr>';
    }).join('');
    const selectedServices = cart.services.length ? '<fieldset><legend>Selected services</legend>'+cart.services.map(service=>'<label><input type="checkbox" data-quote-service value="'+esc(service)+'" checked> '+esc(service)+'</label>').join(' ')+'</fieldset>' : '';
    return hero('Cart','Review your selections and request a quote.','Contact Us')+'<section class="section"><div id="quote-cart-notice" role="status">'+(notice?'<p class="notice">'+esc(notice)+'</p>':'')+(legacyError?'<p class="notice" role="alert">'+esc(legacyError)+' Your previous cart has been preserved on this device.</p>':'')+'</div>'+(hasCourse?'<p>You\'ll receive course access within 24 hours of payment</p><p>Online courses are non-refundable.</p>':'')+(cart.items.length?'<div class="table-wrap"><table><thead><tr><th>Product</th><th>Quantity</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+selectedServices+heldNote+availabilityNote+(canCheckout?'<div class="card" id="cart-checkout-summary">'+checkoutSummaryMarkup(buy)+'</div><button class="btn" type="button" data-unified-checkout>Checkout</button><div id="unified-checkout-message" role="status"></div>':'<button class="btn" type="submit" form="quote-cart-form">Request a quote for this cart</button>')+installBlock+'<form id="quote-cart-form" class="card"><h2>Request a Quote</h2>'+guardFields('qc-website')+'<div class="form-grid"><div class="field"><label for="qc-name">Name</label><input id="qc-name" name="name" required maxlength="150"></div><div class="field"><label for="qc-org">Organization</label><input id="qc-org" name="organization" maxlength="150"></div><div class="field"><label for="qc-email">Email</label><input id="qc-email" name="email" type="email" required maxlength="254"></div><div class="field"><label for="qc-phone">Phone</label><input id="qc-phone" name="phone" type="tel" maxlength="50"></div><div class="field full"><label for="qc-location">Delivery location</label><input id="qc-location" name="deliveryLocation" maxlength="200"></div><div class="field full"><label for="qc-message">Additional instructions</label><textarea id="qc-message" name="message" maxlength="2000"></textarea></div></div>'+(canCheckout?'<button class="btn" type="submit">Submit Quote Request</button>':'')+'<div id="quote-cart-message" role="status"></div></form>':'<p>Your cart is empty.</p>')+'<div class="actions"><a class="btn secondary" href="/shop" data-link>Continue Shopping</a></div></section>';
  }
  function bindAddressComplete() {
    const key = typeof siteSettings !== 'undefined' ? String(siteSettings.addressCompleteKey || '').trim() : '';
    const url = typeof AddressComplete !== 'undefined' ? AddressComplete.scriptUrl(key) : '';
    if (!url || document.getElementById('addresscomplete-script')) return;
    const script = document.createElement('script');
    script.id = 'addresscomplete-script';
    script.src = url;
    script.onload = function () {
      if (!window.pca || !window.pca.Address || document.getElementById('addresscomplete-bound')) return;
      const marker = document.createElement('span');
      marker.id = 'addresscomplete-bound';
      marker.hidden = true;
      document.body.appendChild(marker);
      const control = new window.pca.Address([
        { element: 'install-line1', field: 'Line1' },
        { element: 'install-city', field: 'City', mode: window.pca.fieldMode && window.pca.fieldMode.POPULATE },
        { element: 'install-province', field: 'ProvinceName', mode: window.pca.fieldMode && window.pca.fieldMode.POPULATE },
        { element: 'install-postal', field: 'PostalCode', mode: window.pca.fieldMode && window.pca.fieldMode.POPULATE }
      ], { key: key });
      if (control && control.listen) control.listen('populate', function () { refreshInstallation(); });
    };
    document.head.appendChild(script);
  }
  async function loadShippingRates() {
    const request = ++shippingRequest;
    const box = document.getElementById('shipping-rates');
    const current = () => request === shippingRequest;
    if (!box) { if (current()) updateCheckoutSummary(); return; }
    const postal = (document.getElementById('install-postal') || {}).value || '';
    const installChosen = selectedFulfilment() === 'install';
    if (installChosen || typeof AddressComplete === 'undefined' || !AddressComplete.canadianPostal(postal)) { if (!current()) return; box.innerHTML = ''; updateCheckoutSummary(); return; }
    const previous = (document.querySelector('input[name="shipping-service"]:checked') || {}).value || '';
    try {
      const response = await fetch('/api/shipping-rates', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ postal, fulfilment: 'ship', items: read().items }) });
      const result = await jsonResponse(response);
      if (!current() || selectedFulfilment() === 'install') return;
      const services = result && Array.isArray(result.services) ? result.services : [];
      if (!response.ok || !services.length) { box.innerHTML = result && result.message ? '<p>'+esc(result.message)+'</p>' : ''; updateCheckoutSummary(); return; }
      const picked = services.some(service => service.code === previous) ? previous : services[0].code;
      box.innerHTML = (result.message ? '<p>'+esc(result.message)+'</p>' : '') + services.map(service => '<label><input type="radio" name="shipping-service" value="'+esc(service.code)+'" data-shipping-cents="'+Number(service.priceCents)+'" data-shipping-label="'+esc(service.name)+'"'+(service.code===picked?' checked':'')+'> '+esc(service.name)+' <strong>'+money(service.priceCents)+'</strong>'+(service.expectedDelivery ? ' · '+esc(service.expectedDelivery) : '')+(service.transitDays ? ' · '+esc(service.transitDays)+' day transit' : '')+'</label>').join(' ');
    } catch (error) { if (current() && selectedFulfilment() !== 'install') box.innerHTML = ''; }
    if (current()) updateCheckoutSummary();
  }
  async function refreshInstallation() {
    const choice = document.getElementById('install-choice');
    if (!choice) return;
    const province = (document.getElementById('install-province') || {}).value || '';
    const postal = (document.getElementById('install-postal') || {}).value || '';
    const productIds = read().items.map(item => item.productId);
    const rule = document.getElementById('install-rule');
    const eligibleNow = typeof InstallationEligibility !== 'undefined' && InstallationEligibility.installationEligible(postal);
    if (rule && typeof InstallationEligibility !== 'undefined') rule.textContent = postal && !eligibleNow ? InstallationEligibility.ineligibleCopy : InstallationEligibility.eligibleCopy;
    bindAddressComplete();
    if (!postal || !productIds.length) { choice.hidden = true; loadShippingRates(); return; }
    if (typeof InstallationEligibility !== 'undefined' && !eligibleNow) { choice.hidden = true; loadShippingRates(); return; }
    try {
      const response = await fetch('/api/installation-preview', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ province, postal, productIds }) });
      const result = await jsonResponse(response);
      if (!response.ok || !result.eligible) { choice.hidden = true; if (rule && result && result.ineligibleCopy) rule.textContent = result.ineligibleCopy; loadShippingRates(); return; }
      choice.hidden = false;
      if (rule && result && result.eligibleCopy) rule.textContent = result.eligibleCopy;
      const copy = document.getElementById('install-copy');
      const ship = result.fulfilment && result.fulfilment.ship;
      const install = result.fulfilment && result.fulfilment.install;
      const previous = (document.querySelector('input[name="fulfilment"]:checked') || {}).value || 'ship';
      if (copy && ship && install) copy.innerHTML = '<label><input type="radio" name="fulfilment" value="install"'+(previous==='install'?' checked':'')+'> '+esc(install.label)+'</label> <label><input type="radio" name="fulfilment" value="ship"'+(previous==='ship'?' checked':'')+'> '+esc(ship.label)+'</label>';
      loadShippingRates();
    } catch (error) { choice.hidden = true; loadShippingRates(); }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-quote-add]');
    if (button) {
      const product = products().find(item => item.id === button.dataset.quoteAdd);
      const input = button.closest('article, .card')?.querySelector('[data-quote-card-quantity]');
      try {
        if (!product) throw new Error('This product is no longer available.');
        if (stockBlocksPurchase(product)) throw new Error('This item is out of stock. Please request a quote.');
        add([{ productId:product.id, quantity:Number(input?.value || 1) }]);
        button.textContent = 'Added to Cart';
      } catch (error) { button.textContent = error.message; }
    }
    const remove = event.target.closest('[data-quote-remove]');
    if (remove && !busy) { const cart = read(); cart.items.splice(Number(remove.dataset.quoteRemove), 1); if (!cart.items.length) { cart.services = []; cart.soteriaReady = null; } else if (!cart.items.some(item => item.soteriaReady)) cart.soteriaReady = null; cart.requestId = ''; write(cart); refreshPreservingContact(); }
    const inlineQuote = event.target.closest('[data-aed-inline-quote]');
    if (inlineQuote) {
      const root = inlineQuote.closest('#aed-inline-config') || document.getElementById('aed-inline-config');
      const product = products().find(item => item.id === inlineQuote.dataset.aedInlineQuote);
      try {
        if (!product) throw new Error('This product is no longer available.');
        if (typeof AedInline === 'undefined') throw new Error('This AED cannot be configured right now.');
        const chosen = AedInline.selection(root, product, products());
        const href = AedInline.quoteHref(product, chosen);
        if (typeof go === 'function') go(href);
        else location.href = href;
      } catch (error) { inlineQuote.textContent = error.message; }
    }
    const inlineAdd = event.target.closest('[data-aed-inline-add]');
    if (inlineAdd) {
      const root = inlineAdd.closest('#aed-inline-config') || document.getElementById('aed-inline-config');
      const product = products().find(item => item.id === inlineAdd.dataset.aedInlineAdd);
      try {
        if (!product) throw new Error('This product is no longer available.');
        if (stockBlocksPurchase(product)) throw new Error('This item is out of stock. Please request a quote.');
        if (typeof AedInline === 'undefined') throw new Error('This AED cannot be configured right now.');
        const chosen = AedInline.selection(root, product, products());
        for (const item of chosen.items) {
          const row = products().find(entry => entry.id === item.productId);
          if (!row) throw new Error('A selected add-on is no longer available.');
          if (stockBlocksPurchase(row)) throw new Error('This item is out of stock. Please request a quote.');
        }
        add(chosen.items);
        inlineAdd.textContent = 'Added to Cart';
      } catch (error) { inlineAdd.textContent = error.message; }
    }
    const packageButton = event.target.closest('[data-quote-add-package]');
    if (packageButton) {
      try { const items = configuratorItems(); if (!items.some(item => item.type === 'aed')) throw new Error('Choose an AED first.'); addPackage(items); go('/cart'); }
      catch (error) { setMessage('aed-configurator-message','<div class="notice" role="alert">'+esc(error.message)+'</div>'); }
    }
  });
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-unified-checkout]');
    if (!button || busy) return;
    busy = true; button.disabled = true;
    try {
      const cart = read();
      if (legacyError) throw new Error('Please request a quote for this cart.');
      const catalog = products();
      const rows = cart.items.map(item => ({ item, product: catalog.find(entry => entry.id === item.productId) }));
      const ok = product => !!product && product.enabled !== false && product.checkout_verified === true && product.price_verified === true && product.fulfillment_verified === true && product.shipping_verified === true && ['buy_now','deposit_only'].includes(product.mode) && product.currency === 'cad' && Number.isSafeInteger(product.amount) && product.amount >= 50 && !stockBlocksPurchase(product);
      const devices = rows.filter(row => row.product && AedCatalog.build([row.product]).aeds.length);
      const buy = rows.filter(row => ok(row.product) && Number.isInteger(row.item.quantity) && row.item.quantity >= 1 && row.item.quantity <= 99 && !(AedCatalog.build([row.product]).accessories.length && devices.length && !devices.some(device => AedCatalog.compatible(device.product, row.product))));
      if (!buy.length) throw new Error('Please request a quote for this cart.');
      for (const row of buy) {
        if (!isRedCrossCourse(row.product)) continue;
        const people = Array.isArray(row.item.participants) ? row.item.participants : [];
        if (people.length !== row.item.quantity || people.some((person) => !String(person.firstName || '').trim() || !String(person.lastName || '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(person.email || '').trim()))) throw new Error('Enter a first name, last name, and email for each course seat.');
      }
      const postal = document.getElementById('install-postal'), fulfilment = selectedFulfilment();
      const service = fulfilment === 'install' ? null : document.querySelector('input[name="shipping-service"]:checked');
      const hasAed = buy.some(row => row.product && (row.product.installation_group === 'aed' || row.product.category_id === 'aed-devices' || row.product.category === 'AED Devices' || row.product.category === 'AEDs' || AedCatalog.build([row.product]).aeds.length));
      const ready = cartReady(cart) || (hasAed ? normalizeReady('') : null);
      const response = await fetch('/api/create-checkout-session', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ items:buy.map(row => ({ productId:row.item.productId, quantity:row.item.quantity, participants:row.item.participants })), fulfilment: fulfilment, installationRequested: fulfilment === 'install', shippingService: service ? service.value : '', shippingAddress: { country:'CA', line1:(document.getElementById('install-line1')||{}).value||'', city:(document.getElementById('install-city')||{}).value||'', province:(document.getElementById('install-province')||{}).value||'', postal: postal ? postal.value : '' }, soteriaReady: ready || undefined }) });
      const result = await jsonResponse(response);
      if (!response.ok) throw new Error(result.error || 'Checkout is not available.');
      if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.beginCheckout(result.order);
      location.href = result.url;
    } catch (error) { setMessage('unified-checkout-message','<p class="notice" role="alert">'+esc(error.message)+'</p>'); }
    finally { busy = false; button.disabled = false; }
  });
  document.addEventListener('input', event => {
    if (!event.target.matches || !event.target.matches('[data-crc-first], [data-crc-last], [data-crc-email]')) return;
    const cart = read();
    const index = Number(event.target.dataset.crcFirst || event.target.dataset.crcLast || event.target.dataset.crcEmail);
    const seat = Number(event.target.dataset.crcSeat);
    const item = cart.items[index];
    if (!item) return;
    if (!Array.isArray(item.participants)) item.participants = [];
    while (item.participants.length <= seat) item.participants.push({ firstName:'', lastName:'', email:'' });
    if (event.target.matches('[data-crc-first]')) item.participants[seat].firstName = event.target.value;
    else if (event.target.matches('[data-crc-last]')) item.participants[seat].lastName = event.target.value;
    else item.participants[seat].email = event.target.value;
    cart.requestId = '';
    write(cart);
  });
  document.addEventListener('change', event => {
    if (event.target.matches && event.target.matches('input[name="fulfilment"]')) { loadShippingRates(); return; }
    if (event.target.matches && event.target.matches('input[name="shipping-service"]')) { updateCheckoutSummary(); return; }
    if (busy) return;
    if (event.target.matches('[data-quote-service]')) {
      const cart = read(), service = event.target.value;
      if (!event.target.checked) cart.services = cart.services.filter(item => item !== service);
      else if (services.includes(service) && !cart.services.includes(service)) cart.services.push(service);
      cart.requestId = ''; write(cart); return;
    }
    if (event.target.matches('#install-postal, #install-line1, #install-city, #install-province')) { refreshInstallation(); return; }
    if (!event.target.matches('[data-quote-quantity]')) return;
    const cart = read(), index = Number(event.target.dataset.quoteQuantity), quantity = Number(event.target.value);
    if (cart.items[index] && Number.isInteger(quantity) && quantity >= 1 && quantity <= 99) {
      cart.items[index].quantity = quantity;
      cart.requestId = '';
      write(cart);
      const seats = document.getElementById('crc-seats-' + index);
      if (seats) seats.innerHTML = participantFields(index, quantity, cart.items[index].participants);
      updateCheckoutSummary();
      loadShippingRates();
    }
    else if (cart.items[index]) event.target.value = cart.items[index].quantity;
  });
  document.addEventListener('submit', async event => {
    if (event.target.id !== 'quote-cart-form') return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    const button = event.target.querySelector('button[type=submit]') || event.submitter;
    const label = button ? button.textContent : '';
    if (button) { button.disabled = true; button.textContent = 'Submitting...'; }
    try {
      const cart = read();
      if (legacyError) throw new Error('Please resolve the previous cart before submitting.');
      if (!cart.items.length) throw new Error('Your cart is empty.');
      for (const item of cart.items) {
        const product = products().find(entry => entry.id === item.productId);
        if (!isRedCrossCourse(product)) continue;
        const people = Array.isArray(item.participants) ? item.participants : [];
        if (people.length !== item.quantity || people.some(person => !String(person.firstName || '').trim() || !String(person.lastName || '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(person.email || '').trim()))) throw new Error('Enter a first name, last name, and email for each course seat.');
      }
      if (!cart.requestId) { cart.requestId = crypto.randomUUID(); write(cart); }
      const data = Object.fromEntries(new FormData(event.target));
      const response = await fetch('/api/quote-request', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ ...data, serviceInterest:'Equipment', requestId:cart.requestId, quoteCart:{ items:cart.items, services:cart.services } }) });
      const result = await jsonResponse(response);
      if (!response.ok) throw new Error(result.error || 'Your quote request could not be submitted.');
      write({ items:[], services:[], requestId:'' });
      notice = 'Quote request received. Soteria Services will follow up.';
      if (typeof SoteriaAnalytics !== 'undefined') SoteriaAnalytics.generateLead('quote');
      render();
    } catch (error) { setMessage('quote-cart-message','<p class="notice" role="alert">'+esc(error.message || 'Your quote request could not be submitted.')+'</p>'); }
    finally { busy = false; if (button) { button.disabled = false; button.textContent = label; } }
  }, true);
  migrateLegacy();
  updateCount();
  return { read, add, addPackage, renderPage, updateCount, refreshInstallation };
})();
