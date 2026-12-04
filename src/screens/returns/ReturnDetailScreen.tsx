import React from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDateTime } from '../../orders/dates';
import { KIND_COPY, returnText, returnTotal } from '../../returns/returns';
import { useReturns } from '../../returns/store';
import { colors } from '../../theme';
import { formatCompactRupees, formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'ReturnDetail'>;

export default function ReturnDetailScreen({ navigation, route }: Props) {
  const { returns } = useReturns();
  const item = returns.find(n => n.id === route.params.returnId);
  if (!item) {
    return (
      <View style={styles.screen}>
        <AppBar title="Return" onBack={() => navigation.goBack()} />
      </View>
    );
  }
  const copy = KIND_COPY[item.kind];
  return (
    <View style={styles.screen}>
      <AppBar title={item.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.caption}>{copy.note}</Text>
          <Text style={styles.total}>{formatMoney(returnTotal(item))}</Text>
          <Text style={styles.meta}>
            {item.partyName} · against {item.sourceNumber}
          </Text>
          <Text style={styles.meta}>
            {item.reason} · {formatDateTime(item.createdAt)}
          </Text>
          {item.note ? <Text style={styles.meta}>{item.note}</Text> : null}
        </Card>
        <Card style={styles.card}>
          <Text style={styles.heading}>Items</Text>
          {item.lines.map(line => (
            <View key={line.key} style={styles.line}>
              <View style={styles.lineText}>
                <Text style={styles.name}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.qty} × {formatCompactRupees(line.rate)}
                </Text>
              </View>
              <Text style={styles.name}>
                {formatCompactRupees(line.qty * line.rate)}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
      <BottomButton
        label={`SHARE ${copy.note.toUpperCase()}`}
        onPress={() => Share.share({ message: returnText(item) })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  caption: { fontSize: 12, color: colors.muted },
  total: { marginTop: 4, fontSize: 26, fontWeight: '800', color: colors.text },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  lineText: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 3, fontSize: 12, color: colors.muted },
});
