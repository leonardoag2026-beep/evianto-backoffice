import axiosInstance from '../axiosInstance';

// Types
export type UserRole = 'admin' | 'worker';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface BackofficeUser {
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

export interface LoginResponse {
  message: string;
  user: BackofficeUser;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface LogoutResponse {
  message: string;
}

// Auth Service
// This file contains all API calls related to authentication

export const authService = {
  /**
   * Login to backoffice
   * POST /backoffice/auth/login
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axiosInstance.post('/backoffice/auth/login', credentials);
    return response.data;
  },

  /**
   * Logout from backoffice
   * POST /backoffice/auth/logout
   */
  logout: async (): Promise<LogoutResponse> => {
    const response = await axiosInstance.post('/backoffice/auth/logout');
    return response.data;
  },

  /**
   * Change user password
   * POST /backoffice/auth/change-password
   */
  changePassword: async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
    const response = await axiosInstance.post('/backoffice/auth/change-password', data);
    return response.data;
  },

  /**
   * Get user profile
   * GET /backoffice/auth/profile
   */
  getProfile: async (): Promise<BackofficeUser> => {
    const response = await axiosInstance.get('/backoffice/auth/profile');
    return response.data;
  },
};

export default authService;
