const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const listeners = {};
const elements = { 'shop-search':{ value:'' }, 'shop-category':{ value:'' }, 'shop-results':{ innerHTML:'' } };
const catalog = [
  { name:'Lifeline AED', category:'AED Sales', description:'Defibrillator' },
  { name:'BZK Antiseptic', category:'First aid kits', description:'Towelette' },
  { name:'PRESTAN Adult', category:'PRESTAN Equipment', description:'Manikin' },
  { name:'Adult Pads', category:'AED Pads & Batteries', description:'Replacement pads' },
  { name:'AED Wall Cabinet', category:'AED Accessories', description:'Cabinet' },
  { name:'ZOLL AED 3', category:'AED Devices', description:'Defibrillator' }
];
const canonical = { href: 'https://www.soteriaservices.net/shop' };
const ogUrl = { content: 'https://www.soteriaservices.net/shop' };
const context = { document:{ title:'', addEventListener(name, cb){ listeners[name] = cb; }, getElementById(id){ return elements[id]; }, querySelector(selector){ if (selector === 'link[rel="canonical"]') return { setAttribute(name, value){ if (name === 'href') canonical.href = value; } }; if (selector === 'meta[property="og:url"]') return { setAttribute(name, value){ if (name === 'content') ogUrl.content = value; } }; return null; } }, products:() => catalog, productCard:p => `<article>${p.name}</article>`, location:{search:''}, URLSearchParams, esc:String, hero:(title, summary) => `<h1>${title}</h1><p>${summary}</p>` };
vm.createContext(context);
vm.runInContext(fs.readFileSync('catalogue-sections.js', 'utf8'), context);
vm.runInContext(fs.readFileSync('expansion.js', 'utf8'), context);
elements['shop-search'].value = 'antiseptic';
listeners.input({ target:{ id:'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /BZK Antiseptic/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Lifeline AED/);
elements['shop-search'].value = '';
elements['shop-category'].value = 'PRESTAN Equipment';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /PRESTAN Adult/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /BZK Antiseptic/);

context.location.search = '?group=aed-accessories';
elements['shop-search'].value = '';
elements['shop-category'].value = '';
listeners.input({ target:{ id:'shop-search' } });
assert.match(elements['shop-results'].innerHTML, /Adult Pads/);
assert.match(elements['shop-results'].innerHTML, /AED Wall Cabinet/);
assert.match(elements['shop-results'].innerHTML, /AED Pads &amp; Batteries|AED Pads & Batteries/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /ZOLL AED 3/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Lifeline AED/);
elements['shop-category'].value = 'AED Accessories';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /AED Wall Cabinet/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Adult Pads/);
elements['shop-category'].value = 'AED Devices';
listeners.input({ target:{ id:'shop-category' } });
assert.match(elements['shop-results'].innerHTML, /ZOLL AED 3/);
assert.doesNotMatch(elements['shop-results'].innerHTML, /Adult Pads/);
assert.equal(context.document.title, 'Shop AEDs and First Aid Equipment | Soteria Services');

context.location.search = '?category=AED%20Accessories';
const singleCategory = context.shopEquipment();
assert.match(singleCategory, /<h1>Shop Equipment<\/h1>/);
assert.match(singleCategory, /<option value="AED Accessories" selected>/);
assert.match(singleCategory, /<option value="AED Pads & Batteries"/);
assert.match(singleCategory, /AED Wall Cabinet/);
assert.doesNotMatch(singleCategory, /Adult Pads/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop');

context.location.search = '?group=aed-accessories';
const grouped = context.shopEquipment();
assert.match(grouped, /<h1>AED Accessories<\/h1>/);
assert.match(grouped, /AED pads, batteries, and accessories\./);
assert.match(grouped, /<option value="">All categories<\/option>/);
assert.match(grouped, /<option value="AED Devices"/);
assert.match(grouped, /<option value="AED Pads & Batteries"/);
assert.match(grouped, /<option value="AED Accessories"/);
assert.match(grouped, /Adult Pads/);
assert.match(grouped, /AED Wall Cabinet/);
assert.doesNotMatch(grouped, /ZOLL AED 3/);
assert.equal(canonical.href, 'https://www.soteriaservices.net/shop?group=aed-accessories');
assert.equal(ogUrl.content, 'https://www.soteriaservices.net/shop?group=aed-accessories');
assert.equal(context.document.title, 'AED Accessories | Soteria Services');

context.location.search = '';
const allProducts = context.shopEquipment();
assert.match(allProducts, /<h1>Shop Equipment<\/h1>/);
assert.match(allProducts, /ZOLL AED 3/);
assert.match(allProducts, /Adult Pads/);

for (const file of ['index.html', '404.html']) {
  const html = fs.readFileSync(file, 'utf8');
  const menu = html.match(/id="nav-shop"[\s\S]*?<\/div>/);
  assert.ok(menu, file);
  assert.match(menu[0], /href="\/shop"(?: data-link)?>All Products<\/a><a href="\/shop\?category=AED%20Devices"(?: data-link)?>AEDs<\/a><a href="\/shop\?group=aed-accessories"(?: data-link)?>AED Accessories<\/a><a href="\/shop\?category=First%20Aid%20Kits%20%26%20Refills"(?: data-link)?>First Aid Kits<\/a>/);
  assert.doesNotMatch(menu[0], /aed-sales-programs|AED Programs/);
}
assert.match(fs.readFileSync('app.js', 'utf8'), /'\/aed-sales-programs':\(\)=>servicePage\('aed-sales-programs'\)/);
console.log('Equipment search and filter checks passed.');
