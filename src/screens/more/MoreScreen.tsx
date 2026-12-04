import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLanguage } from '../../i18n/store';
import { useAuth } from '../../auth/AuthContext';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import TopBar from '../../components/TopBar';
import { visibleModules } from '../../config/modules';
import type { ModuleItem } from '../../config/modules';
import type { RootTabParamList } from '../../navigation/RootTabs';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'MoreMenu'>;

const modules = visibleModules();

export default function MoreScreen({ navigation }: Props) {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const tabs = useNavigation<NavigationProp<RootTabParamList>>();

  /** Modules with a real screen open it; the rest open "coming soon". */
  const openModule = (item: ModuleItem) => {
    switch (item.key) {
      case 'customers':
        return navigation.navigate('Customers');
      case 'quotations':
        return tabs.navigate('Orders', {
          screen: 'Quotations',
          initial: false,
        });
      case 'purchase':
        return navigation.navigate('Purchases');
      case 'suppliers':
        return navigation.navigate('Suppliers');
      case 'production':
        return navigation.navigate('JobSlips');
      case 'karigars':
        return navigation.navigate('Karigars');
      case 'packing':
        return navigation.navigate('Packages');
      case 'dispatch':
        return navigation.navigate('Dispatch');
      case 'invoices':
        return navigation.navigate('Invoices');
      case 'returns':
        return navigation.navigate('Returns');
      case 'accounts':
        return navigation.navigate('Accounts');
      case 'settings':
        return navigation.navigate('Settings');
      case 'subscription':
        return navigation.navigate('Subscription');
      case 'support':
        return navigation.navigate('Support');
      case 'employees':
        return navigation.navigate('Employees');
      case 'reports':
        return navigation.navigate('Reports');
      default:
        return navigation.navigate('Module', { title: item.label });
    }
  };
  return (
    <ScreenSheet header={<TopBar />}>
      <FlatList
        data={modules}
        keyExtractor={m => m.key}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => openModule(item)}>
            <Text style={styles.label}>{t(item.label)}</Text>
            <Icon name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        )}
        ListFooterComponent={
          <Pressable style={styles.logout} onPress={logout}>
            <Text style={styles.logoutText}>{t('Log out')}</Text>
          </Pressable>
        }
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    height: 54,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { flex: 1, fontSize: 16, color: colors.text },
  logout: {
    margin: 24,
    height: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: colors.primary, fontWeight: '800' },
});
