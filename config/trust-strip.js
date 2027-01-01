// Trust strip. Josh edits this file.
// Do not name suppliers or say where products come from.
//
// Each item needs:
//   id       stable name, not shown
//   enabled  true to show it, false to hide it
//   label    visible text. An empty label never renders.
//   icon     lock, calendar, pin, box, star, shield, people, heart, or badge
//   href     optional. Internal paths start with /. External links must be https.
//
// linkRequired items stay hidden until href is an https URL.
// Notes in the comments are for editing. They are not shown on the site.
// Do not invent claims, counts, guarantees, or partner logos.
// Icons are generic. Do not paste Stripe, Google, or Red Cross logo artwork.
// Do not mention Soteria Pulse. This site markets Soteria Ready only.
// Do not add a phone number. The only contact email that can be shown is josh@soteriaservices.net.

var TrustStrip = (function () {
  var items = [
    // Checkout creates a Stripe hosted Checkout session and sends the browser to session.url.
    {
      id: 'stripe-checkout',
      enabled: true,
      label: 'Secure checkout by Stripe',
      icon: 'lock',
      href: ''
    },
    // Footer says "Established 2017". The founding month is not published, so this stays "Since 2017".
    {
      id: 'since-2017',
      enabled: true,
      label: 'Since 2017',
      icon: 'calendar',
      href: ''
    },
    // About calls Soteria a Canadian company, and the public site serves Ontario.
    // Wallaceburg and Chatham-Kent are not published as the business address. Chatham-Kent is a training service area.
    {
      id: 'ontario',
      enabled: true,
      label: 'Canadian company in Ontario',
      icon: 'pin',
      href: ''
    },
    // Authorized training partner and reseller only. Do not add endorsement,
    // ownership, certification, a Red Cross logo, or a second badge.
    {
      id: 'red-cross-reseller',
      enabled: true,
      label: 'Authorized training partner and reseller of the Canadian Red Cross',
      icon: 'badge',
      href: '/online-courses'
    },
    // Disabled until the Google Business Profile URL is known. An empty href never renders.
    {
      id: 'google-reviews',
      enabled: false,
      label: 'Google reviews',
      icon: 'star',
      href: '',
      linkRequired: true
    },
    // Disabled. No satisfaction or money-back policy is published. Write the exact policy before enabling.
    {
      id: 'satisfaction-guarantee',
      enabled: false,
      label: '',
      icon: 'shield',
      href: ''
    },
    // Disabled. No client count is published. Do not invent a number.
    {
      id: 'clients-served',
      enabled: false,
      label: '',
      icon: 'people',
      href: ''
    },
    // Disabled. No AED deployment count is published. Do not invent a number.
    {
      id: 'aeds-deployed',
      enabled: false,
      label: '',
      icon: 'heart',
      href: ''
    },
    // Disabled. The red-cross-reseller label already states the training partner and reseller relationship.
    {
      id: 'training-partner',
      enabled: false,
      label: '',
      icon: 'badge',
      href: ''
    }
  ];

  var icons = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="1.5"></rect><path d="M8 3.5v4M16 3.5v4M4 10h16"></path>',
    pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"></path><circle cx="12" cy="10" r="2.1"></circle>',
    box: '<path d="M3.5 8 12 4.2 20.5 8 12 11.8 3.5 8z"></path><path d="M3.5 8v8L12 19.8 20.5 16V8"></path><path d="M12 11.8V19.8"></path>',
    star: '<path d="M12 3.6 14.4 8.7 20 9.5 15.9 13.4 16.9 19 12 16.3 7.1 19 8.1 13.4 4 9.5 9.6 8.7 12 3.6z"></path>',
    shield: '<path d="M12 3.2 19 6v5.7c0 4.2-2.8 7.1-7 8.6-4.2-1.5-7-4.4-7-8.6V6l7-2.8z"></path>',
    people: '<circle cx="9" cy="8" r="2.2"></circle><circle cx="16" cy="9" r="1.7"></circle><path d="M4.6 18.2c.5-2.5 2.3-3.8 4.4-3.8s3.9 1.3 4.4 3.8"></path><path d="M13.2 14.8c1.2-.4 2.5-.3 3.5.5 1 .8 1.6 1.8 1.9 3"></path>',
    heart: '<path d="M12 19.2s-6.6-4.1-6.6-8.2a3.6 3.6 0 0 1 6.6-2 3.6 3.6 0 0 1 6.6 2c0 4.1-6.6 8.2-6.6 8.2z"></path>',
    badge: '<circle cx="12" cy="9.5" r="4.6"></circle><path d="M9.2 13.6 8.2 20 12 17.8 15.8 20 14.8 13.6"></path>'
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function usableHref(item) {
    var href = String(item && item.href || '').trim();
    if (!href || /[\s<>"']/.test(href)) return '';
    if (/^mailto:josh@soteriaservices\.net$/i.test(href)) return 'mailto:josh@soteriaservices.net';
    var external = /^https:\/\//i.test(href);
    var internal = /^\/(?!\/)/.test(href);
    if (item.linkRequired) return external ? href : '';
    if (external || internal) return href;
    return '';
  }

  var allowedEmail = 'josh@soteriaservices.net';

  function mentionsPulse(value) {
    return /pulse/i.test(String(value || ''));
  }

  function phoneLike(value) {
    var text = String(value || '');
    if (/tel:/i.test(text) || /\bphone\b/i.test(text)) return true;
    return /(?:\+?\d[\d\s().-]{7,}\d)/.test(text);
  }

  function foreignEmail(value) {
    var found = String(value || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig) || [];
    return found.some(function (email) { return email.toLowerCase() !== allowedEmail; });
  }

  function blocked(item) {
    var fields = [item && item.id, item && item.label, item && item.href, item && item.icon].join(' ');
    if (mentionsPulse(fields) || phoneLike(fields) || foreignEmail(fields)) return true;
    var href = String(item && item.href || '').trim();
    if (href && !usableHref(item)) return true;
    return false;
  }

  function visible(item) {
    if (!item || item.enabled !== true) return false;
    if (!String(item.label || '').trim()) return false;
    if (blocked(item)) return false;
    if (item.linkRequired && !usableHref(item)) return false;
    return true;
  }

  function icon(name) {
    var body = icons[name] || icons.badge;
    return '<svg class="trust-strip-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  }

  function partnerLogo() {
    return '<img class="trust-strip-partner-logo" src="/assets/crc-training-partner-logo.jpg" alt="Canadian Red Cross Training Partner" width="716" height="283">';
  }

  function itemHtml(item, partnerLogoOnHome) {
    var href = usableHref(item);
    var body = icon(item.icon) + '<span class="trust-strip-label">' + esc(item.label) + '</span>';
    var row;
    if (!href) row = '<span class="trust-strip-item">' + body + '</span>';
    else {
      var external = /^https:\/\//i.test(href);
      var attrs = external ? ' target="_blank" rel="noopener noreferrer"' : ' data-link';
      var note = external ? '<span class="trust-strip-external"> (opens in a new tab)</span>' : '';
      row = '<a class="trust-strip-item" href="' + esc(href) + '"' + attrs + '>' + body + note + '</a>';
    }
    if (partnerLogoOnHome && item.id === 'red-cross-reseller') {
      return '<li class="trust-strip-partner">' + partnerLogo() + row + '</li>';
    }
    return '<li>' + row + '</li>';
  }

  function htmlFrom(list, options) {
    var shown = (Array.isArray(list) ? list : []).filter(visible);
    if (!shown.length) return '';
    var partnerLogoOnHome = !!(options && options.partnerLogo);
    return '<section class="trust-strip" id="trust-strip" aria-label="Company highlights"><ul>' + shown.map(function (item) { return itemHtml(item, partnerLogoOnHome); }).join('') + '</ul></section>';
  }

  function html(options) {
    return htmlFrom(items, options);
  }

  function injectIntoMain(pageHtml, inner) {
    var next = String(pageHtml || '');
    var body = String(inner || '');
    if (!body) return next;
    var filled = '<main id="app">' + body + '</main>';
    if (next.indexOf(filled) !== -1) return next;
    if (next.indexOf('<main id="app"></main>') === -1) throw new Error('Trust strip HTML is missing an empty <main id="app">.');
    return next.replace('<main id="app"></main>', filled);
  }

  return {
    items: items,
    html: html,
    htmlFrom: htmlFrom,
    injectIntoMain: injectIntoMain
  };
})();

if (typeof module !== 'undefined') module.exports = TrustStrip;
