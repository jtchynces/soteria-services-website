-- Retire two discontinued store listings. Josh can run this in the Supabase SQL editor.
-- Do not apply this file from CI. This agent did not write to Supabase.
--
-- The public catalogue merge keeps a database row even after the row is removed
-- from config/sos-catalogue.json. Setting enabled to false hides the listing.
-- Prices are not changed. The replacement listings are not touched:
--   sos-prestan-pp-aedt2-102
--   sos-prestan-pp-aedt2-100-r
--   sos-prestan-rpp-abody-1m-ms
--   sos-prestan-rpp-abody-1m-ds

begin;

update public.products
set enabled = false,
    updated_at = now()
where id in (
  'sos-prestan-pp-aedt2-kit-102',
  'sos-web-rpp-abody-1-ms'
)
  and enabled is distinct from false;

commit;
