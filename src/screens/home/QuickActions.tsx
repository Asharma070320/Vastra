import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useWorkspace } from '../../hooks/useWorkspace';
import { quickActionsFor } from '../../home/quickActions';
import type { QuickAction } from '../../home/quickActions';
import type { RootTabParamList } from '../../navigation/RootTabs';
import { colors } from '../../theme';

type Props = { navigation: BottomTabNavigationProp<RootTabParamList> };

function start(navigation: Props['navigation'], key: QuickAction['key']): void {
  switch (key) {
    case 'order':
      return navigation.navigate('Orders', {
        screen: 'NewOrder',
        initial: false,
      });
    case 'quotation':
      return navigation.navigate('Orders', {
        screen: 'NewQuotation',
        initial: false,
      });
    case 'invoice':
      return navigation.navigate('More', {
        screen: 'NewInvoice',
        initial: false,
      });
    case 'purchase':
      return navigation.navigate('More', {
        screen: 'NewPurchase',
        initial: false,
      });
    case 'expense':
      return navigation.navigate('More', {
        screen: 'AddExpense',
        initial: false,
      });
  }
}

/** A row of one-tap starts, limited to what the signed-in role may do. */
export default function QuickActions({ navigation }: Props) {
  const { can } = useWorkspace();
  const actions = quickActionsFor(can);
  if (actions.length === 0) {
    return null;
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {actions.map(action => (
        <Pressable
          key={action.key}
          style={styles.chip}
          onPress={() => start(navigation, action.key)}
          accessibilityRole="button"
        >
          <Text style={styles.text}>+ {action.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.onPrimary, fontWeight: '800', fontSize: 13 },
});
