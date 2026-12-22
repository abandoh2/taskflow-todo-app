import { supabase } from '../lib/supabase';
import type { TaskList, TaskListWithCounts } from '../types/database';

export async function fetchListsWithCounts(): Promise<TaskListWithCounts[]> {
  const { data: lists, error: listsError } = await supabase
    .from('lists')
    .select('id, user_id, name, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (listsError) throw listsError;

  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('list_id, is_completed');

  if (tasksError) throw tasksError;

  const counts = new Map<string, { open: number; total: number }>();
  for (const task of tasks ?? []) {
    const current = counts.get(task.list_id) ?? { open: 0, total: 0 };
    current.total += 1;
    if (!task.is_completed) current.open += 1;
    counts.set(task.list_id, current);
  }

  return (lists ?? []).map((list) => {
    const c = counts.get(list.id) ?? { open: 0, total: 0 };
    return {
      ...list,
      open_count: c.open,
      total_count: c.total,
    };
  });
}

export async function createList(userId: string, name: string): Promise<TaskList> {
  const { data, error } = await supabase
    .from('lists')
    .insert({ user_id: userId, name: name.trim() })
    .select('id, user_id, name, created_at, updated_at')
    .single();

  if (error) throw error;
  return data;
}

export async function renameList(listId: string, name: string): Promise<TaskList> {
  const { data, error } = await supabase
    .from('lists')
    .update({ name: name.trim() })
    .eq('id', listId)
    .select('id, user_id, name, created_at, updated_at')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteList(listId: string): Promise<void> {
  const { error } = await supabase.from('lists').delete().eq('id', listId);
  if (error) throw error;
}
