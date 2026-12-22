import { useState, type FormEvent } from 'react';
import { Check, Pencil, Trash2, X, Save, CalendarDays } from 'lucide-react';
import type { Task } from '../../types/database';
import { isTaskOverdue, validateTaskTitle } from '../../lib/validation';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => Promise<void>;
  onUpdate: (taskId: string, updates: { title: string; due_date: string | null }) => Promise<void>;
  onDelete: (task: Task) => Promise<void>;
}

export function TaskItem({ task, onToggle, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.due_date ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const overdue = isTaskOverdue(task.due_date, task.is_completed);

  async function handleToggle() {
    setBusy(true);
    try {
      await onToggle(task);
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const validationError = validateTaskTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onUpdate(task.id, { title: title.trim(), due_date: dueDate || null });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmDelete() {
    setBusy(true);
    try {
      await onDelete(task);
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <li
        className={`group rounded-xl border px-3.5 py-3 transition-all ${
          task.is_completed
            ? 'border-slate-200/80 bg-slate-50/80 dark:border-slate-800/80 dark:bg-slate-900/40'
            : overdue
              ? 'border-rose-200 bg-rose-50/40 dark:border-rose-900/70 dark:bg-rose-950/20'
              : 'border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800'
        }`}
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              aria-label="Edit task text"
              autoFocus
              maxLength={300}
              className="w-full rounded-lg border border-indigo-400 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  aria-label="Due date"
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setTitle(task.title);
                    setDueDate(task.due_date ?? '');
                    setError(null);
                  }}
                  disabled={busy}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            </div>
            {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          </form>
        ) : (
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={handleToggle}
              disabled={busy}
              role="checkbox"
              aria-checked={task.is_completed}
              aria-label={
                task.is_completed
                  ? `Mark "${task.title}" as not done`
                  : `Mark "${task.title}" as done`
              }
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900 ${
                task.is_completed
                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-950'
              }`}
            >
              {task.is_completed && <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />}
            </button>

            <div className="min-w-0 flex-1">
              <p
                className={`break-words text-sm leading-snug ${
                  task.is_completed
                    ? 'text-slate-400 line-through dark:text-slate-500'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {task.title}
              </p>
              {task.due_date && (
                <p
                  className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    overdue
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                      : task.is_completed
                        ? 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  {overdue ? `Overdue · ${task.due_date}` : `Due ${task.due_date}`}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button
                type="button"
                onClick={() => {
                  setTitle(task.title);
                  setDueDate(task.due_date ?? '');
                  setEditing(true);
                }}
                aria-label={`Edit "${task.title}"`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                aria-label={`Delete "${task.title}"`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </li>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete task?"
        description={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={busy}
      />
    </>
  );
}
