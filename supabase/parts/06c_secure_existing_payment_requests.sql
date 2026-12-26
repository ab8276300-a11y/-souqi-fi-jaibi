-- الجزء 06 ج: تشديد إنشاء طلب الدفع على الجداول الحالية
-- لا تشغّل ملف 06_payment_requests.sql البديل؛ هذا الملف متوافق مع البنية الحالية.
-- يفترض أن subscription_id يشير إلى اشتراك pending أنشأته جهة موثوقة مسبقاً.

drop policy if exists "seller creates own payments"
on public.payment_requests;

create policy "seller creates own pending payments"
on public.payment_requests
for insert
to authenticated
with check (
  seller_id = auth.uid()
  and status = 'pending'
  and subscription_id is not null
  and exists (
    select 1
    from public.subscriptions s
    join public.subscription_plans p
      on p.id = s.plan_id
    where s.id = payment_requests.subscription_id
      and s.seller_id = auth.uid()
      and s.status = 'pending'
      and p.active = true
      and payment_requests.amount_sdg = p.price_sdg
  )
);
