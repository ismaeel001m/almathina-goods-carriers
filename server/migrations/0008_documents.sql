-- 0008_documents.sql
-- PDFs and scanned papers were stored beside the site photos, in the bucket the
-- API streams with the service key. They are private (permits, licences,
-- invoices), so they get their own bucket, readable only by the owner, and they
-- are taken out of the public media feed.
--
-- Safe to paste twice: the bucket insert is a no-op and every policy is dropped
-- by name first.

insert into storage.buckets (id, name, public)
values ('business-documents', 'business-documents', false)
on conflict (id) do nothing;

drop policy if exists "owner reads documents" on storage.objects;
create policy "owner reads documents" on storage.objects
  for select to authenticated using (
    bucket_id = 'business-documents' and public.is_owner()
  );

drop policy if exists "owner writes documents" on storage.objects;
create policy "owner writes documents" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'business-documents' and public.is_owner()
  );

drop policy if exists "owner updates documents" on storage.objects;
create policy "owner updates documents" on storage.objects
  for update to authenticated using (
    bucket_id = 'business-documents' and public.is_owner()
  );

drop policy if exists "owner deletes documents" on storage.objects;
create policy "owner deletes documents" on storage.objects
  for delete to authenticated using (
    bucket_id = 'business-documents' and public.is_owner()
  );

-- An anonymous read of public.media must not list documents either.
update public.media
   set publicly_visible = false
 where kind = 'document'
   and publicly_visible = true;
