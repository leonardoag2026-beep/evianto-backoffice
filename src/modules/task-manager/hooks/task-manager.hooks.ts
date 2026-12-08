import { useState, useEffect, useCallback } from 'react';
import {
  tasksService,
  type Task,
  type TaskWithHistory,
  type TaskHistory,
  type TaskStatus,
  type TaskPriority,
  type Pagination,
  type ListTasksParams,
  type CreateTaskRequest,
  type UpdateTaskRequest,
  type TaskActionRequest,
} from '../../../api/services/tasks.service';

/* ============================================
   useTasks - List tasks with filters
   ============================================ */
interface UseTasksOptions {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedToId?: number;
  createdById?: number;
  initialPage?: number;
  limit?: number;
  autoFetch?: boolean;
}

interface UseTasksReturn {
  tasks: Task[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  filters: ListTasksParams;
  setFilters: (filters: Partial<ListTasksParams>) => void;
  setPage: (page: number) => void;
  refresh: () => Promise<void>;
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const {
    status,
    priority,
    assignedToId,
    createdById,
    initialPage = 1,
    limit = 20,
    autoFetch = true,
  } = options;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<ListTasksParams>({
    page: initialPage,
    limit,
    status,
    priority,
    assignedToId,
    createdById,
  });

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: ListTasksParams = { ...filters };
      // Remove undefined values
      Object.keys(params).forEach((key) => {
        if (params[key as keyof ListTasksParams] === undefined) {
          delete params[key as keyof ListTasksParams];
        }
      });

      const response = await tasksService.list(params);
      setTasks(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (autoFetch) {
      fetchTasks();
    }
  }, [fetchTasks, autoFetch]);

  const setFilters = useCallback((newFilters: Partial<ListTasksParams>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFiltersState((prev) => ({ ...prev, page }));
  }, []);

  return {
    tasks,
    pagination,
    loading,
    error,
    filters,
    setFilters,
    setPage,
    refresh: fetchTasks,
  };
}

/* ============================================
   useTask - Get single task by ID
   ============================================ */
interface UseTaskReturn {
  task: TaskWithHistory | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useTask(taskId: string | undefined): UseTaskReturn {
  const [task, setTask] = useState<TaskWithHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTask = useCallback(async () => {
    if (!taskId) return;

    try {
      setLoading(true);
      setError(null);
      const data = await tasksService.getById(taskId);
      setTask(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar tarefa');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  return {
    task,
    loading,
    error,
    refresh: fetchTask,
  };
}

/* ============================================
   useTaskHistory - Get task history
   ============================================ */
interface UseTaskHistoryReturn {
  history: TaskHistory[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useTaskHistory(taskId: string | undefined): UseTaskHistoryReturn {
  const [history, setHistory] = useState<TaskHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!taskId) return;

    try {
      setLoading(true);
      setError(null);
      const data = await tasksService.getHistory(taskId);
      setHistory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar histórico');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    loading,
    error,
    refresh: fetchHistory,
  };
}

/* ============================================
   useCreateTask - Create new task
   ============================================ */
interface UseCreateTaskReturn {
  createTask: (data: CreateTaskRequest) => Promise<Task>;
  loading: boolean;
  error: string | null;
}

export function useCreateTask(): UseCreateTaskReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTask = useCallback(async (data: CreateTaskRequest): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const task = await tasksService.create(data);
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao criar tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createTask,
    loading,
    error,
  };
}

/* ============================================
   useUpdateTask - Update task
   ============================================ */
interface UseUpdateTaskReturn {
  updateTask: (taskId: string, data: UpdateTaskRequest) => Promise<Task>;
  loading: boolean;
  error: string | null;
}

export function useUpdateTask(): UseUpdateTaskReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTask = useCallback(async (taskId: string, data: UpdateTaskRequest): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const task = await tasksService.update(taskId, data);
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateTask,
    loading,
    error,
  };
}

/* ============================================
   useDeleteTask - Delete task
   ============================================ */
interface UseDeleteTaskReturn {
  deleteTask: (taskId: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function useDeleteTask(): UseDeleteTaskReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteTask = useCallback(async (taskId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      await tasksService.remove(taskId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao excluir tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    deleteTask,
    loading,
    error,
  };
}

/* ============================================
   useTaskActions - Task workflow actions
   ============================================ */
interface UseTaskActionsReturn {
  startTask: (taskId: string) => Promise<Task>;
  submitTask: (taskId: string, comment?: string) => Promise<Task>;
  approveTask: (taskId: string, comment?: string) => Promise<Task>;
  returnTask: (taskId: string, comment: string) => Promise<Task>;
  loading: boolean;
  error: string | null;
}

export function useTaskActions(): UseTaskActionsReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startTask = useCallback(async (taskId: string): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const task = await tasksService.start(taskId);
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao iniciar tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitTask = useCallback(async (taskId: string, comment?: string): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const data: TaskActionRequest = comment ? { comment } : {};
      const task = await tasksService.submit(taskId, data);
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao enviar tarefa para revisão';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const approveTask = useCallback(async (taskId: string, comment?: string): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const data: TaskActionRequest = comment ? { comment } : {};
      const task = await tasksService.approve(taskId, data);
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao aprovar tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const returnTask = useCallback(async (taskId: string, comment: string): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const task = await tasksService.return(taskId, { comment });
      return task;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao devolver tarefa';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    startTask,
    submitTask,
    approveTask,
    returnTask,
    loading,
    error,
  };
}
