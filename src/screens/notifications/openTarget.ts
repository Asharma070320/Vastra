import type { NavigationProp } from '@react-navigation/native';
import type { RootTabParamList } from '../../navigation/RootTabs';
import type { NotificationTarget } from '../../notifications/types';

/** Opens the record a notification is about, in whichever tab it lives. */
export function openTarget(
  navigation: NavigationProp<RootTabParamList>,
  target: NotificationTarget,
): void {
  switch (target.kind) {
    case 'order':
      return navigation.navigate('Orders', {
        screen: 'OrderDetail',
        initial: false,
        params: { orderId: target.orderId },
      });
    case 'counts':
      return navigation.navigate('Inventory', {
        screen: 'Counts',
        initial: false,
      });
    case 'stock':
      return navigation.navigate('Inventory', {
        screen: 'StockDetail',
        initial: false,
        params: { designId: target.designId },
      });
    case 'purchase':
      return navigation.navigate('More', {
        screen: 'PurchaseDetail',
        initial: false,
        params: { purchaseId: target.purchaseId },
      });
    case 'invoice':
      return navigation.navigate('More', {
        screen: 'InvoiceDetail',
        initial: false,
        params: { invoiceId: target.invoiceId },
      });
    case 'job':
      return navigation.navigate('More', {
        screen: 'JobDetail',
        initial: false,
        params: { jobId: target.jobId },
      });
    case 'dispatch':
      return navigation.navigate('More', {
        screen: 'OrderDispatch',
        initial: false,
        params: { orderId: target.orderId },
      });
    case 'subscription':
      return navigation.navigate('More', {
        screen: 'Subscription',
        initial: false,
      });
  }
}
