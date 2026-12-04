import type { Tone } from '../../components/StatusBadge';
import type { PurchaseStatus } from '../../purchase/types';

/** Badge colour for each purchase status. */
export const PURCHASE_TONE: Record<PurchaseStatus, Tone> = {
  pending: 'warning',
  approved: 'neutral',
  partial: 'warning',
  received: 'success',
  rejected: 'danger',
  cancelled: 'danger',
};
