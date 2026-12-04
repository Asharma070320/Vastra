import type { Tone } from '../../components/StatusBadge';
import type { PackageStatus } from '../../packing/types';

export const PACKAGE_TONE: Record<PackageStatus, Tone> = {
  packed: 'warning',
  dispatched: 'warning',
  delivered: 'success',
};
