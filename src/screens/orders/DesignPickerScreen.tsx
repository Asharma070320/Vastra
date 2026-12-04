import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import type { Design } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import type { OrdersStackParamList } from '../../navigation/types';
import { buildLines, quantitiesOf } from '../../orders/lines';
import { colors } from '../../theme';
import { formatRupees } from '../../utils/format';

type Props = NativeStackScreenProps<OrdersStackParamList, 'PickDesigns'>;

const designSearchText = (d: Design) => [d.name, ...d.tags];

function Stepper({
  qty,
  onChange,
}: {
  qty: number;
  onChange: (qty: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        style={styles.step}
        disabled={qty === 0}
        onPress={() => onChange(qty - 1)}
        accessibilityLabel="Decrease quantity"
      >
        <Text style={[styles.stepText, qty === 0 && styles.stepOff]}>−</Text>
      </Pressable>
      <Text style={styles.qty}>{qty}</Text>
      <Pressable
        style={styles.step}
        onPress={() => onChange(qty + 1)}
        accessibilityLabel="Increase quantity"
      >
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

/** Choose designs and quantities for an order from the catalogue. */
export default function DesignPickerScreen({ navigation, route }: Props) {
  const { designs } = useCatalog();
  const { lines } = route.params;
  const target = route.params.for === 'quotation' ? 'NewQuotation' : 'NewOrder';
  const [quantities, setQuantities] = useState(() => quantitiesOf(lines));
  const { query, setQuery, results } = useSearch(designs, designSearchText);

  const chosen = Object.values(quantities).filter(q => q > 0).length;
  const setQty = (id: string, qty: number) =>
    setQuantities(current => ({ ...current, [id]: Math.max(0, qty) }));

  return (
    <View style={styles.screen}>
      <ScreenSheet
        header={
          <AppBar title="Select designs" onBack={() => navigation.goBack()}>
            <SearchPill
              value={query}
              onChangeText={setQuery}
              placeholder="Search by name or tag"
            />
          </AppBar>
        }
      >
        <FlatList
          data={results}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {designs.length === 0
                ? 'Add designs in the Catalogue first'
                : 'No matching design'}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.text}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.rate}>
                  {item.salesPrice
                    ? formatRupees(item.salesPrice)
                    : 'No price set'}
                </Text>
              </View>
              <Stepper
                qty={quantities[item.id] ?? 0}
                onChange={qty => setQty(item.id, qty)}
              />
            </View>
          )}
        />
      </ScreenSheet>
      <BottomButton
        label={chosen > 0 ? `DONE (${chosen})` : 'DONE'}
        onPress={() =>
          navigation.popTo(target, {
            lines: buildLines(designs, quantities, lines),
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.header },
  list: { padding: 16, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  text: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  rate: { marginTop: 2, fontSize: 13, color: colors.muted },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 20, fontWeight: '800', color: colors.primary },
  stepOff: { color: colors.primaryDisabled },
  qty: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
});
