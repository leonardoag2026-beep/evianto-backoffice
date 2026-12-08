import axiosInstance from '../axiosInstance';

// Types for Customer Auth (Backoffice Customers -> Auth Users)
export interface CustomerAuthUser {
  id: number;
  uuid: string;
  email: string;
  isVerified: boolean;
  verifiedAt?: string | null;
  lastLoginAt?: string | null;
  loginCount: number;
  failedLoginCount: number;
  lastFailedLoginAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedCustomerAuthUsersResponse {
  users: CustomerAuthUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListCustomerAuthUsersParams {
  page?: number;
  limit?: number;
  email?: string;
  isVerified?: boolean | 'true' | 'false';
}

export interface CreateCustomerAuthUserRequest {
  email: string;
  isVerified?: boolean;
}

export interface UpdateCustomerAuthUserRequest {
  email?: string;
  isVerified?: boolean;
}

export const customersAuthService = {
  // GET /backoffice/customers/auth/users
  list: async (params?: ListCustomerAuthUsersParams): Promise<PaginatedCustomerAuthUsersResponse> => {
    const normalized: Record<string, any> = { ...params };
    if (typeof params?.isVerified === 'boolean') {
      normalized.isVerified = params.isVerified ? 'true' : 'false';
    }
    const response = await axiosInstance.get('/backoffice/customers/auth/users', { params: normalized });
    return response.data;
  },

  // POST /backoffice/customers/auth/users
  create: async (data: CreateCustomerAuthUserRequest): Promise<CustomerAuthUser> => {
    const response = await axiosInstance.post('/backoffice/customers/auth/users', data);
    return response.data;
  },

  // GET /backoffice/customers/auth/users/{userId}
  getById: async (userId: string): Promise<CustomerAuthUser> => {
    const response = await axiosInstance.get(`/backoffice/customers/auth/users/${userId}`);
    return response.data;
  },

  // PATCH /backoffice/customers/auth/users/{userId}
  update: async (userId: string, data: UpdateCustomerAuthUserRequest): Promise<CustomerAuthUser> => {
    const response = await axiosInstance.patch(`/backoffice/customers/auth/users/${userId}`, data);
    return response.data;
  },

  // DELETE /backoffice/customers/auth/users/{userId}
  remove: async (userId: string): Promise<{ message: string } | void> => {
    const response = await axiosInstance.delete(`/backoffice/customers/auth/users/${userId}`);
    return response.data;
  },

  // PATCH /backoffice/customers/auth/users/{userId}/archive
  archive: async (userId: string): Promise<CustomerAuthUser> => {
    const response = await axiosInstance.patch(`/backoffice/customers/auth/users/${userId}/archive`);
    return response.data;
  },

  // PATCH /backoffice/customers/auth/users/{userId}/unarchive
  unarchive: async (userId: string): Promise<CustomerAuthUser> => {
    const response = await axiosInstance.patch(`/backoffice/customers/auth/users/${userId}/unarchive`);
    return response.data;
  },
};

export default customersAuthService;
