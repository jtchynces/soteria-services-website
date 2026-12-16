// Public product addresses. Internal ids stay unchanged.
// Browser and Node. Keep this file free of top-level requires.
var ProductSlugs = (function () {
  var SLUG_MAX = 72;
  var active = null;

  function slugify(value, max) {
    var limit = max || SLUG_MAX;
    var text = String(value || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
    if (text.length > limit) text = text.slice(0, limit).replace(/-+$/, '');
    return text;
  }

  function productOf(value) {
    if (value && typeof value === 'object') return value;
    return { id: String(value || '') };
  }

  function partSlug(product) {
    return slugify(product && product.part_number, 80);
  }

  // Catalogue rows whose id is only a supplier prefix plus a part code
  // (sos-web-s01759, sos-aed-dcf-e100, sos-prestan-10076-ppa-50).
  // Name-based ids such as sos-prestan-adult-2000 are not part codes.
  function isPartCodeProduct(product) {
    var id = String(product && product.id || '');
    if (id.indexOf('sos-') !== 0) return false;
    var part = partSlug(product);
    var stem = id.slice(4);
    if (id.indexOf('sos-web-') === 0) {
      var tail = id.slice(8);
      if (!part) return true;
      return tail === part || tail.indexOf(part + '-') === 0;
    }
    if (part && (stem === part || stem === 'aed-' + part || stem === 'prestan-' + part || stem === 'web-' + part)) return true;
    if (id.indexOf('sos-aed-') === 0 && part && id.slice(8) === part) return true;
    if (id.indexOf('sos-prestan-') === 0 && part && id.slice(12) === part) return true;
    return false;
  }

  function preferredSlug(product) {
    var pinned = slugify(product && product.public_slug, 80);
    if (pinned) return pinned;
    var id = String(product && product.id || '');
    if (!id) return '';
    if (id.indexOf('sos-') !== 0) return id;
    if (!isPartCodeProduct(product)) return id.slice(4);
    var fromName = slugify(product && product.name);
    if (fromName && fromName.indexOf('sos-') !== 0) return fromName;
    var part = partSlug(product);
    if (part) return part;
    var tail = id.indexOf('sos-web-') === 0 ? id.slice(8) : id.slice(4);
    return slugify(tail, 80) || tail;
  }

  function disambiguator(product) {
    var part = partSlug(product);
    if (part) return part;
    var id = String(product && product.id || '');
    var tail = id.indexOf('sos-web-') === 0 ? id.slice(8) : (id.indexOf('sos-') === 0 ? id.slice(4) : id);
    return slugify(tail, 80) || 'item';
  }

  function compareId(a, b) {
    var left = String(a && a.id || '');
    var right = String(b && b.id || '');
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  }

  function buildIndex(products) {
    var list = (Array.isArray(products) ? products : []).filter(function (product) {
      return product && product.id && product.enabled !== false;
    });
    var byId = {};
    var bySlug = {};
    var taken = {};
    var collisions = [];
    list.forEach(function (product) {
      var id = String(product.id);
      if (id.indexOf('sos-') !== 0) {
        byId[id] = id;
        bySlug[id] = id;
        taken[id] = id;
      }
    });
    function assign(product, preferred) {
      var slug = preferred || disambiguator(product);
      var against = '';
      if (!preferred || taken[slug]) {
        var occupant = taken[slug] || '';
        against = occupant && occupant.indexOf('sos-') !== 0 ? 'existing' : 'catalogue';
        var extra = disambiguator(product);
        slug = (preferred || 'product') + '-' + extra;
        slug = slug.replace(/-{2,}/g, '-');
        var n = 2;
        while (taken[slug]) {
          slug = (preferred || 'product') + '-' + extra + '-' + n;
          slug = slug.replace(/-{2,}/g, '-');
          n += 1;
        }
        collisions.push({
          id: String(product.id),
          name: String(product.name || ''),
          preferred: preferred || '',
          slug: slug,
          part_number: String(product.part_number || ''),
          against: against
        });
      }
      if (slug.indexOf('sos-') === 0) slug = slug.replace(/^sos-+/, '') || disambiguator(product);
      taken[slug] = String(product.id);
      byId[String(product.id)] = slug;
      bySlug[slug] = String(product.id);
    }
    var identity = list.filter(function (product) {
      return String(product.id).indexOf('sos-') === 0 && !isPartCodeProduct(product);
    }).sort(compareId);
    var coded = list.filter(isPartCodeProduct).sort(compareId);
    identity.forEach(function (product) { assign(product, product.id.slice(4)); });
    coded.forEach(function (product) { assign(product, preferredSlug(product)); });
    list.forEach(function (product) {
      var id = String(product.id);
      if (!byId[id]) assign(product, preferredSlug(product));
    });
    return { byId: byId, bySlug: bySlug, collisions: collisions };
  }

  function use(products) {
    if (active && active.source === products) return active;
    var index = buildIndex(products);
    index.source = products;
    active = index;
    return active;
  }

  function publicSlug(value) {
    var product = productOf(value);
    var id = String(product.id || '');
    if (active && id && active.byId[id]) return active.byId[id];
    return preferredSlug(product) || id;
  }

  function findProduct(list, key) {
    var items = Array.isArray(list) ? list : [];
    var decoded = String(key || '');
    try { decoded = decodeURIComponent(decoded); } catch (error) { return null; }
    decoded = decoded.split('/')[0];
    if (!decoded) return null;
    var id = active && active.bySlug[decoded] ? active.bySlug[decoded] : '';
    if (!id && active && active.byId[decoded]) id = decoded;
    var i;
    if (id) {
      for (i = 0; i < items.length; i++) {
        if (items[i] && items[i].id === id) return items[i];
      }
    }
    for (i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item) continue;
      if (item.id === decoded) return item;
      var slug = active && active.byId[item.id] ? active.byId[item.id] : preferredSlug(item);
      if (slug === decoded) return item;
    }
    return null;
  }

  function legacyMap() {
    var map = {};
    if (!active) return map;
    Object.keys(active.byId).sort().forEach(function (id) {
      var slug = active.byId[id];
      if (slug && slug !== id) map[id] = slug;
    });
    return map;
  }

  function collisions() {
    return active && active.collisions ? active.collisions.slice() : [];
  }

  return {
    slugify: slugify,
    isPartCodeProduct: isPartCodeProduct,
    preferredSlug: preferredSlug,
    use: use,
    publicSlug: publicSlug,
    findProduct: findProduct,
    legacyMap: legacyMap,
    collisions: collisions
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = ProductSlugs;
