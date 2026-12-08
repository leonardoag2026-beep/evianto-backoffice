import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  eventsService,
  type Event,
  type Location,
  type CreateEventRequest,
  type UpdateEventRequest,
  type CreateLocationRequest,
  type UpdateLocationRequest,
  type CreateScheduleRequest,
  type UpdateScheduleRequest,
  type PaginatedEventsResponse,
  type PaginatedLocationsResponse,
} from '../../../api/services/events.service';

// Query Keys
export const EVENTS_KEYS = {
  all: ['events'] as const,
  lists: () => [...EVENTS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...EVENTS_KEYS.lists(), filters] as const,
  details: () => [...EVENTS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...EVENTS_KEYS.details(), id] as const,
  slug: (slug: string) => [...EVENTS_KEYS.all, 'slug', slug] as const,
};

export const SCHEDULES_KEYS = {
  all: ['schedules'] as const,
  lists: () => [...SCHEDULES_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...SCHEDULES_KEYS.lists(), filters] as const,
  details: () => [...SCHEDULES_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...SCHEDULES_KEYS.details(), id] as const,
};

export const LOCATIONS_KEYS = {
  all: ['locations'] as const,
  lists: () => [...LOCATIONS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...LOCATIONS_KEYS.lists(), filters] as const,
  details: () => [...LOCATIONS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...LOCATIONS_KEYS.details(), id] as const,
};

// ==================== LOCATIONS HOOKS ====================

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

// ==================== EVENTS HOOKS ====================

/**
 * Get all events with pagination and filters
 */
export const useEvents = (params?: {
  page?: number;
  limit?: number;
  status?: 'draft' | 'published' | 'archived';
  search?: string;
  tags?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'publishedAt' | 'title';
  sortOrder?: 'ASC' | 'DESC';
}) => {
  return useQuery<PaginatedEventsResponse>({
    queryKey: EVENTS_KEYS.list(params),
    queryFn: () => eventsService.getEvents(params),
  });
};

/**
 * Get event by ID
 */
export const useEvent = (id: string, enabled = true) => {
  return useQuery<Event>({
    queryKey: EVENTS_KEYS.detail(id),
    queryFn: () => eventsService.getEventById(id),
    enabled: enabled && !!id,
  });
};

/**
 * Create new event
 */
export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventRequest) => eventsService.createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
    },
  });
};

/**
 * Update event
 */
export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEventRequest }) =>
      eventsService.updateEvent(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.detail(variables.id) });
    },
  });
};

/**
 * Delete event
 */
export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsService.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
    },
  });
};

/**
 * Publish event
 */
export const usePublishEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsService.publishEvent(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.detail(id) });
    },
  });
};

/**
 * Cancel event
 */
export const useCancelEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsService.cancelEvent(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.detail(id) });
    },
  });
};

// ==================== SCHEDULES HOOKS ====================

/**
 * Get all schedules with filters and pagination
 */
export const useSchedules = (params?: {
  page?: number;
  limit?: number;
  eventId?: string;
  locationId?: string;
  status?: 'draft' | 'published' | 'archived';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'date';
  sortOrder?: 'ASC' | 'DESC';
}) => {
  return useQuery({
    queryKey: SCHEDULES_KEYS.list(params),
    queryFn: () => eventsService.getSchedules(params),
  });
};

/**
 * Get schedule by ID
 */
export const useSchedule = (id: string, enabled = true) => {
  return useQuery({
    queryKey: SCHEDULES_KEYS.detail(id),
    queryFn: () => eventsService.getScheduleById(id),
    enabled: enabled && !!id,
  });
};

/**
 * Create new schedule
 */
export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateScheduleRequest) => eventsService.createSchedule(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SCHEDULES_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.detail(data.schedule.event.id) });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
    },
  });
};

/**
 * Update schedule
 */
export const useUpdateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateScheduleRequest }) =>
      eventsService.updateSchedule(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: SCHEDULES_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: SCHEDULES_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.detail(response.schedule.event.id) });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
    },
  });
};

/**
 * Delete schedule
 */
export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsService.deleteSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCHEDULES_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: EVENTS_KEYS.lists() });
    },
  });
};

// ==================== WAITLIST HOOKS ====================

export const WAITLIST_KEYS = {
  all: ['waitlist'] as const,
  lists: () => [...WAITLIST_KEYS.all, 'list'] as const,
  list: (eventId: string, filters?: object) =>
    [...WAITLIST_KEYS.lists(), eventId, filters] as const,
};

/**
 * Get paginated waitlist entries for an event
 */
export const useWaitlist = (
  eventId: string,
  filters?: { page?: number; limit?: number; search?: string }
) => {
  return useQuery({
    queryKey: WAITLIST_KEYS.list(eventId, filters),
    queryFn: () => eventsService.getWaitlist(eventId, filters),
    enabled: !!eventId,
  });
};