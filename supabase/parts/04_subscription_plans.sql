-- سوقي في جيبي
-- الجزء الرابع: باقات الاشتراك
-- هذا الملف متوافق مع الجدول الموجود في المشروع:
-- id (text), name, duration_months, price_sdg, monthly_posts, active.
-- لا يحذف الجدول أو بياناته.

alter table public.subscription_plans enable row level security;

drop policy if exists "Anyone can read active plans"
on public.subscription_plans;

create policy "Anyone can read active plans"
on public.subscription_plans
for select
using (active = true);

insert into public.subscription_plans
(id, name, duration_months, price_sdg, monthly_posts, active)
values
('monthly', 'الباقة الشهرية', 1, 10000, 30, true),
('quarterly', 'باقة 3 أشهر', 3, 27000, 30, true),
('half_year', 'باقة 6 أشهر', 6, 48000, 30, true),
('yearly', 'الباقة السنوية', 12, 84000, 30, true)
on conflict (id) do update set
  name = excluded.name,
  duration_months = excluded.duration_months,
  price_sdg = excluded.price_sdg,
  monthly_posts = excluded.monthly_posts,
  active = excluded.active;
