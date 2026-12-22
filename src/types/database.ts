export interface Profile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export interface TaskList {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface TaskListWithCounts extends TaskList {
  open_count: number;
  total_count: number;
}

export interface Task {
  id: string;
  list_id: string;
  user_id: string;
  title: string;
  is_completed: boolean;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export type TaskFilter = 'all' | 'open' | 'done';
