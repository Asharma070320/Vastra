export type Supplier = {
  id: string;
  name: string;
  phone: string;
  city: string;
  gstin: string;
  address: string;
  createdAt: number;
};

export type NewSupplier = Omit<Supplier, 'id' | 'createdAt'>;
