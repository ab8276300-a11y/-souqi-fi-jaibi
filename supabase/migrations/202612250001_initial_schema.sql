-- Souqi Fi Jaibi: initial Supabase schema
-- Run this migration in the Supabase SQL Editor for project tzliaamiolpyglcdcqep.
begin;

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  state text,
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.protect_profile_role()
returns trigger language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Changing account role is not allowed';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger
before update on public.profiles
for each row execute procedure public.protect_profile_role();

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  whatsapp text,
  state text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  price_sdg numeric(14,2) check (price_sdg is null or price_sdg >= 0),
  state text,
  image_urls text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','published','rejected','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id text primary key,
  name text not null,
  price_sdg numeric(14,2) not null check (price_sdg >= 0),
  duration_months integer not null check (duration_months > 0),
  monthly_post_limit integer not null default 30 check (monthly_post_limit >= 0),
  is_active boolean not null default true
);

insert into public.subscription_plans (id,name,price_sdg,duration_months,monthly_post_limit)
values
 ('monthly','الشهرية',10000,1,30),
 ('quarterly','3 أشهر',27000,3,30),
 ('half_year','6 أشهر',48000,6,30),
 ('yearly','السنوية',84000,12,30)
on conflict (id) do update set name=excluded.name, price_sdg=excluded.price_sdg,
 duration_months=excluded.duration_months, monthly_post_limit=excluded.monthly_post_limit;

create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  amount_sdg numeric(14,2) not null check (amount_sdg > 0),
  payment_method text,
  transfer_reference text,
  proof_path text,
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  payment_request_id uuid unique references public.payment_requests(id),
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists products_public_listing_idx on public.products(status, created_at desc);
create index if not exists products_owner_idx on public.products(owner_id, created_at desc);
create index if not exists payment_requests_user_idx on public.payment_requests(user_id, created_at desc);
create index if not exists subscriptions_user_idx on public.subscriptions(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.payment_requests enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own or admin" on public.profiles;
create policy "profiles update own or admin" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "stores public active read" on public.stores;
create policy "stores public active read" on public.stores for select
using (is_active = true or owner_id = auth.uid() or public.is_admin());
drop policy if exists "stores owner insert" on public.stores;
create policy "stores owner insert" on public.stores for insert to authenticated
with check (owner_id = auth.uid());
drop policy if exists "stores owner update" on public.stores;
create policy "stores owner update" on public.stores for update to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "published products public read" on public.products;
create policy "published products public read" on public.products for select
using (status = 'published' or owner_id = auth.uid() or public.is_admin());
drop policy if exists "product owner insert" on public.products;
create policy "product owner insert" on public.products for insert to authenticated
with check (owner_id = auth.uid() and exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
drop policy if exists "product owner update" on public.products;
create policy "product owner update" on public.products for update to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());
drop policy if exists "product owner delete" on public.products;
create policy "product owner delete" on public.products for delete to authenticated
using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "plans public read" on public.subscription_plans;
create policy "plans public read" on public.subscription_plans for select
using (is_active = true or public.is_admin());

drop policy if exists "payment requests owner read" on public.payment_requests;
create policy "payment requests owner read" on public.payment_requests for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "payment requests owner insert" on public.payment_requests;
create policy "payment requests owner insert" on public.payment_requests for insert to authenticated
with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null and reviewed_at is null);

drop policy if exists "subscriptions owner read" on public.subscriptions;
create policy "subscriptions owner read" on public.subscriptions for select to authenticated
using (user_id = auth.uid() or public.is_admin());

-- Private bucket for transfer proofs. Store objects under: <auth-user-uuid>/<filename>.
insert into storage.buckets (id, name, public)
values ('payment-proofs','payment-proofs',false)
on conflict (id) do nothing;

drop policy if exists "payment proof owner upload" on storage.objects;
create policy "payment proof owner upload" on storage.objects for insert to authenticated
with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "payment proof owner or admin read" on storage.objects;
create policy "payment proof owner or admin read" on storage.objects for select to authenticated
using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

commit;
