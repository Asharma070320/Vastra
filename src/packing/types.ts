export type PackageStatus = 'packed' | 'dispatched' | 'delivered';

export type PackageItem = { designId: string; name: string; qty: number };

export type DispatchInfo = {
  transporter: string;
  vehicle: string;
  tracking: string;
  at: number;
};

/** Proof of delivery. */
export type DeliveryInfo = { receiver: string; note: string; at: number };

export type Package = {
  id: string;
  /** Shown to people and used as the label code, e.g. "PK-1001". */
  number: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  items: PackageItem[];
  weightKg: number;
  /** Length, width and height in cm; zero when not measured. */
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  status: PackageStatus;
  dispatch?: DispatchInfo;
  delivery?: DeliveryInfo;
  createdAt: number;
};

export type NewPackage = Pick<
  Package,
  | 'orderId'
  | 'orderNumber'
  | 'customerName'
  | 'items'
  | 'weightKg'
  | 'lengthCm'
  | 'widthCm'
  | 'heightCm'
>;

export type NewDispatch = Omit<DispatchInfo, 'at'>;
export type NewDelivery = Omit<DeliveryInfo, 'at'>;
