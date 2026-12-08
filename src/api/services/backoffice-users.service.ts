import axiosInstance from '../axiosInstance';

// Types for Backoffice Users
export type UserRole = 'admin' | 'worker';

export interface BackofficeUserAdmin {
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

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedUsersResponse {
  users: BackofficeUserAdmin[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface MailboxConfigCreate {
  local_part: string;
  domain: string;
  name: string;
}

export interface MailboxConfigLink {
  email: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: UserRole;
  isActive?: boolean;
  mailboxConfig?: {
    create?: MailboxConfigCreate;
    link?: MailboxConfigLink;
  };
}

export interface UpdateUserRequest {
  email?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
}

export const backofficeUsersService = {
  /**
   * Get all backoffice users (Admin only)
   * GET /backoffice/admin/users
   */
  list: async (params?: ListUsersParams): Promise<PaginatedUsersResponse> => {
    const response = await axiosInstance.get('/backoffice/admin/users', { params });
    return response.data;
  },

  /**
   * Create new backoffice user (Admin only)
   * POST /backoffice/admin/users
   */
  create: async (data: CreateUserRequest): Promise<BackofficeUserAdmin> => {
    const response = await axiosInstance.post('/backoffice/admin/users', data);
    return response.data;
  },

  /**
   * Get user by UUID (Admin only)
   * GET /backoffice/admin/users/{userId}
   */
  getById: async (userId: string): Promise<BackofficeUserAdmin> => {
    const response = await axiosInstance.get(`/backoffice/admin/users/${userId}`);
    return response.data;
  },

  /**
   * Update backoffice user (Admin only)
   * PATCH /backoffice/admin/users/{userId}
   */
  update: async (userId: string, data: UpdateUserRequest): Promise<BackofficeUserAdmin> => {
    const response = await axiosInstance.patch(`/backoffice/admin/users/${userId}`, data);
    return response.data;
  },

  /**
   * Delete backoffice user (Admin only)
   * DELETE /backoffice/admin/users/{userId}
   */
  delete: async (userId: string): Promise<{ message: string }> => {
    const response = await axiosInstance.delete(`/backoffice/admin/users/${userId}`);
    return response.data;
  },
};

export default backofficeUsersService;
