import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createList as createListApi,
  deleteList as deleteListApi,
  fetchListsWithCounts,
  renameList as renameListApi,
} from '../services/listsService';
import type { TaskList, TaskListWithCounts } from '../types/database';
import { useAuth } from './AuthContext';

interface WorkspaceContextValue {
  lists: TaskListWithCounts[];
  loading: boolean;
  error: string | null;
  refreshLists: () => Promise<void>;
  createList: (name: string) => Promise<TaskList>;
  renameList: (listId: string, name: string) => Promise<TaskList>;
  deleteList: (listId: string) => Promise<void>;
  adjustListCounts: (listId: string, openDelta: number, totalDelta: number) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [lists, setLists] = useState<TaskListWithCounts[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshLists = useCallback(async () => {
    if (!user) {
      setLists([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchListsWithCounts();
      setLists(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load lists.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshLists();
  }, [refreshLists]);

  const createList = useCallback(
    async (name: string) => {
      if (!user) throw new Error('You must be signed in to create a list.');
      const created = await createListApi(user.id, name);
      setLists((prev) => [{ ...created, open_count: 0, total_count: 0 }, ...prev]);
      return created;
    },
    [user],
  );

  const renameList = useCallback(async (listId: string, name: string) => {
    const updated = await renameListApi(listId, name);
    setLists((prev) =>
      prev.map((item) => (item.id === listId ? { ...item, name: updated.name, updated_at: updated.updated_at } : item)),
    );
    return updated;
  }, []);

  const deleteList = useCallback(async (listId: string) => {
    await deleteListApi(listId);
    setLists((prev) => prev.filter((item) => item.id !== listId));
  }, []);

  const adjustListCounts = useCallback((listId: string, openDelta: number, totalDelta: number) => {
    setLists((prev) =>
      prev.map((item) =>
        item.id === listId
          ? {
              ...item,
              open_count: Math.max(0, item.open_count + openDelta),
              total_count: Math.max(0, item.total_count + totalDelta),
            }
          : item,
      ),
    );
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        lists,
        loading,
        error,
        refreshLists,
        createList,
        renameList,
        deleteList,
        adjustListCounts,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
