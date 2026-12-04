import type { Tone } from '../../components/StatusBadge';
import type { OrderStatus } from '../../orders/types';

/** Badge colour for each order status. */
export const STATUS_TONE: Record<OrderStatus, Tone> = {
  pending: 'warning',
  approved: 'success',
  partial: 'success',
  fulfilled: 'success',
  rejected: 'danger',
  cancelled: 'danger',
};
