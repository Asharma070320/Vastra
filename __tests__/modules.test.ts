import { MORE_MODULES, visibleModules } from '../src/config/modules';

describe('visibleModules', () => {
  it('shows every module until the server restricts them', () => {
    expect(visibleModules()).toHaveLength(MORE_MODULES.length);
  });

  it('keeps only the enabled modules, in menu order', () => {
    const shown = visibleModules(['reports', 'customers']);
    expect(shown.map(m => m.key)).toEqual(['customers', 'reports']);
  });

  it('shows nothing when no module is enabled', () => {
    expect(visibleModules([])).toEqual([]);
  });

  it('has the modules listed in the specification', () => {
    expect(MORE_MODULES.map(m => m.label)).toEqual([
      'Customers',
      'Suppliers',
      'Quotations',
      'Purchase',
      'Production',
      'Karigars',
      'Packing',
      'Dispatch',
      'Invoices',
      'Returns',
      'Accounts',
      'Reports',
      'Employees',
      'Settings',
      'Subscription',
      'Support',
    ]);
  });
});
