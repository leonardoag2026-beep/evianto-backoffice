import axiosInstance from '../axiosInstance';

// Events Service
// This file contains all API calls related to events management

// Types
export interface Location {
  id: string;
  name: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  image?: {
    id: string;
    name: string;
    extension: string;
  };
  seatingPlan?: {
    id: string;
    name: string;
    zones: string[];
    capacity: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  tags?: string[];
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  eventHighlight?: string | null;
  status: 'draft' | 'published' | 'archived';
  coupons?: Array<{
    coupon: string;
    discountPercentage?: string;
    discountValue?: string;
  }>;
  posterImage?: {
    id: string;
    name: string;
    extension: string;
  };
  bannerImage?: {
    id: string;
    name: string;
    extension: string;
  };
  schedules?: Array<{
    id: string;
    date: string;
    status: 'draft' | 'published' | 'archived';
    location: {
      id: string;
      name: string;
      city: string;
    };
  }>;
  publishedAt?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Schedule {
  id: string;
  date: string;
  status: 'draft' | 'published' | 'archived';
  event: {
    id: string;
    title: string;
    slug: string;
    status?: 'draft' | 'published' | 'archived';
  };
  location: {
    id: string;
    name: string;
    street?: string;
    city: string;
    state?: string;
    country?: string;
    image?: {
      id: string;
      name: string;
      extension: string;
    };
    seatingPlan?: {
      id: string;
      name: string;
      zones: string[];
      capacity: number;
    };
  };
  prices: Array<{
    id: string;
    zone: string;
    name: string;
    price: number;
    seatsPerTicket: number;
    limitValue?: string | null;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduleRequest {
  eventId: string;
  locationId: string;
  date: string;
  status?: 'draft' | 'published' | 'archived';
  prices?: Array<{
    zone: string;
    name: string;
    price: number;
    seatsPerTicket?: number;
    limitValue?: string | null;
  }>;
  ticketTypes?: Array<{
    name: string;
    seatsPerTicket?: number;
    zonePrices: Array<{
      zone: string;
      price: number;
      limitValue?: string | null;
    }>;
  }>;
}

export interface UpdateScheduleRequest {
  locationId?: string;
  date?: string;
  status?: 'draft' | 'published' | 'archived';
  prices?: Array<{
    zone: string;
    name: string;
    price: number;
    seatsPerTicket?: number;
    limitValue?: string | null;
  }>;
  ticketTypes?: Array<{
    name: string;
    seatsPerTicket?: number;
    zonePrices: Array<{
      zone: string;
      price: number;
      limitValue?: string | null;
    }>;
  }>;
}

export interface PaginatedSchedulesResponse {
  schedules: Schedule[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateLocationRequest {
  name: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country: string;
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  image?: File;
  seatingPlan?: object;
}

export interface UpdateLocationRequest {
  name?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  image?: File;
  seatingPlan?: object;
}

export interface CreateEventRequest {
  slug: string;
  title: string;
  tags?: string[];
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  eventHighlight?: string | null;
  status?: 'draft' | 'published' | 'archived';
  coupons?: Array<{
    coupon: string;
    discountPercentage?: string;
    discountValue?: string;
  }>;
  posterImage?: File;
  bannerImage?: File;
  gallery?: File[];
  brandingImages?: File[];
  brandingImageIds?: string[];
  performerIds?: string[]; // Updated from 'performers'
  schedules?: any[]; // Array of schedule objects
}

export interface UpdateEventRequest {
  slug?: string;
  title?: string;
  tags?: string[];
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  eventHighlight?: string | null;
  status?: 'draft' | 'published' | 'archived';
  coupons?: Array<{
    coupon: string;
    discountPercentage?: string;
    discountValue?: string;
  }>;
  posterImage?: File;
  bannerImage?: File;
  gallery?: File[];
  brandingImages?: File[];
  brandingImageIds?: string[];
  performerIds?: string[]; // Updated from 'performers'
  schedules?: any[]; // Array of schedule objects
}

export interface PaginatedEventsResponse {
  events: Event[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedLocationsResponse {
  locations: Location[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ==================== PERFORMER TYPES ====================

export type PerformerType = 'person' | 'group' | 'company';

export interface Performer {
  id: string;
  name: string;
  description?: string;
  type: PerformerType;
  profileImage?: any;
  gallery?: any[];
}

export interface PaginatedPerformersResponse {
  performers: Performer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListPerformersParams {
  page?: number;
  limit?: number;
  name?: string;
  type?: PerformerType;
}

export interface CreatePerformerRequest {
  name: string;
  description?: string;
  type?: PerformerType;
  profileImage?: File;
  gallery?: File[];
}

export interface UpdatePerformerRequest {
  name?: string;
  description?: string;
  type?: PerformerType;
  profileImage?: File;
  gallery?: File[];
}

export const eventsService = {
  // ==================== LOCATIONS ====================
  
  /**
   * Get all locations with pagination
   */
  getLocations: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    country?: string;
    state?: string;
    city?: string;
    sortBy?: 'createdAt' | 'updatedAt' | 'name';
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<PaginatedLocationsResponse> => {
    const response = await axiosInstance.get('/backoffice/events/locations', {
      params,
    });
    return response.data;
  },

  /**
   * Get location by ID
   */
  getLocationById: async (id: string): Promise<Location> => {
    const response = await axiosInstance.get(`/backoffice/events/locations/${id}`);
    return response.data.location || response.data;
  },

  /**
   * Create new location
   */
  createLocation: async (data: CreateLocationRequest): Promise<Location> => {
    const formData = new FormData();
    
    formData.append('name', data.name);
    formData.append('country', data.country);
    if (data.street) formData.append('street', data.street);
    if (data.neighborhood) formData.append('neighborhood', data.neighborhood);
    if (data.city) formData.append('city', data.city);
    if (data.state) formData.append('state', data.state);
    if (data.postalCode) formData.append('postalCode', data.postalCode);
    if (data.shortDescription) formData.append('shortDescription', data.shortDescription);
    if (data.mediumDescription) formData.append('mediumDescription', data.mediumDescription);
    if (data.longDescription) formData.append('longDescription', data.longDescription);
    if (data.detailedDescription) formData.append('detailedDescription', data.detailedDescription);
    if (data.image) formData.append('image', data.image);
    if (data.seatingPlan) formData.append('seatingPlan', JSON.stringify(data.seatingPlan));

    const response = await axiosInstance.post('/backoffice/events/locations', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.location || response.data;
  },

  /**
   * Update location
   */
  updateLocation: async (id: string, data: UpdateLocationRequest): Promise<Location> => {
    const formData = new FormData();
    
    if (data.name) formData.append('name', data.name);
    if (data.country) formData.append('country', data.country);
    if (data.street) formData.append('street', data.street);
    if (data.neighborhood) formData.append('neighborhood', data.neighborhood);
    if (data.city) formData.append('city', data.city);
    if (data.state) formData.append('state', data.state);
    if (data.postalCode) formData.append('postalCode', data.postalCode);
    if (data.shortDescription) formData.append('shortDescription', data.shortDescription);
    if (data.mediumDescription) formData.append('mediumDescription', data.mediumDescription);
    if (data.longDescription) formData.append('longDescription', data.longDescription);
    if (data.detailedDescription) formData.append('detailedDescription', data.detailedDescription);
    if (data.image) formData.append('image', data.image);
    if (data.seatingPlan) formData.append('seatingPlan', JSON.stringify(data.seatingPlan));

    const response = await axiosInstance.put(`/backoffice/events/locations/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.location || response.data;
  },

  /**
   * Delete location
   */
  deleteLocation: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/backoffice/events/locations/${id}`);
  },

  // ==================== EVENTS ====================

  /**
   * Get all events with pagination and filters
   */
  getEvents: async (params?: {
    page?: number;
    limit?: number;
    status?: 'draft' | 'published' | 'archived';
    search?: string;
    tags?: string;
    sortBy?: 'createdAt' | 'updatedAt' | 'publishedAt' | 'title';
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<PaginatedEventsResponse> => {
    const response = await axiosInstance.get('/backoffice/events', {
      params,
    });
    return response.data;
  },

  /**
   * Get event by ID
   */
  getEventById: async (id: string): Promise<Event> => {
    const response = await axiosInstance.get(`/backoffice/events/events/${id}`);
    return response.data.event || response.data;
  },

  /**
   * Create new event
   */
  createEvent: async (data: CreateEventRequest): Promise<Event> => {
    const formData = new FormData();
    
    formData.append('slug', data.slug);
    formData.append('title', data.title);
    
    if (data.tags && data.tags.length > 0) {
      formData.append('tags', JSON.stringify(data.tags));
    }
    
    if (data.shortDescription) formData.append('shortDescription', data.shortDescription);
    if (data.mediumDescription) formData.append('mediumDescription', data.mediumDescription);
    if (data.longDescription) formData.append('longDescription', data.longDescription);
    if (data.detailedDescription) formData.append('detailedDescription', data.detailedDescription);
    if (data.eventHighlight) formData.append('eventHighlight', data.eventHighlight);
    if (data.status) formData.append('status', data.status);
    
    if (data.coupons) {
      formData.append('coupons', JSON.stringify(data.coupons));
    }
    
    if (data.posterImage) formData.append('posterImage', data.posterImage);
    if (data.bannerImage) formData.append('bannerImage', data.bannerImage);
    
    if (data.gallery && data.gallery.length > 0) {
      data.gallery.forEach((image) => {
        formData.append('gallery', image);
      });
    }
    
    if (data.brandingImages && data.brandingImages.length > 0) {
      data.brandingImages.forEach((image) => {
        formData.append('brandingImages', image);
      });
    }
    
    if (data.brandingImageIds && data.brandingImageIds.length > 0) {
      formData.append('brandingImageIds', JSON.stringify(data.brandingImageIds));
    }
    
    if (data.performerIds && data.performerIds.length > 0) {
      formData.append('performerIds', JSON.stringify(data.performerIds));
    }
    
    if (data.schedules) {
      formData.append('schedules', JSON.stringify(data.schedules));
    }

    const response = await axiosInstance.post('/backoffice/events/events', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.event || response.data;
  },

  /**
   * Update event
   */
  updateEvent: async (id: string, data: UpdateEventRequest): Promise<Event> => {
    const formData = new FormData();
    
    if (data.slug) formData.append('slug', data.slug);
    if (data.title) formData.append('title', data.title);
    if (data.tags && data.tags.length > 0) formData.append('tags', JSON.stringify(data.tags));
    if (data.shortDescription) formData.append('shortDescription', data.shortDescription);
    if (data.mediumDescription) formData.append('mediumDescription', data.mediumDescription);
    if (data.longDescription) formData.append('longDescription', data.longDescription);
    if (data.detailedDescription) formData.append('detailedDescription', data.detailedDescription);
    // Sent whenever explicitly provided (including an empty string) so admins can clear
    // a previously-set highlight, not just set a new one.
    if (data.eventHighlight !== undefined) formData.append('eventHighlight', data.eventHighlight ?? '');
    if (data.status) formData.append('status', data.status);
    
    if (data.coupons) {
      formData.append('coupons', JSON.stringify(data.coupons));
    }
    
    if (data.posterImage) formData.append('posterImage', data.posterImage);
    if (data.bannerImage) formData.append('bannerImage', data.bannerImage);
    
    if (data.gallery && data.gallery.length > 0) {
      data.gallery.forEach((image) => {
        formData.append('gallery', image);
      });
    }
    
    if (data.brandingImages && data.brandingImages.length > 0) {
      data.brandingImages.forEach((image) => {
        formData.append('brandingImages', image);
      });
    }
    
    if (data.brandingImageIds && data.brandingImageIds.length > 0) {
      formData.append('brandingImageIds', JSON.stringify(data.brandingImageIds));
    }
    
    if (data.performerIds && data.performerIds.length > 0) {
      formData.append('performerIds', JSON.stringify(data.performerIds));
    }
    
    if (data.schedules) {
      formData.append('schedules', JSON.stringify(data.schedules));
    }

    const response = await axiosInstance.put(`/backoffice/events/events/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.event || response.data;
  },

  /**
   * Delete event
   */
  deleteEvent: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/backoffice/events/events/${id}`);
  },

  /**
   * Publish event
   */
  publishEvent: async (id: string): Promise<Event> => {
    const response = await axiosInstance.patch(`/backoffice/events/events/${id}/publish`);
    return response.data;
  },

  /**
   * Cancel event
   */
  cancelEvent: async (id: string): Promise<Event> => {
    const response = await axiosInstance.patch(`/backoffice/events/events/${id}/cancel`);
    return response.data;
  },

  // ==================== SCHEDULES ====================

  /**
   * Get all schedules with filters and pagination
   */
  getSchedules: async (params?: {
    page?: number;
    limit?: number;
    eventId?: string;
    locationId?: string;
    status?: 'draft' | 'published' | 'archived';
    dateFrom?: string;
    dateTo?: string;
    sortBy?: 'createdAt' | 'updatedAt' | 'date';
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<PaginatedSchedulesResponse> => {
    const response = await axiosInstance.get('/backoffice/events/schedules', {
      params,
    });
    return response.data;
  },

  /**
   * Get schedule by ID
   */
  getScheduleById: async (id: string): Promise<{ schedule: Schedule }> => {
    const response = await axiosInstance.get(`/backoffice/events/schedules/${id}`);
    return response.data;
  },

  /**
   * Create new schedule
   */
  createSchedule: async (data: CreateScheduleRequest): Promise<{ schedule: Schedule }> => {
    const response = await axiosInstance.post('/backoffice/events/schedules', data);
    return response.data;
  },

  /**
   * Update schedule
   */
  updateSchedule: async (id: string, data: UpdateScheduleRequest): Promise<{ schedule: Schedule }> => {
    const response = await axiosInstance.put(`/backoffice/events/schedules/${id}`, data);
    return response.data;
  },

  /**
   * Delete schedule
   */
  deleteSchedule: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/backoffice/events/schedules/${id}`);
  },

  // ==================== PERFORMERS ====================

  /**
   * List performers with filters and pagination
   */
  getPerformers: async (params?: ListPerformersParams): Promise<PaginatedPerformersResponse> => {
    const response = await axiosInstance.get('/backoffice/events/performers', { params });
    return response.data;
  },

  /**
   * Get performer by ID
   */
  getPerformerById: async (id: string): Promise<Performer> => {
    const response = await axiosInstance.get(`/backoffice/events/performers/${id}`);
    return response.data.performer || response.data;
  },

  /**
   * Create a new performer
   */
  createPerformer: async (data: CreatePerformerRequest): Promise<Performer> => {
    const formData = new FormData();
    
    formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.type) formData.append('type', data.type);
    
    if (data.profileImage) {
      formData.append('profileImage', data.profileImage);
    }
    
    if (data.gallery && data.gallery.length > 0) {
      data.gallery.forEach((image) => {
        formData.append('gallery', image);
      });
    }

    const response = await axiosInstance.post('/backoffice/events/performers', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.performer || response.data;
  },

  /**
   * Update an existing performer
   */
  updatePerformer: async (id: string, data: UpdatePerformerRequest): Promise<Performer> => {
    const formData = new FormData();
    
    if (data.name) formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.type) formData.append('type', data.type);
    
    if (data.profileImage) {
      formData.append('profileImage', data.profileImage);
    }
    
    if (data.gallery && data.gallery.length > 0) {
      data.gallery.forEach((image) => {
        formData.append('gallery', image);
      });
    }

    const response = await axiosInstance.put(`/backoffice/events/performers/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.performer || response.data;
  },

  /**
   * Delete performer
   */
  deletePerformer: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/backoffice/events/performers/${id}`);
  },

  // --- WAITLIST ---

  /**
   * Get paginated waitlist entries for an event
   */
  getWaitlist: async (
    eventId: string,
    params?: { page?: number; limit?: number; search?: string }
  ): Promise<PaginatedWaitlistResponse> => {
    const response = await axiosInstance.get(`/backoffice/events/${eventId}/waitlist`, { params });
    return response.data;
  },
};

// --- WAITLIST TYPES ---

export interface WaitlistEntry {
  id: string;
  eventId: string;
  customerId: number | null;
  email: string;
  name: string | null;
  phone: string | null;
  notified: boolean;
  createdAt: string;
  customer: {
    id: number;
    uuid: string;
    email: string;
  } | null;
}

export interface PaginatedWaitlistResponse {
  entries: WaitlistEntry[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default eventsService;