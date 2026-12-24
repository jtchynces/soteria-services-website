const Featured = (() => {
  const fallback = {
    products: [
      'DCF-E100',
      'DCF-100',
      'DCF-E2310PCA',
      'DCF-E2310CA',
      'A16M',
      'ZOLL AED PLUS',
      'ZOLL AED 3',
      'S01389',
      'S01377',
      'crc-online-whmis-2015',
      'crc-online-dogs-cats',
      'crc-online-medical-terminology'
    ],
    tiles: [
      { id: 'soteria-ready', title: 'Soteria Ready', href: '/soteria-ready', summary: 'Preparedness services tailored to your locations and equipment.' },
      { id: 'training', title: 'Training', href: '/courses', summary: 'First aid, CPR, and Professional Responder training for your organization.' },
      { id: 'consulting', title: 'Consulting', href: '/health-safety', summary: 'Workplace safety training and emergency preparedness consulting.' }
    ]
  };

  function partKey(value) {
    return String(value || '').toUpperCase().replace(/\s+/g, ' ').trim();
  }

  function hidden(product) {
    return /pulse/i.test([product && product.name, product && product.category, product && product.id].join(' '));
  }

  function resolve(products, config) {
    const source = config && Array.isArray(config.products) ? config : fallback;
    const byId = new Map();
    const byPart = new Map();
    for (const product of Array.isArray(products) ? products : []) {
      if (!product || product.enabled === false || !product.id || hidden(product)) continue;
      if (!byId.has(product.id)) byId.set(product.id, product);
      const part = partKey(product.part_number);
      if (part && !byPart.has(part)) byPart.set(part, product);
    }
    const found = [];
    const seen = new Set();
    for (const entry of source.products) {
      const token = String(entry || '').trim();
      if (!token) continue;
      const product = byId.get(token) || byPart.get(partKey(token));
      if (!product || seen.has(product.id)) continue;
      seen.add(product.id);
      found.push(product);
    }
    const tiles = (Array.isArray(source.tiles) ? source.tiles : fallback.tiles).filter((tile) => tile && tile.title && tile.href && !/pulse/i.test(tile.title + ' ' + tile.href));
    return { products: found, tiles };
  }

  return { resolve, fallback };
})();

if (typeof module !== 'undefined') module.exports = Featured;
