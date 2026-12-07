/* Soteria Services analytics.
   Loads gtag.js only when VITE_GA_MEASUREMENT_ID was stamped into the page
   and the visitor has accepted analytics. Consent Mode v2 defaults every
   advertising and analytics signal to denied. */
(function (window, document) {
  if (!window || !document) return;

  var MEASUREMENT_ID = /^G-[A-Z0-9]{6,20}$/;
  var STORAGE_KEY = 'soteria-analytics-consent';
  var PURCHASE_PREFIX = 'soteria-purchase:';
  var BLOCKED_KEY = /email|e-mail|phone|name|address|message|customer|organization|postal|notes/i;

  var measurementId = '';
  var choice = '';
  var banner = null;
  var statusNode = null;
  var scriptInserted = false;
  var consentDefaulted = false;
  var analyticsGrantedOnTag = false;
  var lastPage = '';
  var queue = [];
  var pendingPurchase = null;
  var sentPurchases = {};

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') window.gtag = gtag;
  }

  function readMeasurementId() {
    var meta = document.querySelector('meta[name="ga-measurement-id"]');
    var value = meta && meta.getAttribute ? String(meta.getAttribute('content') || '') : '';
    return MEASUREMENT_ID.test(value) ? value : '';
  }

  function storageGet(store, key) {
    try { return store.getItem(key); } catch (error) { return null; }
  }

  function storageSet(store, key, value) {
    try { store.setItem(key, value); } catch (error) {}
  }

  function readChoice() {
    var value = storageGet(window.localStorage, STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : '';
  }

  function writeChoice(value) {
    choice = value;
    storageSet(window.localStorage, STORAGE_KEY, value);
  }

  function sanitize(params) {
    var out = {};
    if (!params || typeof params !== 'object') return out;
    Object.keys(params).forEach(function (key) {
      if (BLOCKED_KEY.test(key)) return;
      var value = params[key];
      if (typeof value === 'number') {
        if (Number.isFinite(value)) out[key] = value;
        return;
      }
      if (typeof value !== 'string') return;
      var text = value.trim();
      if (!text || text.length > 120 || text.indexOf('@') !== -1) return;
      out[key] = text;
    });
    return out;
  }

  function consentUpdate(granted) {
    ensureGtag();
    window.gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    analyticsGrantedOnTag = !!granted;
  }

  function ensureConsentDefault() {
    ensureGtag();
    if (consentDefaulted) return;
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'denied',
      personalization_storage: 'denied',
      security_storage: 'granted',
      wait_for_update: 500
    });
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('set', 'url_passthrough', false);
    consentDefaulted = true;
  }

  function loadGoogleTag() {
    if (!measurementId || choice !== 'granted') return;
    ensureConsentDefault();
    if (!analyticsGrantedOnTag) consentUpdate(true);
    if (scriptInserted) return;
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { send_page_view: false });
    scriptInserted = true;
  }

  function deliver(name, params, beacon) {
    loadGoogleTag();
    if (choice !== 'granted' || typeof window.gtag !== 'function') return;
    var payload = sanitize(params);
    if (beacon) payload.transport_type = 'beacon';
    window.gtag('event', name, payload);
  }

  function enqueue(name, params) {
    if (queue.length >= 10) queue.shift();
    queue.push({ name: name, params: sanitize(params) });
  }

  function flushQueue() {
    var pending = queue.slice();
    queue = [];
    pending.forEach(function (item) { deliver(item.name, item.params, false); });
  }

  function pageKey() {
    var path = window.location && window.location.pathname ? window.location.pathname : '/';
    var search = window.location && window.location.search ? window.location.search : '';
    return path + search;
  }

  function pageView() {
    if (choice !== 'granted') return;
    var key = pageKey();
    if (key === lastPage) return;
    lastPage = key;
    deliver('page_view', {
      page_title: document.title || '',
      page_location: window.location && window.location.href ? window.location.href : key,
      page_path: key
    }, false);
  }

  function purchaseSent(key) {
    if (sentPurchases[key]) return true;
    return storageGet(window.sessionStorage, PURCHASE_PREFIX + key) === '1';
  }

  function markPurchase(key) {
    sentPurchases[key] = true;
    storageSet(window.sessionStorage, PURCHASE_PREFIX + key, '1');
  }

  function purchaseParams(details) {
    var input = details && typeof details === 'object' ? details : {};
    var params = {};
    var id = String(input.transactionId || '');
    if (/^cs_[A-Za-z0-9_]+$/.test(id)) params.transaction_id = id;
    if (typeof input.value === 'number' && Number.isFinite(input.value) && input.value >= 0) params.value = input.value;
    var currency = String(input.currency || '').trim().toUpperCase();
    if (/^[A-Z]{3}$/.test(currency)) params.currency = currency;
    return params;
  }

  function flushPurchase() {
    if (!pendingPurchase || purchaseSent(pendingPurchase.key)) {
      pendingPurchase = null;
      return;
    }
    var item = pendingPurchase;
    pendingPurchase = null;
    markPurchase(item.key);
    deliver('purchase', item.params, true);
  }

  function clearAnalyticsCookies() {
    var cookie = document.cookie || '';
    var host = window.location && window.location.hostname ? window.location.hostname : '';
    var parent = host.replace(/^www\./, '');
    cookie.split(';').forEach(function (part) {
      var name = part.split('=')[0].trim();
      if (name !== '_ga' && name !== '_gid' && name.indexOf('_ga_') !== 0) return;
      var expiry = name + '=; Max-Age=0; path=/';
      document.cookie = expiry;
      if (host) document.cookie = expiry + '; domain=' + host;
      if (parent) document.cookie = expiry + '; domain=.' + parent;
    });
  }

  function setStatus(message) {
    if (statusNode) statusNode.textContent = message;
  }

  function setExpanded(open) {
    var button = document.getElementById('cookie-settings');
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
    document.body.classList.remove('cookie-banner-open');
    setExpanded(false);
  }

  function showBanner(focus) {
    if (!banner) banner = buildBanner();
    var title = banner.querySelector('#cookie-banner-title');
    var text = banner.querySelector('#cookie-banner-text');
    if (choice === 'granted') {
      title.textContent = 'Analytics are on';
      text.textContent = 'Anonymous usage measurement is allowed in this browser. Reject analytics to turn it off. Advertising cookies stay off.';
    } else if (choice === 'denied') {
      text.textContent = 'Analytics are off in this browser. Accept analytics to allow anonymous usage measurement. Advertising cookies stay off.';
      title.textContent = 'Analytics are off';
    } else {
      title.textContent = 'Cookies and analytics';
      text.textContent = 'Soteria Services can use optional analytics cookies to understand how this site is used. Analytics stay off unless you accept. We do not use them for advertising, and events do not include your name, email, phone, or message. You can change this choice later.';
    }
    banner.hidden = false;
    document.body.classList.add('cookie-banner-open');
    setExpanded(true);
    if (focus) banner.focus();
  }

  function accept() {
    writeChoice('granted');
    loadGoogleTag();
    flushQueue();
    flushPurchase();
    lastPage = '';
    pageView();
    setStatus('Analytics are on for this browser.');
    hideBanner();
  }

  function reject() {
    writeChoice('denied');
    queue = [];
    pendingPurchase = null;
    if (scriptInserted) consentUpdate(false);
    clearAnalyticsCookies();
    setStatus('Analytics stay off in this browser.');
    hideBanner();
  }

  function openSettings(focus) {
    if (!measurementId) return;
    showBanner(!!focus);
  }

  function buildBanner() {
    var dialog = document.createElement('div');
    dialog.id = 'cookie-banner';
    dialog.className = 'cookie-banner';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'false');
    dialog.setAttribute('aria-labelledby', 'cookie-banner-title');
    dialog.setAttribute('aria-describedby', 'cookie-banner-text');
    dialog.tabIndex = -1;
    dialog.hidden = true;

    var inner = document.createElement('div');
    inner.className = 'cookie-banner-inner';

    var title = document.createElement('h2');
    title.id = 'cookie-banner-title';
    title.textContent = 'Cookies and analytics';

    var text = document.createElement('p');
    text.id = 'cookie-banner-text';

    var actions = document.createElement('div');
    actions.className = 'cookie-banner-actions';

    var acceptButton = document.createElement('button');
    acceptButton.type = 'button';
    acceptButton.className = 'btn';
    acceptButton.id = 'cookie-accept';
    acceptButton.textContent = 'Accept analytics';
    acceptButton.addEventListener('click', accept);

    var rejectButton = document.createElement('button');
    rejectButton.type = 'button';
    rejectButton.className = 'btn secondary';
    rejectButton.id = 'cookie-reject';
    rejectButton.textContent = 'Reject analytics';
    rejectButton.addEventListener('click', reject);

    var privacy = document.createElement('a');
    privacy.className = 'cookie-privacy';
    privacy.href = '/privacy-policy';
    privacy.setAttribute('data-link', '');
    privacy.textContent = 'Privacy Policy';

    actions.appendChild(acceptButton);
    actions.appendChild(rejectButton);
    actions.appendChild(privacy);
    inner.appendChild(title);
    inner.appendChild(text);
    inner.appendChild(actions);
    dialog.appendChild(inner);
    document.body.appendChild(dialog);

    document.addEventListener('keydown', function (event) {
      if (!banner || banner.hidden) return;
      if (event.key !== 'Escape') return;
      if (!choice) return;
      hideBanner();
    });
    return dialog;
  }

  function beginCheckout(order) {
    if (!measurementId) return;
    var params = { currency: 'CAD' };
    var cents = order && typeof order === 'object' ? Number(order.amount) : NaN;
    if (Number.isFinite(cents) && cents >= 0) params.value = Math.round(cents) / 100;
    if (choice !== 'granted') return;
    deliver('begin_checkout', params, true);
  }

  function purchase(details) {
    if (!measurementId) return;
    var params = purchaseParams(details);
    var key = params.transaction_id || 'unknown-success';
    if (purchaseSent(key)) return;
    if (choice !== 'granted') {
      pendingPurchase = { key: key, params: params };
      return;
    }
    pendingPurchase = { key: key, params: params };
    flushPurchase();
  }

  function generateLead(form) {
    if (!measurementId) return;
    var name = String(form || '').trim();
    if (!/^[a-z0-9_-]{1,40}$/i.test(name)) return;
    if (choice !== 'granted') {
      enqueue('generate_lead', { form_id: name });
      return;
    }
    deliver('generate_lead', { form_id: name }, false);
  }

  function start() {
    measurementId = readMeasurementId();
    if (!measurementId) return;
    statusNode = document.createElement('p');
    statusNode.id = 'cookie-status';
    statusNode.className = 'visually-hidden';
    statusNode.setAttribute('role', 'status');
    statusNode.setAttribute('aria-live', 'polite');
    document.body.appendChild(statusNode);
    var button = document.getElementById('cookie-settings');
    if (button) {
      button.hidden = false;
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', function () { openSettings(true); });
    }
    choice = readChoice();
    if (choice === 'granted') {
      loadGoogleTag();
      return;
    }
    if (choice === 'denied') return;
    showBanner(false);
  }

  window.SoteriaAnalytics = {
    start: start,
    pageView: pageView,
    beginCheckout: beginCheckout,
    purchase: purchase,
    generateLead: generateLead,
    openSettings: openSettings,
    readMeasurementId: readMeasurementId,
    sanitize: sanitize
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})(typeof window !== 'undefined' ? window : undefined, typeof document !== 'undefined' ? document : undefined);
