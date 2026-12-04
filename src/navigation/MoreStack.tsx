import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddCustomerScreen from '../screens/customers/AddCustomerScreen';
import CustomerDetailScreen from '../screens/customers/CustomerDetailScreen';
import CustomersScreen from '../screens/customers/CustomersScreen';
import AttendanceScreen from '../screens/employees/AttendanceScreen';
import AddEmployeeScreen from '../screens/employees/AddEmployeeScreen';
import EmployeeDetailScreen from '../screens/employees/EmployeeDetailScreen';
import EmployeesScreen from '../screens/employees/EmployeesScreen';
import BusinessDefaultsScreen from '../screens/settings/BusinessDefaultsScreen';
import ChangeMpinScreen from '../screens/settings/ChangeMpinScreen';
import SyncStatusScreen from '../screens/settings/SyncStatusScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import NotificationPrefsScreen from '../screens/notifications/NotificationPrefsScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import NewTicketScreen from '../screens/support/NewTicketScreen';
import SupportScreen from '../screens/support/SupportScreen';
import TicketDetailScreen from '../screens/support/TicketDetailScreen';
import TicketsScreen from '../screens/support/TicketsScreen';
import SubscriptionScreen from '../screens/subscription/SubscriptionScreen';
import NewPurchaseScreen from '../screens/purchase/NewPurchaseScreen';
import PickPurchaseSupplierScreen from '../screens/purchase/PickPurchaseSupplierScreen';
import PurchaseDetailScreen from '../screens/purchase/PurchaseDetailScreen';
import PurchasesScreen from '../screens/purchase/PurchasesScreen';
import ReceiveGoodsScreen from '../screens/purchase/ReceiveGoodsScreen';
import AddSupplierScreen from '../screens/suppliers/AddSupplierScreen';
import NewReturnScreen from '../screens/returns/NewReturnScreen';
import PickReturnSourceScreen from '../screens/returns/PickReturnSourceScreen';
import ReturnDetailScreen from '../screens/returns/ReturnDetailScreen';
import ReturnsScreen from '../screens/returns/ReturnsScreen';
import SearchScreen from '../screens/search/SearchScreen';
import SupplierDetailScreen from '../screens/suppliers/SupplierDetailScreen';
import SuppliersScreen from '../screens/suppliers/SuppliersScreen';
import ModuleScreen from '../screens/more/ModuleScreen';
import MoreScreen from '../screens/more/MoreScreen';
import ConfirmDeliveryScreen from '../screens/packing/ConfirmDeliveryScreen';
import DispatchPackageScreen from '../screens/packing/DispatchPackageScreen';
import NewPackageScreen from '../screens/packing/NewPackageScreen';
import ReportScreen from '../screens/reports/ReportScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import AccountsScreen from '../screens/accounts/AccountsScreen';
import AddExpenseScreen from '../screens/accounts/AddExpenseScreen';
import CashBookScreen from '../screens/accounts/CashBookScreen';
import ExpensesScreen from '../screens/accounts/ExpensesScreen';
import LedgerDetailScreen from '../screens/accounts/LedgerDetailScreen';
import LedgersScreen from '../screens/accounts/LedgersScreen';
import PayKarigarScreen from '../screens/accounts/PayKarigarScreen';
import MoveMoneyScreen from '../screens/accounts/MoveMoneyScreen';
import PaySupplierScreen from '../screens/accounts/PaySupplierScreen';
import InvoiceDetailScreen from '../screens/invoices/InvoiceDetailScreen';
import InvoicesScreen from '../screens/invoices/InvoicesScreen';
import NewInvoiceScreen from '../screens/invoices/NewInvoiceScreen';
import PickInvoiceOrderScreen from '../screens/invoices/PickInvoiceOrderScreen';
import RecordPaymentScreen from '../screens/invoices/RecordPaymentScreen';
import DispatchScreen from '../screens/packing/DispatchScreen';
import OrderDispatchScreen from '../screens/packing/OrderDispatchScreen';
import PackageDetailScreen from '../screens/packing/PackageDetailScreen';
import PackagesScreen from '../screens/packing/PackagesScreen';
import PickPackOrderScreen from '../screens/packing/PickPackOrderScreen';
import AddKarigarScreen from '../screens/production/AddKarigarScreen';
import AddProgressScreen from '../screens/production/AddProgressScreen';
import JobDetailScreen from '../screens/production/JobDetailScreen';
import JobSlipsScreen from '../screens/production/JobSlipsScreen';
import KarigarDetailScreen from '../screens/production/KarigarDetailScreen';
import KarigarsScreen from '../screens/production/KarigarsScreen';
import NewJobScreen from '../screens/production/NewJobScreen';
import NewMaterialScreen from '../screens/production/NewMaterialScreen';
import PickJobDesignScreen from '../screens/production/PickJobDesignScreen';
import PickKarigarScreen from '../screens/production/PickKarigarScreen';
import type { MoreStackParamList } from './types';

const Stack = createNativeStackNavigator<MoreStackParamList>();

export default function MoreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MoreMenu" component={MoreScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Module" component={ModuleScreen} />
      <Stack.Screen name="Customers" component={CustomersScreen} />
      <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
      <Stack.Screen name="AddCustomer" component={AddCustomerScreen} />
      <Stack.Screen name="Suppliers" component={SuppliersScreen} />
      <Stack.Screen name="SupplierDetail" component={SupplierDetailScreen} />
      <Stack.Screen name="AddSupplier" component={AddSupplierScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen
        name="BusinessDefaults"
        component={BusinessDefaultsScreen}
      />
      <Stack.Screen name="ChangeMpin" component={ChangeMpinScreen} />
      <Stack.Screen name="SyncStatus" component={SyncStatusScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen
        name="NotificationPrefs"
        component={NotificationPrefsScreen}
      />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="Tickets" component={TicketsScreen} />
      <Stack.Screen name="NewTicket" component={NewTicketScreen} />
      <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
      <Stack.Screen name="Employees" component={EmployeesScreen} />
      <Stack.Screen name="EmployeeDetail" component={EmployeeDetailScreen} />
      <Stack.Screen name="AddEmployee" component={AddEmployeeScreen} />
      <Stack.Screen name="Attendance" component={AttendanceScreen} />
      <Stack.Screen name="Purchases" component={PurchasesScreen} />
      <Stack.Screen name="PurchaseDetail" component={PurchaseDetailScreen} />
      <Stack.Screen name="NewPurchase" component={NewPurchaseScreen} />
      <Stack.Screen
        name="PickPurchaseSupplier"
        component={PickPurchaseSupplierScreen}
      />
      <Stack.Screen name="ReceiveGoods" component={ReceiveGoodsScreen} />
      <Stack.Screen name="JobSlips" component={JobSlipsScreen} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} />
      <Stack.Screen name="NewJob" component={NewJobScreen} />
      <Stack.Screen name="PickJobDesign" component={PickJobDesignScreen} />
      <Stack.Screen name="PickKarigar" component={PickKarigarScreen} />
      <Stack.Screen name="AddProgress" component={AddProgressScreen} />
      <Stack.Screen name="NewMaterial" component={NewMaterialScreen} />
      <Stack.Screen name="Karigars" component={KarigarsScreen} />
      <Stack.Screen name="KarigarDetail" component={KarigarDetailScreen} />
      <Stack.Screen name="AddKarigar" component={AddKarigarScreen} />
      <Stack.Screen name="Packages" component={PackagesScreen} />
      <Stack.Screen name="Dispatch" component={DispatchScreen} />
      <Stack.Screen name="Accounts" component={AccountsScreen} />
      <Stack.Screen name="Reports" component={ReportsScreen} />
      <Stack.Screen name="Report" component={ReportScreen} />
      <Stack.Screen name="CashBook" component={CashBookScreen} />
      <Stack.Screen name="Expenses" component={ExpensesScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="Ledgers" component={LedgersScreen} />
      <Stack.Screen name="LedgerDetail" component={LedgerDetailScreen} />
      <Stack.Screen name="Returns" component={ReturnsScreen} />
      <Stack.Screen name="ReturnDetail" component={ReturnDetailScreen} />
      <Stack.Screen name="NewReturn" component={NewReturnScreen} />
      <Stack.Screen
        name="PickReturnSource"
        component={PickReturnSourceScreen}
      />
      <Stack.Screen name="MoveMoney" component={MoveMoneyScreen} />
      <Stack.Screen name="PayKarigar" component={PayKarigarScreen} />
      <Stack.Screen name="PaySupplier" component={PaySupplierScreen} />
      <Stack.Screen name="Invoices" component={InvoicesScreen} />
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
      <Stack.Screen name="NewInvoice" component={NewInvoiceScreen} />
      <Stack.Screen
        name="PickInvoiceOrder"
        component={PickInvoiceOrderScreen}
      />
      <Stack.Screen name="RecordPayment" component={RecordPaymentScreen} />
      <Stack.Screen name="OrderDispatch" component={OrderDispatchScreen} />
      <Stack.Screen name="PackageDetail" component={PackageDetailScreen} />
      <Stack.Screen name="NewPackage" component={NewPackageScreen} />
      <Stack.Screen name="PickPackOrder" component={PickPackOrderScreen} />
      <Stack.Screen name="DispatchPackage" component={DispatchPackageScreen} />
      <Stack.Screen name="ConfirmDelivery" component={ConfirmDeliveryScreen} />
    </Stack.Navigator>
  );
}
