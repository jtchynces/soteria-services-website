// Combine split AED versions into one shop listing.
// Each variant keeps its own product id, price, part number, and checkout line.
var AedVariants = (function () {
  var GROUPS = [
    {
      id: 'defibtech-lifeline',
      name: 'Defibtech Lifeline AED',
      brand: 'Defibtech',
      padsQuery: 'Lifeline',
      options: [
        { id: 'sos-defibtech-lifeline', part: 'DCF-100', label: 'Basic' },
        { id: 'sos-aed-dcf-e100', part: 'DCF-E100', label: 'Package' }
      ]
    },
    {
      id: 'defibtech-lifeline-view',
      name: 'Defibtech Lifeline View AED',
      brand: 'Defibtech',
      padsQuery: 'Lifeline View',
      options: [
        { id: 'sos-lifeline-view', part: 'DCF-E2310CA', label: 'Basic' },
        { id: 'sos-aed-dcf-e2310pca', part: 'DCF-E2310PCA', label: 'Package, bilingual' }
      ]
    },
    {
      id: 'stryker-cr2',
      name: 'Stryker CR2 AED',
      brand: 'Stryker',
      padsQuery: 'CR2',
      options: [
        { id: 'sos-aed-99512-000730', part: '99512-000730', label: 'Semi-Automatic' },
        { id: 'sos-aed-99512-000732', part: '99512-000732', label: 'Automatic' }
      ]
    },
    {
      id: 'philips-heartstart-onsite',
      name: 'Philips HeartStart OnSite AED',
      brand: 'Philips',
      padsQuery: 'OnSite',
      options: [
        { id: 'sos-aed-m5066a-r01-with-case-and-spare-pads', part: 'M5066A R01', label: 'R01 with case and spare pads' },
        { id: 'sos-aed-m5066a-c01-with-case', part: 'M5066A C01', label: 'C01 with case' }
      ]
    }
  ];

  function partKey(value) {
    return String(value || '').toUpperCase().replace(/\s+/g, ' ').trim();
  }

  function matchesOption(product, option) {
    if (!product || !option) return false;
    if (product.id === option.id) return true;
    var part = partKey(product.part_number);
    var want = partKey(option.part);
    return !!want && (part === want || part.indexOf(want) === 0);
  }

  function groupFor(product) {
    if (!product) return null;
    for (var i = 0; i < GROUPS.length; i++) {
      var group = GROUPS[i];
      for (var j = 0; j < group.options.length; j++) {
        if (matchesOption(product, group.options[j])) return group;
      }
    }
    return null;
  }

  function variantsFor(product, products) {
    var group = groupFor(product);
    if (!group) return product ? [product] : [];
    var list = Array.isArray(products) ? products : [];
    var found = [];
    for (var i = 0; i < group.options.length; i++) {
      var option = group.options[i];
      var match = list.find(function (item) { return matchesOption(item, option); });
      if (match) found.push(match);
    }
    return found.length ? found : [product];
  }

  function optionLabel(product, group) {
    var current = group || groupFor(product);
    if (!current || !product) return product && product.name || '';
    for (var i = 0; i < current.options.length; i++) {
      if (matchesOption(product, current.options[i])) return current.options[i].label;
    }
    return product.name || '';
  }

  function listingName(product) {
    var group = groupFor(product);
    return group ? group.name : (product && product.name) || '';
  }

  function primaryVariant(product, products) {
    var variants = variantsFor(product, products);
    return variants[0] || product;
  }

  function collapseListings(products) {
    var list = Array.isArray(products) ? products : [];
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var product = list[i];
      var group = groupFor(product);
      if (!group) {
        out.push(product);
        continue;
      }
      if (seen[group.id]) continue;
      seen[group.id] = true;
      var variants = variantsFor(product, list);
      var selected = variants.find(function (item) { return item.id === product.id; }) || variants[0] || product;
      out.push(selected);
    }
    return out;
  }

  function padsHref(product) {
    var group = groupFor(product);
    var query = group ? group.padsQuery : String(product && (product.model || product.brand || product.name) || '').trim();
    var params = 'category=aed-pads-batteries';
    if (query) params += '&q=' + encodeURIComponent(query);
    return '/shop?' + params;
  }

  function selectorMarkup(product, products, esc) {
    var encode = esc || function (value) { return String(value || ''); };
    var group = groupFor(product);
    var variants = variantsFor(product, products);
    if (!group || variants.length < 2) return '';
    var options = variants.map(function (item) {
      var selected = item.id === product.id ? ' selected' : '';
      return '<option value="' + encode(item.id) + '"' + selected + '>' + encode(optionLabel(item, group)) + '</option>';
    }).join('');
    return '<div class="field aed-variant-field"><label for="aed-variant-' + encode(group.id) + '">Option</label><select id="aed-variant-' + encode(group.id) + '" data-aed-variant>' + options + '</select></div>';
  }

  return {
    GROUPS: GROUPS,
    groupFor: groupFor,
    variantsFor: variantsFor,
    optionLabel: optionLabel,
    listingName: listingName,
    primaryVariant: primaryVariant,
    collapseListings: collapseListings,
    padsHref: padsHref,
    selectorMarkup: selectorMarkup
  };
})();

if (typeof module !== 'undefined') module.exports = AedVariants;
if (typeof window !== 'undefined') window.AedVariants = AedVariants;
