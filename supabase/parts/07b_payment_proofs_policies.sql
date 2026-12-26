-- الجزء 07 ب: سياسات تخزين إيصالات الدفع الخاصة
-- مسار كل ملف يجب أن يكون: <auth.uid()>/<filename>
-- لا توجد صلاحية عامة، ولا توجد صلاحية تحديث أو حذف للملفات.

drop policy if exists "Seller uploads own payment proofs"
on storage.objects;

create policy "Seller uploads own payment proofs"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Seller reads own payment proofs"
on storage.objects;

create policy "Seller reads own payment proofs"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = auth.uid()::text
);
