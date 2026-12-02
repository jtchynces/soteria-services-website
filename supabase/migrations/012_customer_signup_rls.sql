-- Signup and insert-policy hardening.
-- Apply in the Supabase SQL editor after review. Safe to run more than once.
--
-- Self-service signups always receive the customer role. Staff roles are
-- assigned afterwards by the service-role invite API, which updates
-- public.profiles directly. User metadata cannot choose a role.
-- Also turn off Authentication > Providers > Email > "Allow new users to sign up"
-- in the Supabase Dashboard, and review auth.users / public.profiles for
-- accounts you do not recognize. That dashboard switch is not in this script.

insert into public.roles (name, description)
values (
  'customer',
  'Signed-in customer. No administration, content editing, order access, quote access, catalogue writes, settings writes, or supplier pricing.'
)
on conflict (name) do nothing;

alter table public.profiles alter column role set default 'customer';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name);
  return new;
end;
$$;

-- The website API writes both tables with the service-role key, which bypasses
-- row level security. These insert policies let any anonymous or signed-in
-- caller write the tables, including a customer. Drop them and do not recreate
-- them. Customer remains excluded from staff policies, which require
-- administrator or editor (or is_admin()) for orders, quote requests, product
-- writes, settings writes, and supplier price reviews.

drop policy if exists "Service role writes orders" on public.orders;
drop policy if exists "Public can submit quote requests" on public.quote_requests;
drop policy if exists marketing_quote_requests_public_insert on public.quote_requests;
