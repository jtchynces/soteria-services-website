const assert = require('node:assert/strict');
const fs = require('node:fs');
const { publicDescription, getProductList } = require('../lib/content');
const { publicProducts } = require('./generate-sitemap');
const ProductSlugs = require('../lib/product-slugs');

delete process.env.SUPABASE_URL;
delete process.env.VITE_SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.VITE_SUPABASE_ANON_KEY;

(async () => {
  assert.equal(publicDescription('Paramedic Scissors'), 'Trauma Shears');
  assert.equal(publicDescription('Scissors Universal Paramedic S/S'), 'Universal Stainless Steel Scissors');
  assert.equal(publicDescription('Paramedic Hip Holster Nylon'), 'Nylon Hip Holster');
  assert.equal(publicDescription('1 EA Scissors, Universal Paramedic, 19.4 cm'), '1 EA Scissors, Universal, 19.4 cm');
  assert.equal(publicDescription('1 EA Scissors, Universal Paramedic, 15.9 cm'), '1 EA Scissors, Universal, 15.9 cm');
  assert.doesNotMatch(publicDescription('Paramedic-led event coverage by paramedics'), /paramedic/i);

  process.env.SOS_PRICED_CATALOGUE = 'true';
  const products = await publicProducts();
  ProductSlugs.use(products);
  const blob = JSON.stringify(products);
  assert.doesNotMatch(blob, /paramedic/i);

  const shears = products.find((product) => product.id === 'sos-web-s19577');
  const universal = products.find((product) => product.id === 'sos-web-s19423');
  const holster = products.find((product) => product.id === 'sos-web-s14423');
  assert.equal(shears.name, 'Trauma Shears');
  assert.equal(universal.name, 'Universal Stainless Steel Scissors');
  assert.equal(holster.name, 'Nylon Hip Holster');
  assert.equal(ProductSlugs.publicSlug(shears), 'trauma-shears');
  assert.equal(ProductSlugs.publicSlug(universal), 'universal-stainless-steel-scissors');
  assert.equal(ProductSlugs.publicSlug(holster), 'nylon-hip-holster');

  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  assert.doesNotMatch(sitemap, /paramedic/i);
  assert.match(sitemap, /\/products\/trauma-shears/);
  assert.match(sitemap, /\/products\/universal-stainless-steel-scissors/);
  assert.match(sitemap, /\/products\/nylon-hip-holster/);

  const listed = await getProductList({
    from: () => ({
      select: () => ({
        order: async () => ({
          data: [{
            id: 'sos-web-s19577',
            category: 'First Aid Supplies',
            name: 'Paramedic Scissors',
            description: 'Paramedic Scissors',
            amount: 295,
            currency: 'cad',
            enabled: true,
            mode: 'request_quote'
          }],
          error: null
        })
      })
    })
  });
  const rewritten = listed.find((product) => product.id === 'sos-web-s19577');
  assert.equal(rewritten.name, 'Trauma Shears');
  assert.doesNotMatch(JSON.stringify(listed), /paramedic/i);

  console.log('Public product copy checks passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
