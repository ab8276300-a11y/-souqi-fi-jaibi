-- الجزء 06: طلبات الدفع للاشتراكات
-- لا نخزن مبلغاً يرسله العميل؛ السعر يؤخذ لاحقاً من subscription_plans عند المراجعة.
-- لا يستطيع العميل اعتماد الطلب أو تعديل حالته.

create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  payment_method_code text not null references public.payment_methods(code),
  proof_path text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  admin_note text
);

alter table public.payment_requests enable row level security;

drop policy if exists "Users can create own pending payment requests"
on public.payment_requests;

create policy "Users can create own pending payment requests"
on public.payment_requests
for insert
to authenticated
with check (
  user_id = auth.uid()
  and status = 'pending'
  and reviewed_at is null
  and reviewed_by is null
  and exists (
    select 1
    from public.subscription_plans p
    where p.id = plan_id and p.active = true
  )
  and exists (
    select 1
    from public.payment_methods m
    where m.code = payment_method_code and m.active = true
  )
);

drop policy if exists "Users can read own payment requests"
on public.payment_requests;

create policy "Users can read own payment requests"
on public.payment_requests
for select
to authenticated
using (user_id = auth.uid());

grant select, insert on public.payment_requests to authenticated;
