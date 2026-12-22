-- TaskFlow Row Level Security (RLS)
-- Strictly isolates all user data at the PostgreSQL layer.

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

alter table public.lists enable row level security;
alter table public.lists force row level security;

alter table public.tasks enable row level security;
alter table public.tasks force row level security;

revoke all on public.profiles from anon, public;
revoke all on public.lists from anon, public;
revoke all on public.tasks from anon, public;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

-- Profiles policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Lists policies
drop policy if exists "lists_select_own" on public.lists;
create policy "lists_select_own"
  on public.lists for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "lists_insert_own" on public.lists;
create policy "lists_insert_own"
  on public.lists for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "lists_update_own" on public.lists;
create policy "lists_update_own"
  on public.lists for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "lists_delete_own" on public.lists;
create policy "lists_delete_own"
  on public.lists for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Tasks policies
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own"
  on public.tasks for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.lists l
      where l.id = tasks.list_id
        and l.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own"
  on public.tasks for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.lists l
      where l.id = tasks.list_id
        and l.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own"
  on public.tasks for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.lists l
      where l.id = tasks.list_id
        and l.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.lists l
      where l.id = tasks.list_id
        and l.user_id = (select auth.uid())
    )
  );

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own"
  on public.tasks for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.lists l
      where l.id = tasks.list_id
        and l.user_id = (select auth.uid())
    )
  );
