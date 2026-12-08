import axiosInstance from '../axiosInstance';

// Types for Orders (Backoffice Orders)
export interface OrderCustomer {
  uuid: string;
  email: string;
}

export interface OrderItem {
  itemType: string; // e.g., 'EVENT_TICKET'
  name: string;
  quantity: number;
  unitPrice: string;
}

export interface Ticket {
  id: string;
  code: string;
  status: 'issued' | 'revoked' | 'used';
  ticketType: string;
  seatZone: string;
  seatRow: string;
  seatColumn: string;
  eventId: string;
  scheduleId: string;
  issuedAt: string;
}

export interface Order {
  id: string;
  customerAuthUuid: string | null;
  customer: OrderCustomer | null;
  status: 'pending' | 'success' | 'canceled';
  paidAt?: string | null;
  totalAmount: string;
  currency: string;
  items: OrderItem[];
  tickets?: Ticket[];
  invoice?: Record<string, any> | null;
  guestInfo?: {
    name?: string;
    email?: string;
    phone?: string;
    document?: string;
  } | null;
  wasGuestInitially?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedOrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  status?: 'pending' | 'success' | 'canceled';
  customerEmail?: string;
  customerId?: string;
  startDate?: string;
  endDate?: string;
  paymentMethod?: string;
  excludePaymentMethod?: string;
}

export interface CreateOrderRequest {
  customerAuthId: string;
  items: Array<{
    itemType: string;
    name: string;
    quantity: number;
    unitPrice: string;
  }>;
  currency: string;
  invoice?: Record<string, any>;
}

export interface UpdateOrderRequest {
  status?: 'pending' | 'success' | 'canceled';
  paidAt?: string;
  invoice?: Record<string, any>;
}

export interface OrderResponse {
  order: Order;
}

export const ordersService = {
  // GET /backoffice/orders/orders
  list: async (params?: ListOrdersParams): Promise<PaginatedOrdersResponse> => {
    const response = await axiosInstance.get('/backoffice/orders/orders', { params });
    return response.data;
  },

  // POST /backoffice/orders/orders
  create: async (data: CreateOrderRequest): Promise<OrderResponse> => {
    const response = await axiosInstance.post('/backoffice/orders/orders', data);
    return response.data;
  },

  // GET /backoffice/orders/orders/{orderId}
  getById: async (orderId: string): Promise<OrderResponse> => {
    const response = await axiosInstance.get(`/backoffice/orders/orders/${orderId}`);
    return response.data;
  },

  // PATCH /backoffice/orders/orders/{orderId}
  update: async (orderId: string, data: UpdateOrderRequest): Promise<OrderResponse> => {
    const response = await axiosInstance.patch(`/backoffice/orders/orders/${orderId}`, data);
    return response.data;
  },

  // DELETE /backoffice/orders/orders/{orderId}
  remove: async (orderId: string): Promise<void> => {
    await axiosInstance.delete(`/backoffice/orders/orders/${orderId}`);
  },
};

export default ordersService;
