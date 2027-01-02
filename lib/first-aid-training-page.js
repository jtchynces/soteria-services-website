const copy = require('../first-aid-training-copy');
const TrustStrip = require('../config/trust-strip');

const TITLE = copy.TITLE;
const DESCRIPTION = copy.DESCRIPTION;
const CANONICAL = 'https://www.soteriaservices.net/courses';
const OFFERING = copy.OFFERING;
const AREA = copy.AREA;

function attr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function visibleHtml() {
  return '<section class="hero"><div class="hero-inner"><div><span class="eyebrow">Prepared Today. Protected Tomorrow.</span><h1>First Aid and CPR Training in Chatham-Kent, Sarnia and Windsor</h1><p>' + attr(OFFERING) + '</p><div class="actions"><a class="btn secondary" href="/request-quote" data-link>Request a Quote</a></div></div></div></section>'
    + TrustStrip.html()
    + copy.crcPartnerHtml()
    + copy.cardHtml(attr);
}

function replaceAttr(html, pattern, value) {
  if (!pattern.test(html)) throw new Error('First aid training HTML is missing a required tag.');
  return html.replace(pattern, '$1' + attr(value) + '$2');
}

function applyFirstAidTrainingHtml(html) {
  let next = String(html);
  next = replaceAttr(next, /(<title>)[\s\S]*?(<\/title>)/, TITLE);
  next = replaceAttr(next, /(<meta name="description" content=")[^"]*(")/, DESCRIPTION);
  next = replaceAttr(next, /(<meta property="og:title" content=")[^"]*(")/, TITLE);
  next = replaceAttr(next, /(<meta property="og:description" content=")[^"]*(")/, DESCRIPTION);
  next = replaceAttr(next, /(<meta property="og:url" content=")[^"]*(")/, CANONICAL);
  next = replaceAttr(next, /(<link rel="canonical" href=")[^"]*(")/, CANONICAL);
  if (!next.includes('<main id="app"></main>') && !next.includes('<main id="app">' + visibleHtml() + '</main>')) {
    throw new Error('First aid training HTML is missing <main id="app">.');
  }
  next = next.replace('<main id="app"></main>', '<main id="app">' + visibleHtml() + '</main>');
  return next;
}

module.exports = {
  TITLE,
  DESCRIPTION,
  CANONICAL,
  OFFERING,
  AREA,
  cardHtml: copy.cardHtml,
  visibleHtml,
  applyFirstAidTrainingHtml
};
