import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  eventsService,
  type Performer,
  type CreatePerformerRequest,
  type UpdatePerformerRequest,
  type PaginatedPerformersResponse,
  type ListPerformersParams
} from '../../../api/services/events.service';

// Query Keys
export const PERFORMERS_KEYS = {
  all: ['performers'] as const,
  lists: () => [...PERFORMERS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...PERFORMERS_KEYS.lists(), filters] as const,
  details: () => [...PERFORMERS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PERFORMERS_KEYS.details(), id] as const,
};

export const usePerformers = (params?: ListPerformersParams) => {
  return useQuery<PaginatedPerformersResponse>({
    queryKey: PERFORMERS_KEYS.list(params),
    queryFn: () => eventsService.getPerformers(params),
  });
};

export const usePerformer = (id: string, enabled = true) => {
  return useQuery<Performer>({
    queryKey: PERFORMERS_KEYS.detail(id),
    queryFn: () => eventsService.getPerformerById(id),
    enabled: enabled && !!id,
  });
};

export const useCreatePerformer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePerformerRequest) => eventsService.createPerformer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PERFORMERS_KEYS.lists() });
    },
  });
};

export const useUpdatePerformer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePerformerRequest }) =>
      eventsService.updatePerformer(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PERFORMERS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: PERFORMERS_KEYS.detail(variables.id) });
    },
  });
};

export const useDeletePerformer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsService.deletePerformer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PERFORMERS_KEYS.lists() });
    },
  });
};