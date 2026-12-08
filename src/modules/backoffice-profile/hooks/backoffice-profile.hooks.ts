import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import authService, {
  type BackofficeUser,
  type ChangePasswordRequest,
} from '../../../api/services/auth.service';

// ==================== QUERY KEYS ====================
export const PROFILE_KEYS = {
  all: ['profile'] as const,
  detail: () => [...PROFILE_KEYS.all, 'detail'] as const,
};

// ==================== HOOKS ====================

/**
 * Get current user profile
 */
export const useProfile = (enabled = true) => {
  return useQuery<BackofficeUser>({
    queryKey: PROFILE_KEYS.detail(),
    queryFn: () => authService.getProfile(),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Change user password
 */
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
  });
};

/**
 * Logout user
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear all cached queries on logout
      queryClient.clear();
    },
  });
};
