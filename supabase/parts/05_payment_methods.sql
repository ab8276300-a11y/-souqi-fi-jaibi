-- الجزء 05: وسائل الدفع المعروضة للبائعين
-- بيانات الحسابات مخصصة للاستقبال، وهي معلومات عرض عامة وليست بيانات دخول.

create table if not exists public.payment_methods (
  code text primary key,
  name text not null,
  account_number text not null,
  account_holder text not null,
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.payment_methods enable row level security;

drop policy if exists "Anyone can read active payment methods"
on public.payment_methods;

create policy "Anyone can read active payment methods"
on public.payment_methods
for select
to anon, authenticated
using (active = true);

grant select on public.payment_methods to anon, authenticated;

insert into public.payment_methods
  (code, name, account_number, account_holder, active, display_order)
values
  ('bankak', 'بنكك', '4840233', 'أحمد بشير آدم عبد الفضيل', true, 1),
  ('bravo', 'برافو', '78097799', 'أحمد بشير آدم عبد الفضيل', true, 2),
  ('mycash', 'ماي كاش', '400306990', 'أحمد بشير آدم عبد الفضيل', true, 3)
on conflict (code) do update set
  name = excluded.name,
  account_number = excluded.account_number,
  account_holder = excluded.account_holder,
  active = excluded.active,
  display_order = excluded.display_order;
