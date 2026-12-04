import type { Tone } from '../../components/StatusBadge';
import type { QuotationStatus } from '../../quotations/types';

export const quotationTone = (status: QuotationStatus): Tone =>
  ({
    draft: 'neutral',
    sent: 'warning',
    accepted: 'success',
    converted: 'success',
    rejected: 'danger',
  }[status] as Tone);
