import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ListTodo, Plus, AlertCircle } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useToast } from '../contexts/ToastContext';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { ListFormModal } from '../components/lists/ListFormModal';

export function DashboardPage() {
  const { lists, loading, error, refreshLists, createList } = useWorkspace();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);

  const totalOpen = lists.reduce((sum, l) => sum + l.open_count, 0);
  const totalTasks = lists.reduce((sum, l) => sum + l.total_count, 0);
  const totalDone = totalTasks - totalOpen;

  async function handleCreateList(name: string) {
    const created = await createList(name);
    showToast(`Created list "${created.name}".`, 'success');
    navigate(`/lists/${created.id}`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your Lists
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create lists, track open items, and sync automatically across devices.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New list
        </Button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Lists</p>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{lists.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Open tasks</p>
          <p className="mt-2 text-3xl font-bold text-indigo-600 dark:text-indigo-400">{totalOpen}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Completed</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">{totalDone}</p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your lists..." />
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
          <p className="text-sm font-medium">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => void refreshLists()}>
            Try again
          </Button>
        </div>
      ) : lists.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="h-6 w-6" />}
          title="No lists yet"
          description="Create your first to-do list to start capturing and checking off tasks."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first list
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {lists.map((list) => {
            const doneCount = list.total_count - list.open_count;
            const progress = list.total_count > 0 ? Math.round((doneCount / list.total_count) * 100) : 0;

            return (
              <Link
                key={list.id}
                to={`/lists/${list.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="truncate text-lg font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {list.name}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        list.open_count > 0
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                      }`}
                    >
                      {list.open_count === 0
                        ? 'All done'
                        : `${list.open_count} open`}
                    </span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {doneCount} of {list.total_count} tasks completed
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 group-hover:translate-x-0.5 transition-transform dark:text-indigo-400">
                    Open list
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <ListFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateList}
        mode="create"
      />
    </div>
  );
}
