import { ActivityIndicator, StatusBar, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { CatalogProvider } from './src/catalog/store';
import RootTabs from './src/navigation/RootTabs';
import OtpScreen from './src/screens/auth/OtpScreen';
import PhoneScreen from './src/screens/auth/PhoneScreen';
import SetMpinScreen from './src/screens/auth/SetMpinScreen';
import UnlockScreen from './src/screens/auth/UnlockScreen';
import { colors } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg },
};

function Gate() {
  const { stage } = useAuth();
  switch (stage) {
    case 'loading':
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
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
        <CatalogProvider>
          <NavigationContainer theme={navTheme}>
            <RootTabs />
          </NavigationContainer>
        </CatalogProvider>
      );
  }
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
