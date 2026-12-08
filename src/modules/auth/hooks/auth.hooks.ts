import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useContext } from 'react';
import { authService, type LoginRequest, type ChangePasswordRequest } from '../../../api/services/auth.service';
import AuthContext from '../context/auth-context';

/**
 * Hook to access the Auth Context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Hook for logging in to the backoffice
 */
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      // Cache the user data
      queryClient.setQueryData(['user'], data.user);
      console.log('Login successful:', data);
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });
};

/**
 * Hook for logging out from the backoffice
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear all cached data on logout
      queryClient.clear();
      console.log('Logout successful');
    },
    onError: (error) => {
      console.error('Logout failed:', error);
    },
  });
};

/**
 * Hook for changing user password
 */
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
    onSuccess: () => {
      console.log('Password changed successfully');
    },
    onError: (error) => {
      console.error('Password change failed:', error);
    },
  });
};

/**
 * Hook for fetching the current user profile
 */
export const useProfile = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => authService.getProfile(),
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
  });
};
