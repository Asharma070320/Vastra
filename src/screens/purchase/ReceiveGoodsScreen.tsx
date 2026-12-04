import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card, Field } from '../../components/FormBits';
import { useDiscardGuard } from '../../hooks/useDiscardGuard';
import { useSaveAndLeave } from '../../hooks/useSaveAndLeave';
import type { MoreStackParamList } from '../../navigation/types';
import { remaining, validateReceipt } from '../../purchase/purchase';
import { usePurchases } from '../../purchase/store';
import { colors } from '../../theme';
import { decimalOnly } from '../../utils/input';

type Props = NativeStackScreenProps<MoreStackParamList, 'ReceiveGoods'>;

export default function ReceiveGoodsScreen({ navigation, route }: Props) {
  const { purchases, receiveGoods } = usePurchases();
  const order = purchases.find(o => o.id === route.params.purchaseId);
  // Starts at what is still due, the usual case of one full delivery.
  const [texts, setTexts] = useState<string[]>(() =>
    (order?.lines ?? []).map(line => String(remaining(line))),
  );
  const [error, setError] = useState<string | null>(null);

  const dirty = texts.some(
    (text, i) => !order || text !== String(remaining(order.lines[i])),
  );
  const allowLeaving = useDiscardGuard(dirty, 'Discard receipt?');
  const { saving, save: saveAndLeave } = useSaveAndLeave(allowLeaving);

  if (!order) {
    return (
      <View style={styles.screen}>
        <AppBar title="Receive goods" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const save = () => {
    const quantities = texts.map(text => Number(text) || 0);
    const problem = validateReceipt(order, quantities);
    if (problem) {
      setError(problem);
      return;
    }
    saveAndLeave(() => receiveGoods(order.id, quantities));
  };

  return (
    <View style={styles.screen}>
      <AppBar
        title={`Receive · ${order.number}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Card style={styles.card}>
          {order.lines.map((line, i) => (
            <View key={`${line.name}-${i}`} style={styles.line}>
              <Text style={styles.name}>{line.name}</Text>
              <Text style={styles.meta}>
                Ordered {line.qty} · received {line.received} · due{' '}
                {remaining(line)}
              </Text>
              <Field
                label="Received now"
                value={texts[i]}
                onChangeText={text => {
                  setTexts(current =>
                    current.map((t, j) => (j === i ? decimalOnly(text) : t)),
                  );
                  setError(null);
                }}
                keyboardType="decimal-pad"
              />
            </View>
          ))}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </Card>
      </ScrollView>
      <BottomButton
        label={saving ? 'SAVING...' : 'CONFIRM RECEIPT'}
        onPress={save}
        disabled={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, paddingBottom: 24 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  line: { marginBottom: 8 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 2, fontSize: 13, color: colors.muted },
  error: { color: colors.error, fontSize: 12, marginTop: 6 },
});
