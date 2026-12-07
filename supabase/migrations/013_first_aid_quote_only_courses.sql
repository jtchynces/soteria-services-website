-- Optional. Blended First Aid, Basic Life Support, and Oxygen and Airways
-- have no verified selling price in this repository. Keep any stored rows
-- quote-only. This does not write a price. Safe to run more than once.
-- The site shows "Price on request" for these courses even before this runs.

update public.products
set mode = 'request_quote',
    updated_at = now()
where mode is distinct from 'request_quote'
  and (
    id in (
      'basic-life-support',
      'blended-intermediate-standard-first-aid',
      'soteria-training-oxygen-and-airways',
      'soteria-training-blended-first-aid',
      'soteria-training-basic-life-support'
    )
    or (
      lower(btrim(category)) = 'first aid training'
      and lower(btrim(name)) in (
        'basic life support',
        'bls',
        'basic life support bls',
        'blended first aid (for standard/intermediate)',
        'blended intermediate (standard) first aid',
        'oxygen and airways'
      )
    )
  );
