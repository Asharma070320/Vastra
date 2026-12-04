import type { ReportKind } from '../reports/types';
import type { LedgerParty } from '../screens/accounts/partyCopy';
import type { InvoiceGroup } from '../invoices/invoices';
import type { DispatchGroup } from '../packing/dispatch';
import type { PackageGroup } from '../packing/packing';
import type { MaterialKind } from '../production/materials';
import type { ReturnKind } from '../returns/types';
import type { OrderLine } from '../orders/types';

export type CatalogStackParamList = {
  CatalogList: undefined;
  AddDesign:
    | {
        // Values handed back from the sub-pages (merged into the form).
        categoryIds?: string[];
        recipe?: string;
        note?: string;
      }
    | undefined;
  DesignDetail: { designId: string };
  EditDesign: { designId: string };
  Categories: { selectedIds: string[] };
  TextPage: { kind: 'recipe' | 'note'; value: string };
};

export type MoreStackParamList = {
  MoreMenu: undefined;
  Search: undefined;
  Module: { title: string };
  Customers: undefined;
  CustomerDetail: { customerId: string };
  AddCustomer: { customerId?: string } | undefined;
  Suppliers: undefined;
  SupplierDetail: { supplierId: string };
  AddSupplier: { supplierId?: string } | undefined;
  Settings: undefined;
  Subscription: undefined;
  Support: undefined;
  Notifications: undefined;
  NotificationPrefs: undefined;
  Tickets: undefined;
  NewTicket: undefined;
  TicketDetail: { ticketId: string };
  BusinessDefaults: undefined;
  ChangeMpin: undefined;
  SyncStatus: undefined;
  Employees: undefined;
  EmployeeDetail: { employeeId: string };
  AddEmployee: { employeeId?: string } | undefined;
  Attendance: undefined;
  Purchases: undefined;
  PurchaseDetail: { purchaseId: string };
  NewPurchase: { supplierId?: string } | undefined;
  PickPurchaseSupplier: undefined;
  ReceiveGoods: { purchaseId: string };
  JobSlips: undefined;
  JobDetail: { jobId: string };
  NewJob:
    | {
        // Values handed back from the picker pages (merged into the form).
        designId?: string;
        karigarId?: string;
      }
    | undefined;
  PickJobDesign: undefined;
  PickKarigar: undefined;
  AddProgress: { jobId: string };
  NewMaterial: { jobId: string; kind: MaterialKind };
  Karigars: undefined;
  KarigarDetail: { karigarId: string };
  AddKarigar: undefined;
  Packages: { group?: PackageGroup } | undefined;
  Dispatch: { group?: DispatchGroup } | undefined;
  OrderDispatch: { orderId: string };
  PackageDetail: { packageId: string };
  NewPackage:
    | {
        // Value handed back from the order picker (merged into the form).
        orderId?: string;
      }
    | undefined;
  PickPackOrder: undefined;
  DispatchPackage: { packageId: string };
  ConfirmDelivery: { packageId: string };
  Invoices: { group?: InvoiceGroup } | undefined;
  InvoiceDetail: { invoiceId: string };
  NewInvoice:
    | {
        // Value handed back from the order picker (merged into the form).
        orderId?: string;
      }
    | undefined;
  PickInvoiceOrder: undefined;
  RecordPayment: { invoiceId: string };
  Accounts: undefined;
  Reports: undefined;
  Report: { kind: ReportKind };
  CashBook: undefined;
  Expenses: undefined;
  AddExpense: undefined;
  MoveMoney: undefined;
  Ledgers: { party: LedgerParty };
  LedgerDetail: { party: LedgerParty; partyId: string };
  Returns: undefined;
  ReturnDetail: { returnId: string };
  NewReturn: { kind: ReturnKind; sourceId?: string };
  PickReturnSource: { kind: ReturnKind };
  PayKarigar: { karigarId: string };
  PaySupplier: { supplierId: string };
};

export type OrdersStackParamList = {
  OrdersList: undefined;
  OrderDetail: { orderId: string };
  NewOrder:
    | {
        // Values handed back from the picker pages (merged into the form).
        customerId?: string;
        lines?: OrderLine[];
      }
    | undefined;
  Quotations: undefined;
  QuotationDetail: { quotationId: string };
  NewQuotation:
    | {
        customerId?: string;
        lines?: OrderLine[];
        quotationId?: string;
      }
    | undefined;
  PickCustomer: { for?: 'quotation' } | undefined;
  PickDesigns: { lines: OrderLine[]; for?: 'quotation' };
  AddCustomer: { customerId?: string } | undefined;
};

export type InventoryStackParamList = {
  StockList: undefined;
  StockDetail: { designId: string };
  Movement: { designId: string };
  FindByCode: undefined;
  Counts: undefined;
  NewCount: undefined;
};
