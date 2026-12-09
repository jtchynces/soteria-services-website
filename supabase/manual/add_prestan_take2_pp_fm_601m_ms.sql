-- PRESTAN TAKE2 Kit with CPR Feedback, SKU PP-FM-601M-MS.
-- Josh runs this by hand in the Supabase SQL editor. Do not apply it from CI.
-- insert ... on conflict do nothing: a second run does not change an existing row or its price.
--
-- Selling price: 124476 cents ($1,244.76 CAD).
-- That matches the current listed price. It is not an official Canadian MSRP.
-- The 2025 Prestan sheet does not include this SKU. Keep this amount until the next
-- Prestan sheet publishes the MSRP, then update this one row by hand.
-- price_source is the Prestan spreadsheet, so an automatic catalogue refresh must not replace it.
--
-- The public listing reported this item unavailable. inventory_status unavailable keeps
-- Add to Cart off and makes /api/create-checkout-session reject the item.
-- The listing has no photo. Leave image_url empty so the site uses the existing placeholder.
-- The products table from migration 002 has no stock_label column. Unavailable is the stock signal.

insert into public.products (
  id,
  category,
  name,
  description,
  amount,
  currency,
  tax_behavior,
  inventory_status,
  image_url,
  mode,
  enabled
) values (
  'sos-prestan-pp-fm-601m-ms',
  'Prestan Training Kits',
  'PRESTAN TAKE2 Kit with CPR Feedback',
  'PRESTAN TAKE2 Kit with CPR Feedback (Medium Skin). Contains (1) Professional Adult Manikin, (1) Professional Adult Female Manikin, (2) Professional Infant Manikins, (2) AED UltraTrainers - English/French Languages, (20) Adult Face Shield/Lung Bags and (20) Infant Face Shield/Lung Bags, a carry bag, and instructions.',
  124476,
  'cad',
  'confirm_manually',
  'unavailable',
  '',
  'buy_now',
  true
)
on conflict (id) do nothing;
