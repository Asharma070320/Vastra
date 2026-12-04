import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { KIND_COPY, returnTotal } from '../../returns/returns';
import { useReturns } from '../../returns/store';
import type { ReturnKind, ReturnNote } from '../../returns/types';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'Returns'>;

const searchText = (n: ReturnNote) => [n.number, n.partyName, n.sourceNumber];

export default function ReturnsScreen({ navigation }: Props) {
  const { returns } = useReturns();
  const { can } = useWorkspace();
  const [kind, setKind] = useState<ReturnKind>('sales');
  const ofKind = useMemo(
    () => returns.filter(n => n.kind === kind),
    [returns, kind],
  );
  const { query, setQuery, results } = useSearch(ofKind, searchText);

  return (
    <ScreenSheet
      header={
        <AppBar title="Returns" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search returns"
          />
        </AppBar>
      }
    >
      <View style={styles.chips}>
        {(['sales', 'purchase'] as const).map(k => (
          <Chip
            key={k}
            label={KIND_COPY[k].tab}
            on={k === kind}
            onPress={() => setKind(k)}
          />
        ))}
      </View>
      <FlatList
        data={results}
        keyExtractor={n => n.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>{KIND_COPY[kind].empty}</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('ReturnDetail', { returnId: item.id })
            }
          >
            <View style={styles.text}>
              <Text style={styles.name}>{item.number}</Text>
              <Text style={styles.meta}>
                {item.partyName} · {item.sourceNumber}
              </Text>
              <Text style={styles.meta}>
                {item.reason} · {formatDateTime(item.createdAt)}
              </Text>
            </View>
            <Text style={styles.name}>{formatMoney(returnTotal(item))}</Text>
          </Pressable>
        )}
      />
      {can('returns.create') ? (
        <Fab
          label={kind === 'sales' ? 'Sales return' : 'Purchase return'}
          onPress={() => navigation.navigate('NewReturn', { kind })}
        />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 0 },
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
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 12, color: colors.muted },
});
