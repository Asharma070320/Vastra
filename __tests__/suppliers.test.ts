import { validateSupplier } from '../src/suppliers/supplierForm';

describe('validateSupplier', () => {
  const base = {
    name: 'Shree Fabrics',
    phone: '',
    city: '',
    gstin: '',
    address: '',
  };

  it('accepts a name alone', () => {
    expect(validateSupplier(base)).toEqual({});
  });

  it('words the name error for suppliers', () => {
    expect(validateSupplier({ ...base, name: ' ' }).name).toBe(
      'Supplier name is required',
    );
  });

  it('checks mobile and GSTIN when given', () => {
    const errors = validateSupplier({ ...base, phone: '123', gstin: 'bad' });
    expect(errors.phone).toBeDefined();
    expect(errors.gstin).toBeDefined();
    expect(
      validateSupplier({
        ...base,
        phone: '9876543210',
        gstin: '24AAAAA0000A1Z5',
      }),
    ).toEqual({});
  });
});
