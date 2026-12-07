-- One paid Stripe Checkout can insert only one order.
-- Run this whole script in the Supabase SQL editor BEFORE deploying the
-- website change that writes these columns. Safe to run more than once.
--
-- checkout_started rows keep paid_checkout_session_id null, so a started
-- checkout and its later paid order can both exist. The unique key applies
-- to checkout.session.completed only.
--
-- If completed orders already share a Checkout Session id, this script
-- stops and lists them. It does not delete, archive, or rewrite those rows.

alter table public.orders add column if not exists paid_checkout_session_id text;
alter table public.orders add column if not exists stripe_event_id text;

do $$
declare
  dup_count integer;
  detail text;
  event_dup_count integer;
  event_detail text;
begin
  lock table public.orders in share row exclusive mode;

  select count(*) into dup_count
  from (
    select btrim(stripe_checkout_session_id) as session_id
    from public.orders
    where payment_status = 'checkout.session.completed'
      and btrim(coalesce(stripe_checkout_session_id, '')) <> ''
    group by btrim(stripe_checkout_session_id)
    having count(*) > 1
  ) duplicates;

  if dup_count > 0 then
    select string_agg(line, E'\n' order by line) into detail
    from (
      select format(
        'session %s has %s completed orders (earliest order %s, latest order %s)',
        btrim(stripe_checkout_session_id),
        count(*),
        (array_agg(id::text order by created_at, id))[1],
        (array_agg(id::text order by created_at desc, id desc))[1]
      ) as line
      from public.orders
      where payment_status = 'checkout.session.completed'
        and btrim(coalesce(stripe_checkout_session_id, '')) <> ''
      group by btrim(stripe_checkout_session_id)
      having count(*) > 1
      order by btrim(stripe_checkout_session_id)
      limit 20
    ) sample;

    raise exception using message = format(
      'Order idempotency migration stopped. %s Checkout Session id(s) already have more than one checkout.session.completed order. No orders were deleted or updated. Review the rows and leave one completed order per session before running this script again. %s%s',
      dup_count,
      E'\n',
      coalesce(detail, '')
    );
  end if;

  select count(*) into event_dup_count
  from (
    select stripe_event_id
    from public.orders
    where stripe_event_id is not null and btrim(stripe_event_id) <> ''
    group by stripe_event_id
    having count(*) > 1
  ) duplicates;

  if event_dup_count > 0 then
    select string_agg(line, E'\n' order by line) into event_detail
    from (
      select format('event %s has %s orders', stripe_event_id, count(*)) as line
      from public.orders
      where stripe_event_id is not null and btrim(stripe_event_id) <> ''
      group by stripe_event_id
      having count(*) > 1
      order by stripe_event_id
      limit 20
    ) sample;

    raise exception using message = format(
      'Order idempotency migration stopped. %s Stripe event id(s) are already stored on more than one order. No orders were deleted or updated. %s%s',
      event_dup_count,
      E'\n',
      coalesce(event_detail, '')
    );
  end if;

  update public.orders
  set paid_checkout_session_id = btrim(stripe_checkout_session_id)
  where payment_status = 'checkout.session.completed'
    and paid_checkout_session_id is null
    and btrim(coalesce(stripe_checkout_session_id, '')) <> '';

  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_paid_checkout_session_id_unique'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_paid_checkout_session_id_unique unique (paid_checkout_session_id);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_stripe_event_id_unique'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_stripe_event_id_unique unique (stripe_event_id);
  end if;
end $$;

comment on column public.orders.paid_checkout_session_id is
  'Checkout Session id for a checkout.session.completed order. Null for checkout_started and for other Stripe events. Unique so one payment inserts one paid order.';

comment on column public.orders.stripe_event_id is
  'Stripe event id for a webhook-written order. Unique so a retried event inserts one row.';

-- Inspect completed orders if the script stopped on duplicates. This does not change data.
-- select id, stripe_checkout_session_id, payment_status, email, amount, created_at
-- from public.orders
-- where payment_status = 'checkout.session.completed'
--   and btrim(coalesce(stripe_checkout_session_id, '')) <> ''
-- order by stripe_checkout_session_id, created_at;
