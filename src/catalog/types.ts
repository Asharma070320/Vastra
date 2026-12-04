/** How a customer category changes the design's MRP. */
export type PriceMode = 'percent' | 'rupees';
export type PriceDirection = 'less' | 'add';

/** A price rule for a type of customer, e.g. "Wholesale" = 20% less in MRP. */
export type CustomerCategory = {
  id: string;
  name: string;
  mode: PriceMode;
  direction: PriceDirection;
  value: number;
};

/** The price a design has for one customer category. */
export type CategoryPrice = {
  categoryId: string;
  name: string;
  price: string;
};

export type Design = {
  id: string;
  name: string;
  salesPrice: string;
  description: string;
  categoryPrices: CategoryPrice[];
  tags: string[];
  imageUri?: string;
  pdfName?: string;
  pdfUri?: string;
  videoUri?: string;
  hsn: string;
  gst: string;
  minStock: string;
  minOrder: string;
  setWise: boolean;
  outOfStock: boolean;
  samplePrice: string;
  sampleSource: string;
  recipe: string;
  note: string;
  createdAt: number;
};

/** What the form supplies; the store adds `id` and `createdAt`. */
export type NewDesign = Omit<Design, 'id' | 'createdAt'>;
export type NewCustomerCategory = Omit<CustomerCategory, 'id'>;

/** The "Additional Detail" fields of the design form. */
export type DesignDetails = Pick<
  Design,
  | 'hsn'
  | 'gst'
  | 'minStock'
  | 'minOrder'
  | 'setWise'
  | 'outOfStock'
  | 'samplePrice'
  | 'sampleSource'
>;
