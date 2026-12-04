import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/FormBits';
import { balancesFor } from '../../production/materials';
import type { MaterialKind } from '../../production/materials';
import { useMaterials } from '../../production/materialsStore';
import { colors } from '../../theme';

type Props = {
  jobId: string;
  canEdit: boolean;
  onOpen: (kind: MaterialKind) => void;
};

/** What material went to the karigar for this job, and what has come back. */
export default function MaterialsCard({ jobId, canEdit, onOpen }: Props) {
  const { moves } = useMaterials();
  const rows = balancesFor(moves, jobId);
  if (rows.length === 0 && !canEdit) {
    return null;
  }
  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Material ledger</Text>
      {rows.length === 0 ? (
        <Text style={styles.meta}>No material issued yet</Text>
      ) : (
        rows.map(row => (
          <View key={row.name} style={styles.row}>
            <View style={styles.text}>
              <Text style={styles.name}>{row.name}</Text>
              <Text style={styles.meta}>
                Issued {row.issued} · Returned {row.returned}
              </Text>
            </View>
            <Text style={styles.name}>{row.held} held</Text>
          </View>
        ))
      )}
      {canEdit ? (
        <View style={styles.actions}>
          <Pressable style={styles.button} onPress={() => onOpen('issue')}>
            <Text style={styles.buttonText}>ISSUE</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={() => onOpen('return')}>
            <Text style={styles.buttonText}>RETURN</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 16 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  text: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { marginTop: 3, fontSize: 12, color: colors.muted },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  button: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
});
