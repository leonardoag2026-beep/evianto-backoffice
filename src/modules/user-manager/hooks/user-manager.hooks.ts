import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import customersAuthService, {
  type CustomerAuthUser,
  type ListCustomerAuthUsersParams,
  type CreateCustomerAuthUserRequest,
  type UpdateCustomerAuthUserRequest,
  type PaginatedCustomerAuthUsersResponse,
} from '../../../api/services/customers-auth.service';
import customersProfilesService, {
  type CustomerProfile,
  type ListCustomerProfilesParams,
  type CreateCustomerProfileRequest,
  type UpdateCustomerProfileRequest,
  type PaginatedCustomerProfilesResponse,
} from '../../../api/services/customers-profiles.service';
import ticketsService, {
  type ListTicketsParams,
  type RevokeTicketRequest,
  type VerifyTicketRequest,
  type PaginatedTicketsResponse,
} from '../../../api/services/tickets.service';

// ==================== QUERY KEYS ====================
export const CUSTOMER_AUTH_KEYS = {
  all: ['customer-auth'] as const,
  lists: () => [...CUSTOMER_AUTH_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...CUSTOMER_AUTH_KEYS.lists(), filters] as const,
  details: () => [...CUSTOMER_AUTH_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...CUSTOMER_AUTH_KEYS.details(), id] as const,
};

export const CUSTOMER_PROFILES_KEYS = {
  all: ['customer-profiles'] as const,
  lists: () => [...CUSTOMER_PROFILES_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...CUSTOMER_PROFILES_KEYS.lists(), filters] as const,
  details: () => [...CUSTOMER_PROFILES_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...CUSTOMER_PROFILES_KEYS.details(), id] as const,
};

export const TICKETS_KEYS = {
  all: ['tickets'] as const,
  lists: () => [...TICKETS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...TICKETS_KEYS.lists(), filters] as const,
  details: () => [...TICKETS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...TICKETS_KEYS.details(), id] as const,
};

// ==================== CUSTOMER AUTH HOOKS ====================

/**
 * Get paginated list of customer auth users
 */
export const useCustomerAuthUsers = (params?: ListCustomerAuthUsersParams) => {
  return useQuery<PaginatedCustomerAuthUsersResponse>({
    queryKey: CUSTOMER_AUTH_KEYS.list(params),
    queryFn: () => customersAuthService.list(params),
  });
};

/**
 * Get single customer auth user by ID
 */
export const useCustomerAuthUser = (userId: string, enabled = true) => {
  return useQuery<CustomerAuthUser>({
    queryKey: CUSTOMER_AUTH_KEYS.detail(userId),
    queryFn: () => customersAuthService.getById(userId),
    enabled: enabled && !!userId,
  });
};

/**
 * Create new customer auth user
 */
export const useCreateCustomerAuthUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomerAuthUserRequest) => customersAuthService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_AUTH_KEYS.lists() });
    },
  });
};

/**
 * Update customer auth user
 */
export const useUpdateCustomerAuthUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateCustomerAuthUserRequest }) =>
      customersAuthService.update(userId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_AUTH_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_AUTH_KEYS.detail(variables.userId) });
    },
  });
};

/**
 * Delete customer auth user
 */
export const useDeleteCustomerAuthUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => customersAuthService.remove(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_AUTH_KEYS.lists() });
    },
  });
};

// ==================== CUSTOMER PROFILES HOOKS ====================

/**
 * Get paginated list of customer profiles
 */
export const useCustomerProfiles = (params?: ListCustomerProfilesParams) => {
  return useQuery<PaginatedCustomerProfilesResponse>({
    queryKey: CUSTOMER_PROFILES_KEYS.list(params),
    queryFn: () => customersProfilesService.list(params),
  });
};

/**
 * Get single customer profile by ID
 */
export const useCustomerProfile = (profileId: string, enabled = true) => {
  return useQuery<CustomerProfile>({
    queryKey: CUSTOMER_PROFILES_KEYS.detail(profileId),
    queryFn: () => customersProfilesService.getById(profileId),
    enabled: enabled && !!profileId,
  });
};

/**
 * Create new customer profile
 */
export const useCreateCustomerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomerProfileRequest) => customersProfilesService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILES_KEYS.lists() });
    },
  });
};

/**
 * Update customer profile
 */
export const useUpdateCustomerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ profileId, data }: { profileId: string; data: UpdateCustomerProfileRequest }) =>
      customersProfilesService.update(profileId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILES_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILES_KEYS.detail(variables.profileId) });
    },
  });
};

/**
 * Delete customer profile
 */
export const useDeleteCustomerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profileId: string) => customersProfilesService.remove(profileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PROFILES_KEYS.lists() });
    },
  });
};

// ==================== TICKETS HOOKS ====================

/**
 * Get paginated list of tickets
 */
export const useTickets = (params?: ListTicketsParams) => {
  return useQuery<PaginatedTicketsResponse>({
    queryKey: TICKETS_KEYS.list(params),
    queryFn: () => ticketsService.list(params),
  });
};

/**
 * Get single ticket by ID
 */
export const useTicket = (ticketId: string, enabled = true) => {
  return useQuery({
    queryKey: TICKETS_KEYS.detail(ticketId),
    queryFn: () => ticketsService.getById(ticketId),
    enabled: enabled && !!ticketId,
  });
};

/**
 * Revoke a ticket
 */
export const useRevokeTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ticketId, data }: { ticketId: string; data: RevokeTicketRequest }) =>
      ticketsService.revoke(ticketId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TICKETS_KEYS.detail(variables.ticketId) });
    },
  });
};

/**
 * Mark a ticket as used
 */
export const useUseTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: string) => ticketsService.use(ticketId),
    onSuccess: (_, ticketId) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TICKETS_KEYS.detail(ticketId) });
    },
  });
};

/**
 * Verify a ticket by code
 */
export const useVerifyTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VerifyTicketRequest) => ticketsService.verify(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TICKETS_KEYS.lists() });
    },
  });
};
