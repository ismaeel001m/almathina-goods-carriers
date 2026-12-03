-- 0007_owner.sql
-- Promotes the owner address to the owner role without copying a UUID by hand.
-- Create the account first in Supabase Authentication, Users, Add user, and confirm
-- the address. Then run this file. Only this row may carry the owner role.
--
-- This file refuses to run quietly: if the auth user is missing it raises an error
-- instead of inserting nothing and leaving the console locked.

do $$
declare
  owner_email constant text := 'almathinatransportation@gmail.com';
  owner_name constant text := 'Mohammed Syed Anees M';
  auth_id uuid;
  profile_id uuid;
begin
  select u.id into auth_id
  from auth.users u
  where lower(u.email) = owner_email
  order by u.created_at
  limit 1;

  if auth_id is null then
    raise exception
      'No auth user exists for %. Add the user in Authentication, Users, Add user, confirm the address, then run this file again.',
      owner_email
      using hint = 'The console stays locked until this row exists.';
  end if;

  select p.id into profile_id
  from public.profiles p
  where lower(p.email) = owner_email
  limit 1;

  if profile_id is null then
    insert into public.profiles (id, email, full_name, role)
    values (auth_id, owner_email, owner_name, 'owner');
    raise notice 'Created the profiles row for % and set role = owner.', owner_email;
  elsif profile_id <> auth_id then
    -- The unique email on profiles points at a different auth user than the one
    -- that owns this address. Refuse rather than guess which row to keep.
    raise exception
      'profiles row % already holds % but the auth user id is %. Delete or correct that profile row, then run this file again.',
      profile_id, owner_email, auth_id;
  else
    update public.profiles set role = 'owner' where id = auth_id;
    raise notice 'Set role = owner on the existing profiles row for %.', owner_email;
  end if;
end $$;

-- What actually carries the role now. One row with role = owner is what the API
-- expects; zero rows means the block above did not run.
select id, email, full_name, role
from public.profiles
order by role, email;
