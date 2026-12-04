import { can } from '../src/config/permissions';
import { quickActionsFor } from '../src/home/quickActions';

describe('quick actions', () => {
  it('gives the owner every action', () => {
    expect(quickActionsFor(p => can('owner', p)).map(a => a.key)).toEqual([
      'order',
      'quotation',
      'invoice',
      'purchase',
      'expense',
    ]);
  });

  it('limits a sales user to what they may start', () => {
    expect(quickActionsFor(p => can('sales', p)).map(a => a.key)).toEqual([
      'order',
      'quotation',
    ]);
  });

  it('shows nothing when nothing is allowed', () => {
    expect(quickActionsFor(() => false)).toEqual([]);
  });
});
