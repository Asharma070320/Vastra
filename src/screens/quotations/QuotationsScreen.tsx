import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import StatusBadge from '../../components/StatusBadge';
import { useSearch } from '../../hooks/useSearch';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { OrdersStackParamList } from '../../navigation/types';
import { formatDisplayDate, toIsoDate } from '../../orders/dates';
import {
  isExpired,
  quotationTotal,
  STATUS_LABEL,
} from '../../quotations/quotations';
import { useQuotations } from '../../quotations/store';
import type { Quotation } from '../../quotations/types';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';
import { quotationTone } from './tone';

type Props = NativeStackScreenProps<OrdersStackParamList, 'Quotations'>;

const searchText = (q: Quotation) => [q.number, q.customerName];

export default function QuotationsScreen({ navigation }: Props) {
  const { quotations } = useQuotations();
  const { can } = useWorkspace();
  const { query, setQuery, results } = useSearch(quotations, searchText);
  const today = toIsoDate(new Date());

  return (
    <ScreenSheet
      header={
        <AppBar title="Quotations" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by number or customer"
          />
        </AppBar>
      }
    >
      <FlatList
        data={results}
        keyExtractor={q => q.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No quotations yet</Text>}
        renderItem={({ item }) => {
          const expired = isExpired(item, today);
          return (
            <Pressable
              style={styles.row}
              onPress={() =>
                navigation.navigate('QuotationDetail', { quotationId: item.id })
              }
            >
              <View style={styles.text}>
                <Text style={styles.name}>{item.number}</Text>
                <Text style={styles.meta}>{item.customerName}</Text>
                <Text style={styles.meta}>
                  Valid until {formatDisplayDate(item.validUntil)}
                </Text>
              </View>
              <View style={styles.right}>
                <Text style={styles.name}>
                  {formatMoney(quotationTotal(item))}
                </Text>
                <StatusBadge
                  label={expired ? 'Expired' : STATUS_LABEL[item.status]}
                  tone={expired ? 'danger' : quotationTone(item.status)}
                />
              </View>
            </Pressable>
          );
        }}
      />
      {can('quotations.create') ? (
        <Fab
          label="Quotation"
          onPress={() => navigation.navigate('NewQuotation')}
        />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 96 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  text: { flex: 1 },
  right: { alignItems: 'flex-end', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
});
