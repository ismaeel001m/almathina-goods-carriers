-- 0007_owner.sql
-- Promotes the owner address to the owner role without copying a UUID by hand.
-- Create the account first in Supabase Authentication, Users, Add user, and confirm
-- the address. Then run this file. Only this row may carry the owner role.

insert into public.profiles (id, email, full_name, role)
select u.id,
       lower(u.email),
       coalesce(u.raw_user_meta_data ->> 'full_name', 'Mohammed Syed Anees M'),
       'owner'
from auth.users u
where lower(u.email) = 'almathinatransportation@gmail.com'
on conflict (id) do update
  set role = 'owner',
      email = excluded.email;

-- If this returns 0, the auth user does not exist yet: add it and run the file again.
select count(*) as owner_rows from public.profiles where role = 'owner';
