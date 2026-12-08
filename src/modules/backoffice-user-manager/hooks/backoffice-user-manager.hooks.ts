import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import backofficeUsersService, {
  type BackofficeUserAdmin,
  type ListUsersParams,
  type CreateUserRequest,
  type UpdateUserRequest,
  type PaginatedUsersResponse,
} from '../../../api/services/backoffice-users.service';
import emailService, {
  type AssignMailboxRequest,
  type AssignMailboxResponse,
  type UnassignedMailbox,
  type EmailAccount,
} from '../../../api/services/email.service';

// ==================== QUERY KEYS ====================
export const BACKOFFICE_USERS_KEYS = {
  all: ['backoffice-users'] as const,
  lists: () => [...BACKOFFICE_USERS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...BACKOFFICE_USERS_KEYS.lists(), filters] as const,
  details: () => [...BACKOFFICE_USERS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...BACKOFFICE_USERS_KEYS.details(), id] as const,
};

export const EMAIL_KEYS = {
  all: ['email'] as const,
  unassigned: () => [...EMAIL_KEYS.all, 'unassigned'] as const,
  accounts: () => [...EMAIL_KEYS.all, 'accounts'] as const,
  domains: () => [...EMAIL_KEYS.all, 'domains'] as const,
};

// ==================== HOOKS ====================

/**
 * Get paginated list of backoffice users
 */
export const useBackofficeUsers = (params?: ListUsersParams) => {
  return useQuery<PaginatedUsersResponse>({
    queryKey: BACKOFFICE_USERS_KEYS.list(params),
    queryFn: () => backofficeUsersService.list(params),
  });
};

/**
 * Get single backoffice user by UUID
 */
export const useBackofficeUser = (userId: string | undefined, enabled = true) => {
  return useQuery<BackofficeUserAdmin>({
    queryKey: BACKOFFICE_USERS_KEYS.detail(userId || ''),
    queryFn: () => backofficeUsersService.getById(userId!),
    enabled: enabled && !!userId,
  });
};

/**
 * Create new backoffice user
 */
export const useCreateBackofficeUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserRequest) => backofficeUsersService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.lists() });
    },
  });
};

/**
 * Update backoffice user
 */
export const useUpdateBackofficeUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserRequest }) =>
      backofficeUsersService.update(userId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.detail(variables.userId) });
    },
  });
};

/**
 * Delete backoffice user
 */
export const useDeleteBackofficeUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => backofficeUsersService.delete(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.lists() });
    },
  });
};

/**
 * Get all email accounts
 */
export const useEmailAccounts = () => {
  return useQuery<EmailAccount[]>({
    queryKey: EMAIL_KEYS.accounts(),
    queryFn: () => emailService.getAccounts(),
  });
};

/**
 * Get unassigned Mailcow mailboxes
 */
export const useUnassignedMailboxes = () => {
  return useQuery<UnassignedMailbox[]>({
    queryKey: EMAIL_KEYS.unassigned(),
    queryFn: () => emailService.getUnassignedMailboxes(),
  });
};

/**
 * Assign or create mailbox for a backoffice user
 */
export const useAssignMailbox = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssignMailboxRequest) => emailService.assignMailbox(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_KEYS.unassigned() });
      queryClient.invalidateQueries({ queryKey: EMAIL_KEYS.accounts() });
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.lists() });
    },
  });
};

/**
 * Delete/unlink email account
 */
export const useDeleteEmailAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (email: string) => emailService.deleteAccount(email),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_KEYS.unassigned() });
      queryClient.invalidateQueries({ queryKey: EMAIL_KEYS.accounts() });
      queryClient.invalidateQueries({ queryKey: BACKOFFICE_USERS_KEYS.lists() });
    },
  });
};
