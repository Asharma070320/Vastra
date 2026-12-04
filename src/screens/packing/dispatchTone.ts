import type { Tone } from '../../components/StatusBadge';
import type { DispatchStage } from '../../packing/dispatch';

export const STAGE_TONE: Record<DispatchStage, Tone> = {
  to_pack: 'neutral',
  to_send: 'warning',
  in_transit: 'warning',
  done: 'success',
};
