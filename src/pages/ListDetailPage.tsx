import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useToast } from '../contexts/ToastContext';
import {
  clearCompletedTasks,
  createTask,
  deleteTask,
  fetchTasksByList,
  updateTask,
} from '../services/tasksService';
import type { Task, TaskFilter } from '../types/database';
import { validateTaskTitle } from '../lib/validation';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { ListFormModal } from '../components/lists/ListFormModal';
import { TaskItem } from '../components/tasks/TaskItem';

export function ListDetailPage() {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lists, loading: listsLoading, renameList, deleteList, adjustListCounts } = useWorkspace();
  const { showToast } = useToast();

  const currentList = lists.find((l) => l.id === listId);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [showCompleted, setShowCompleted] = useState(true);

  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadTasks = useCallback(async () => {
    if (!listId) return;
    setTasksLoading(true);
    setTasksError(null);
    try {
      const data = await fetchTasksByList(listId);
      setTasks(data);
    } catch (err) {
      setTasksError(err instanceof Error ? err.message : 'Unable to load tasks.');
    } finally {
      setTasksLoading(false);
    }
  }, [listId]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  if (!listsLoading && !currentList) {
    return (
      <EmptyState
        icon={<ListChecks className="h-6 w-6" />}
        title="List not found"
        description="This list does not exist or you do not have permission to view it."
        action={
          <Link to="/dashboard">
            <Button variant="secondary">Back to Dashboard</Button>
          </Link>
        }
      />
    );
  }

  const openTasks = tasks.filter((t) => !t.is_completed);
  const doneTasks = tasks.filter((t) => t.is_completed);

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    if (!user || !listId) return;
    const err = validateTaskTitle(newTitle);
    if (err) {
      setInputError(err);
      return;
    }

    setAdding(true);
    setInputError(null);
    try {
      const created = await createTask(user.id, listId, newTitle, newDueDate || null);
      setTasks((prev) => [created, ...prev]);
      adjustListCounts(listId, 1, 1);
      setNewTitle('');
      setNewDueDate('');
    } catch (err2) {
      setInputError(err2 instanceof Error ? err2.message : 'Unable to add task.');
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(task: Task) {
    if (!listId) return;
    const nextCompleted = !task.is_completed;
    const updated = await updateTask(task.id, { is_completed: nextCompleted });
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    adjustListCounts(listId, nextCompleted ? -1 : 1, 0);
  }

  async function handleUpdate(taskId: string, updates: { title: string; due_date: string | null }) {
    const updated = await updateTask(taskId, updates);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    showToast('Task updated.', 'success');
  }

  async function handleDeleteTask(task: Task) {
    if (!listId) return;
    await deleteTask(task.id);
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    adjustListCounts(listId, task.is_completed ? 0 : -1, -1);
    showToast('Task deleted.', 'info');
  }

  async function handleRename(name: string) {
    if (!listId) return;
    await renameList(listId, name);
    showToast(`Renamed list to "${name}".`, 'success');
  }

  async function handleDeleteList() {
    if (!listId) return;
    setDeleting(true);
    try {
      await deleteList(listId);
      showToast('List deleted.', 'info');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete list.', 'error');
      setDeleting(false);
    }
  }

  async function handleClearCompleted() {
    if (!listId || doneTasks.length === 0) return;
    setClearing(true);
    try {
      await clearCompletedTasks(listId);
      const removedCount = doneTasks.length;
      setTasks((prev) => prev.filter((t) => !t.is_completed));
      adjustListCounts(listId, 0, -removedCount);
      setClearConfirmOpen(false);
      showToast(`Cleared ${removedCount} completed task${removedCount === 1 ? '' : 's'}.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to clear completed tasks.', 'error');
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {currentList?.name ?? 'Loading...'}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {openTasks.length} open · {doneTasks.length} completed
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRenameOpen(true)}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Rename
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDeleteOpen(true)} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete list
            </Button>
          </div>
        </div>
      </div>

      {/* Add task form */}
      <form
        onSubmit={handleAddTask}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (inputError) setInputError(null);
            }}
            placeholder="Add a new task..."
            aria-label="New task text"
            maxLength={300}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              aria-label="Optional due date"
              className="bg-transparent text-xs focus:outline-none"
            />
          </label>
          <Button type="submit" loading={adding}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add task
          </Button>
        </div>
        {inputError && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{inputError}</p>}
      </form>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" role="tablist" aria-label="Filter tasks">
          {(['all', 'open', 'done'] as TaskFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === f
                  ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {f === 'all' ? `All (${tasks.length})` : f === 'open' ? `Open (${openTasks.length})` : `Done (${doneTasks.length})`}
            </button>
          ))}
        </div>

        {doneTasks.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setClearConfirmOpen(true)}>
            Clear completed ({doneTasks.length})
          </Button>
        )}
      </div>

      {/* Tasks */}
      {tasksLoading ? (
        <Spinner label="Loading tasks..." />
      ) : tasksError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {tasksError}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="h-6 w-6" />}
          title="No tasks in this list yet"
          description="Add your first task above to get started."
        />
      ) : (
        <div className="space-y-6">
          {(filter === 'all' || filter === 'open') && (
            <section aria-label="Open tasks" className="space-y-2.5">
              {filter === 'all' && openTasks.length === 0 && doneTasks.length > 0 && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  Every task in this list is complete!
                </p>
              )}
              {filter === 'open' && openTasks.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No open tasks.
                </p>
              )}
              <ul className="space-y-2">
                {openTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleToggle}
                    onUpdate={handleUpdate}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </ul>
            </section>
          )}

          {(filter === 'all' || filter === 'done') && doneTasks.length > 0 && (
            <section aria-label="Completed tasks" className="space-y-2.5">
              {filter === 'all' && (
                <button
                  type="button"
                  onClick={() => setShowCompleted((s) => !s)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {showCompleted ? (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  )}
                  Completed ({doneTasks.length})
                </button>
              )}
              {(filter === 'done' || showCompleted) && (
                <ul className="space-y-2">
                  {doneTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleToggle}
                      onUpdate={handleUpdate}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </ul>
              )}
            </section>
          )}

          {filter === 'done' && doneTasks.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No completed tasks yet.
            </p>
          )}
        </div>
      )}

      <ListFormModal
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        onSubmit={handleRename}
        initialName={currentList?.name ?? ''}
        mode="rename"
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteList}
        title="Delete list?"
        description={`Deleting "${currentList?.name}" will permanently remove the list and all ${tasks.length} task(s) inside it.`}
        confirmLabel="Delete list"
        loading={deleting}
      />

      <ConfirmDialog
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={handleClearCompleted}
        title="Clear completed tasks?"
        description={`Permanently delete ${doneTasks.length} completed task(s) from this list?`}
        confirmLabel="Clear completed"
        loading={clearing}
      />
    </div>
  );
}
