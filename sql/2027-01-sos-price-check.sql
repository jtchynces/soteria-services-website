-- Price and stock checks for Josh to run in the Supabase SQL editor.
-- Do not apply this file from CI. This agent did not write to Supabase.
--
-- Price updates run only when the stored amount is still the previous catalogue
-- price. A different nonzero override is left unchanged.
-- Stock updates mark the listed rows unavailable. They do not change price.

begin;

-- S50450 Ont Sec. 10, #6 First Aid Kit, Metal: 13500 -> 15650
update public.products
set amount = 15650,
    updated_at = now()
where id = 'sos-web-s50450'
  and amount = 13500;

-- S50450 name: (16-200) -> (16-199), only if the stored name still has the old range.
update public.products
set name = replace(name, '(16-200)', '(16-199)'),
    updated_at = now()
where id = 'sos-web-s50450'
  and name like '%(16-200)%';

-- Website-sourced 10138-10-MS listing: 2508 -> 2633
update public.products
set amount = 2633,
    updated_at = now()
where id = 'sos-web-10138-10-ms-39328674578507'
  and amount = 2508;

-- ERT Primer: 100 -> 200. Quote-only status is unchanged.
update public.products
set amount = 200,
    updated_at = now()
where id = 'sos-web-ert'
  and amount = 100;

-- Known out of stock. Price is not changed.
update public.products
set inventory_status = 'unavailable',
    updated_at = now()
where id in (
  'sos-web-107-100',
  'sos-web-980010',
  'sos-web-s97206',
  'sos-web-fn-n95-510',
  'sos-web-287-116',
  'sos-web-s14428',
  'sos-web-032-7268'
)
  and inventory_status is distinct from 'unavailable';

commit;
