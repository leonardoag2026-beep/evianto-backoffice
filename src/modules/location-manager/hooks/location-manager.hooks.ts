import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  eventsService,
  type Location,
  type CreateLocationRequest,
  type UpdateLocationRequest,
  type PaginatedLocationsResponse,
} from '../../../api/services/events.service';

// Query Keys
export const LOCATIONS_KEYS = {
  all: ['locations'] as const,
  lists: () => [...LOCATIONS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...LOCATIONS_KEYS.lists(), filters] as const,
  details: () => [...LOCATIONS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...LOCATIONS_KEYS.details(), id] as const,
};

/**
 * Get all locations with pagination
 */
export const useLocations = (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  return useQuery<PaginatedLocationsResponse>({
    queryKey: LOCATIONS_KEYS.list(params),
    queryFn: () => eventsService.getLocations(params),
  });
};

/**
 * Get location by ID
 */
export const useLocation = (id: string, enabled = true) => {
  return useQuery<Location>({
    queryKey: LOCATIONS_KEYS.detail(id),
    queryFn: () => eventsService.getLocationById(id),
    enabled: enabled && !!id,
  });
};

/**
 * Create new location
 */
export const useCreateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLocationRequest) => eventsService.createLocation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOCATIONS_KEYS.lists() });
    },
  });
};

/**
 * Update location
 */
export const useUpdateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLocationRequest }) =>
      eventsService.updateLocation(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LOCATIONS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: LOCATIONS_KEYS.detail(variables.id) });
    },
  });
};

/**
 * Delete location
 */
export const useDeleteLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsService.deleteLocation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOCATIONS_KEYS.lists() });
    },
  });
};
