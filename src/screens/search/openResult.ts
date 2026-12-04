import type { NavigationProp } from '@react-navigation/native';
import type { RootTabParamList } from '../../navigation/RootTabs';
import type { SearchTarget } from '../../search/search';

/** Opens the record a search result points at, in whichever tab it lives. */
export function openResult(
  navigation: NavigationProp<RootTabParamList>,
  target: SearchTarget,
): void {
  switch (target.kind) {
    case 'design':
      return navigation.navigate('Catalog', {
        screen: 'DesignDetail',
        initial: false,
        params: { designId: target.designId },
      });
    case 'order':
      return navigation.navigate('Orders', {
        screen: 'OrderDetail',
        initial: false,
        params: { orderId: target.orderId },
      });
    case 'customer':
      return navigation.navigate('More', {
        screen: 'CustomerDetail',
        initial: false,
        params: { customerId: target.customerId },
      });
    case 'supplier':
      return navigation.navigate('More', {
        screen: 'SupplierDetail',
        initial: false,
        params: { supplierId: target.supplierId },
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
    case 'karigar':
      return navigation.navigate('More', {
        screen: 'KarigarDetail',
        initial: false,
        params: { karigarId: target.karigarId },
      });
  }
}
