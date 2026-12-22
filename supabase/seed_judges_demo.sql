-- Seed script for Judges' Demonstration Account
-- 1. Create the judges' test user in Supabase Auth (or register through the app).
-- 2. Replace 'REPLACE_WITH_JUDGES_ACCOUNT_EMAIL' below and run in SQL Editor.

do $$
declare
  v_user_id uuid;
  v_academic_id uuid;
  v_personal_id uuid;
begin
  select id into v_user_id
  from auth.users
  where email = 'REPLACE_WITH_JUDGES_ACCOUNT_EMAIL'
  limit 1;

  if v_user_id is null then
    raise exception 'User not found. Create the account in Supabase Auth first.';
  end if;

  insert into public.lists (user_id, name)
  values (v_user_id, 'Academic Tasks')
  returning id into v_academic_id;

  insert into public.tasks (list_id, user_id, title, is_completed, position)
  values
    (v_academic_id, v_user_id, 'Read lecture notes', true, 0),
    (v_academic_id, v_user_id, 'Complete assignment', false, 1),
    (v_academic_id, v_user_id, 'Prepare presentation', false, 2);

  insert into public.lists (user_id, name)
  values (v_user_id, 'Personal Tasks')
  returning id into v_personal_id;

  insert into public.tasks (list_id, user_id, title, is_completed, position)
  values
    (v_personal_id, v_user_id, 'Exercise', true, 0),
    (v_personal_id, v_user_id, 'Organise workspace', false, 1);
end $$;
