export type NotificationCategory =
  | 'approvals'
  | 'stock'
  | 'payments'
  | 'production'
  | 'dispatch'
  | 'subscription';

export type Priority = 'high' | 'medium' | 'low';

/** Where tapping a notification goes. */
export type NotificationTarget =
  | { kind: 'order'; orderId: string }
  | { kind: 'purchase'; purchaseId: string }
  | { kind: 'counts' }
  | { kind: 'stock'; designId: string }
  | { kind: 'invoice'; invoiceId: string }
  | { kind: 'job'; jobId: string }
  | { kind: 'dispatch'; orderId: string }
  | { kind: 'subscription' };

export type AppNotification = {
  /** Stable for the same situation, so "read" survives a restart. */
  id: string;
  category: NotificationCategory;
  priority: Priority;
  title: string;
  body: string;
  /** When it became true (epoch ms); newest first. */
  at: number;
  target: NotificationTarget;
};

export type NotificationPrefs = Record<NotificationCategory, boolean>;
