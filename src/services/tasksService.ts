import { supabase } from '../lib/supabase';
import type { Task } from '../types/database';

export async function fetchTasksByList(listId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('id, list_id, user_id, title, is_completed, due_date, position, created_at, updated_at')
    .eq('list_id', listId)
    .order('is_completed', { ascending: true })
    .order('position', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createTask(
  userId: string,
  listId: string,
  title: string,
  dueDate: string | null = null,
): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      list_id: listId,
      title: title.trim(),
      due_date: dueDate || null,
      is_completed: false,
      position: 0,
    })
    .select('id, list_id, user_id, title, is_completed, due_date, position, created_at, updated_at')
    .single();

  if (error) throw error;
  return data;
}

export async function updateTask(
  taskId: string,
  updates: Partial<Pick<Task, 'title' | 'is_completed' | 'due_date'>>,
): Promise<Task> {
  const payload: Partial<Pick<Task, 'title' | 'is_completed' | 'due_date'>> = {};
  if (updates.title !== undefined) payload.title = updates.title.trim();
  if (updates.is_completed !== undefined) payload.is_completed = updates.is_completed;
  if (updates.due_date !== undefined) payload.due_date = updates.due_date || null;

  const { data, error } = await supabase
    .from('tasks')
    .update(payload)
    .eq('id', taskId)
    .select('id, list_id, user_id, title, is_completed, due_date, position, created_at, updated_at')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

export async function clearCompletedTasks(listId: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('list_id', listId)
    .eq('is_completed', true);

  if (error) throw error;
}
