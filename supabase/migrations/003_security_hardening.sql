-- Lock down SECURITY DEFINER trigger function so it cannot be called via RPC
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Add covering index for composite ownership foreign key
create index if not exists idx_tasks_list_id_user_id
  on public.tasks (list_id, user_id);
