import axiosInstance from '../axiosInstance';
import type { UserRole } from './backoffice-users.service';

// Types for Tasks
export type TaskStatus = 'pending' | 'in_progress' | 'under_review' | 'completed' | 'returned';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

// User info embedded in task responses
export interface TaskUser {
  id: number;
  uuid: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  loginCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: number;
  uuid: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  createdById: number;
  assignedToId: number | null;
  createdBy?: TaskUser;
  assignedTo?: TaskUser;
  dueDate: string | null;
  startedAt: string | null;
  submittedAt: string | null;
  completedAt: string | null;
  returnCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskHistory {
  id: number;
  taskId: number;
  changedById: number;
  changedBy?: TaskUser;
  fromStatus: TaskStatus | null;
  toStatus: TaskStatus;
  comment: string | null;
  createdAt: string;
}

// Full task response from GET /backoffice/tasks/{taskId} - includes history
export interface TaskWithHistory extends Omit<Task, 'createdBy' | 'assignedTo'> {
  createdBy: TaskUser;
  assignedTo: TaskUser | null;
  history: TaskHistory[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedTasksResponse {
  data: Task[];
  pagination: Pagination;
}

export interface ListTasksParams {
  page?: number;
  limit?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedToId?: number;
  createdById?: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignedToId?: number;
  dueDate?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignedToId?: number;
  dueDate?: string;
}

export interface TaskActionRequest {
  comment?: string;
}

export const tasksService = {
  // GET /backoffice/tasks
  list: async (params?: ListTasksParams): Promise<PaginatedTasksResponse> => {
    const response = await axiosInstance.get('/backoffice/tasks', { params });
    return response.data;
  },

  // POST /backoffice/tasks
  create: async (data: CreateTaskRequest): Promise<Task> => {
    const response = await axiosInstance.post('/backoffice/tasks', data);
    return response.data;
  },

  // GET /backoffice/tasks/{taskId}
  getById: async (taskId: string): Promise<TaskWithHistory> => {
    const response = await axiosInstance.get(`/backoffice/tasks/${taskId}`);
    return response.data;
  },

  // PATCH /backoffice/tasks/{taskId}
  update: async (taskId: string, data: UpdateTaskRequest): Promise<Task> => {
    const response = await axiosInstance.patch(`/backoffice/tasks/${taskId}`, data);
    return response.data;
  },

  // DELETE /backoffice/tasks/{taskId}
  remove: async (taskId: string): Promise<{ message: string }> => {
    const response = await axiosInstance.delete(`/backoffice/tasks/${taskId}`);
    return response.data;
  },

  // POST /backoffice/tasks/{taskId}/start
  start: async (taskId: string): Promise<Task> => {
    const response = await axiosInstance.post(`/backoffice/tasks/${taskId}/start`);
    return response.data;
  },

  // POST /backoffice/tasks/{taskId}/submit
  submit: async (taskId: string, data?: TaskActionRequest): Promise<Task> => {
    const response = await axiosInstance.post(`/backoffice/tasks/${taskId}/submit`, data || {});
    return response.data;
  },

  // POST /backoffice/tasks/{taskId}/approve
  approve: async (taskId: string, data?: TaskActionRequest): Promise<Task> => {
    const response = await axiosInstance.post(`/backoffice/tasks/${taskId}/approve`, data || {});
    return response.data;
  },

  // POST /backoffice/tasks/{taskId}/return
  return: async (taskId: string, data: TaskActionRequest): Promise<Task> => {
    const response = await axiosInstance.post(`/backoffice/tasks/${taskId}/return`, data);
    return response.data;
  },

  // GET /backoffice/tasks/{taskId}/history
  getHistory: async (taskId: string): Promise<TaskHistory[]> => {
    const response = await axiosInstance.get(`/backoffice/tasks/${taskId}/history`);
    return response.data;
  },
};

export default tasksService;
