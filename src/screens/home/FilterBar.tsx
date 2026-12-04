import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Chip from '../../components/Chip';
import type { DateRange } from '../../dashboard/types';
import { SAMPLE_BRANCHES } from '../../dashboard/sampleApi';

const RANGES: { id: DateRange; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
];

type Props = {
  range: DateRange;
  branchId: string;
  onRangeChange: (range: DateRange) => void;
  onBranchChange: (branchId: string) => void;
};

/** Date range and branch filters. */
export default function FilterBar({
  range,
  branchId,
  onRangeChange,
  onBranchChange,
}: Props) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {RANGES.map(r => (
          <Chip
            key={r.id}
            label={r.label}
            on={r.id === range}
            onPress={() => onRangeChange(r.id)}
          />
        ))}
      </ScrollView>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {SAMPLE_BRANCHES.map(b => (
          <Chip
            key={b.id}
            label={b.label}
            on={b.id === branchId}
            onPress={() => onBranchChange(b.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 12, gap: 8 },
  row: { paddingHorizontal: 16, gap: 8 },
});
