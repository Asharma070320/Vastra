import type { Tone } from '../../components/StatusBadge';
import type { PaymentStatus } from '../../invoices/types';

export const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  unpaid: 'warning',
  partial: 'warning',
  paid: 'success',
  overdue: 'danger',
};
