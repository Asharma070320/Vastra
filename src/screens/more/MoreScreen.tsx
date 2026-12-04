import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import Icon from '../../components/Icon';
import ScreenSheet from '../../components/ScreenSheet';
import TopBar from '../../components/TopBar';
import { visibleModules } from '../../config/modules';
import type { ModuleKey } from '../../config/modules';
import type { MoreStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'MoreMenu'>;

const modules = visibleModules();

/** Modules that have a real screen; the rest open the "coming soon" page. */
const MODULE_SCREENS: Partial<
  Record<ModuleKey, 'Customers' | 'JobSlips' | 'Karigars'>
> = {
  customers: 'Customers',
  production: 'JobSlips',
  karigars: 'Karigars',
};

export default function MoreScreen({ navigation }: Props) {
  const { logout } = useAuth();
  return (
    <ScreenSheet header={<TopBar />}>
      <FlatList
        data={modules}
        keyExtractor={m => m.key}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => {
              const screen = MODULE_SCREENS[item.key];
              if (screen) {
                navigation.navigate(screen);
              } else {
                navigation.navigate('Module', { title: item.label });
              }
            }}
          >
            <Text style={styles.label}>{item.label}</Text>
            <Icon name="chevron-right" size={20} color={colors.muted} />
          </Pressable>
        )}
        ListFooterComponent={
          <Pressable style={styles.logout} onPress={logout}>
            <Text style={styles.logoutText}>Log out</Text>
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
