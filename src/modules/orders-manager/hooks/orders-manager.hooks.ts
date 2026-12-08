import { useQuery } from '@tanstack/react-query';
import { ordersService } from '../../../api/services/orders.service';
import type { Order, PaginatedOrdersResponse } from '../../../api/services/orders.service';

// Query Keys
export const ORDERS_KEYS = {
  all: ['orders'] as const,
  lists: () => [...ORDERS_KEYS.all, 'list'] as const,
  list: (filters?: object) => [...ORDERS_KEYS.lists(), filters] as const,
  details: () => [...ORDERS_KEYS.all, 'detail'] as const,
  detail: (id: string | undefined) => [...ORDERS_KEYS.details(), id] as const,
};

// Filters interface
export interface OrdersFilters {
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
/**
 * Get paginated list of orders with filters
 */
export const useOrders = (filters: OrdersFilters) => {
  return useQuery<PaginatedOrdersResponse>({
    queryKey: ORDERS_KEYS.list(filters),
    queryFn: () => ordersService.list(filters),
  });
};

/**
 * Get a single order by ID
 */
export const useOrder = (orderId: string | undefined) => {
  return useQuery<Order>({
    queryKey: ORDERS_KEYS.detail(orderId || ''),
    queryFn: () => ordersService.getById(orderId!).then((res) => res.order),
    enabled: !!orderId,
  });
};
