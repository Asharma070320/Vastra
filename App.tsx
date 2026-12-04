import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SystemInsetsFrame from './src/components/SystemInsetsFrame';
import { LanguageProvider } from './src/i18n/store';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { AccountsProvider } from './src/accounts/store';
import { CatalogProvider } from './src/catalog/store';
import { AttendanceProvider } from './src/employees/attendanceStore';
import { EmployeesProvider } from './src/employees/store';
import { InventoryProvider } from './src/inventory/store';
import { InvoicesProvider } from './src/invoices/store';
import { PackingProvider } from './src/packing/store';
import { QuotationsProvider } from './src/quotations/store';
import { ReturnsProvider } from './src/returns/store';
import { PurchaseProvider } from './src/purchase/store';
import { SettingsProvider } from './src/settings/store';
import { SupportProvider } from './src/support/store';
import { SuppliersProvider } from './src/suppliers/store';
import { MaterialsProvider } from './src/production/materialsStore';
import { ProductionProvider } from './src/production/store';
import RootTabs from './src/navigation/RootTabs';
import { NotificationsProvider } from './src/notifications/store';
import PlanGate from './src/subscription/PlanGate';
import { OrdersProvider } from './src/orders/store';
import OtpScreen from './src/screens/auth/OtpScreen';
import PhoneScreen from './src/screens/auth/PhoneScreen';
import SetMpinScreen from './src/screens/auth/SetMpinScreen';
import UnlockScreen from './src/screens/auth/UnlockScreen';
import { colors } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg },
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

function Gate() {
  const { stage } = useAuth();
  // The signed-in screens have a navy header; the auth screens are white.
  const signedIn = stage === 'in';
  return (
    <>
      <StatusBar barStyle={signedIn ? 'light-content' : 'dark-content'} />
      <Screens stage={stage} />
    </>
  );
}

function Screens({ stage }: { stage: ReturnType<typeof useAuth>['stage'] }) {
  switch (stage) {
    case 'loading':
      return (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      );
    case 'phone':
      return <PhoneScreen />;
    case 'otp':
      return <OtpScreen />;
    case 'setMpin':
      return <SetMpinScreen />;
    case 'locked':
      return <UnlockScreen />;
    default:
      return (
        <SettingsProvider>
          <CatalogProvider>
            <OrdersProvider>
              <InventoryProvider>
                <QuotationsProvider>
                  <ProductionProvider>
                    <MaterialsProvider>
                      <PackingProvider>
                        <InvoicesProvider>
                          <AccountsProvider>
                            <SuppliersProvider>
                              <PurchaseProvider>
                                <ReturnsProvider>
                                  <EmployeesProvider>
                                    <AttendanceProvider>
                                      <SupportProvider>
                                        <NotificationsProvider>
                                          <PlanGate>
                                            <NavigationContainer
                                              theme={navTheme}
                                            >
                                              <RootTabs />
                                            </NavigationContainer>
                                          </PlanGate>
                                        </NotificationsProvider>
                                      </SupportProvider>
                                    </AttendanceProvider>
                                  </EmployeesProvider>
                                </ReturnsProvider>
                              </PurchaseProvider>
                            </SuppliersProvider>
                          </AccountsProvider>
                        </InvoicesProvider>
                      </PackingProvider>
                    </MaterialsProvider>
                  </ProductionProvider>
                </QuotationsProvider>
              </InventoryProvider>
            </OrdersProvider>
          </CatalogProvider>
        </SettingsProvider>
      );
  }
}

function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <SystemInsetsFrame>
            <Gate />
          </SystemInsetsFrame>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

export default App;
