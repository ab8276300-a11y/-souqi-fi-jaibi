-- سوقي في جيبي | الجزء 02: المتاجر
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  description text,
  phone text,
  whatsapp text,
  state text,
  city text,
  logo_url text,
  created_at timestamptz not null default now()
);

alter table public.stores enable row level security;

drop policy if exists "Read stores" on public.stores;
create policy "Read stores" on public.stores
for select using (true);

drop policy if exists "Create own store" on public.stores;
create policy "Create own store" on public.stores
for insert to authenticated
with check (owner_id = auth.uid());

drop policy if exists "Update own store" on public.stores;
create policy "Update own store" on public.stores
for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());
