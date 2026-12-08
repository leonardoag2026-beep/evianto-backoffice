import axiosInstance from '../axiosInstance';

// Types for Tickets (Backoffice Tickets)
export interface Ticket {
  id: string;
  orderId: string;
  customerAuthUuid: string;
  eventId: string;
  scheduleId: string;
  seatZone: string;
  seatRow: string;
  seatColumn: string;
  ticketType: string;
  code: string;
  status: 'issued' | 'used' | 'revoked';
  issuedAt: string;
  revokedAt?: string | null;
  usedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTicketsResponse {
  items: Ticket[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListTicketsParams {
  page?: number;
  limit?: number;
  code?: string;
  orderId?: string;
  customerAuthUuid?: string;
  scheduleId?: string;
  eventId?: string;
  status?: 'issued' | 'used' | 'revoked';
  seatZone?: string;
  seatRow?: string;
  seatColumn?: string;
  issuedFrom?: string;
  issuedTo?: string;
}

export interface RevokeTicketRequest {
  reason: string;
}

export interface VerifyTicketRequest {
  code: string;
  markUsed?: boolean;
}

export interface TicketResponse {
  ticket: Ticket;
}

export const ticketsService = {
  // GET /backoffice/tickets
  list: async (params?: ListTicketsParams): Promise<PaginatedTicketsResponse> => {
    const response = await axiosInstance.get('/backoffice/tickets', { params });
    return response.data;
  },

  // GET /backoffice/tickets/{ticketId}
  getById: async (ticketId: string): Promise<TicketResponse> => {
    const response = await axiosInstance.get(`/backoffice/tickets/${ticketId}`);
    return response.data;
  },

  // POST /backoffice/tickets/{ticketId}/revoke
  revoke: async (ticketId: string, data: RevokeTicketRequest): Promise<TicketResponse> => {
    const response = await axiosInstance.post(`/backoffice/tickets/${ticketId}/revoke`, data);
    return response.data;
  },

  // POST /backoffice/tickets/{ticketId}/use
  use: async (ticketId: string): Promise<TicketResponse> => {
    const response = await axiosInstance.post(`/backoffice/tickets/${ticketId}/use`);
    return response.data;
  },

  // POST /backoffice/tickets/verify
  verify: async (data: VerifyTicketRequest): Promise<TicketResponse> => {
    const response = await axiosInstance.post('/backoffice/tickets/verify', data);
    return response.data;
  },
};

export default ticketsService;
