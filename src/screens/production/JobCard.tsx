import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../../components/StatusBadge';
import { formatDisplayDate } from '../../orders/dates';
import { jobTotals, STATUS_LABEL } from '../../production/jobs';
import type { JobSlip } from '../../production/types';
import { colors } from '../../theme';
import { JOB_TONE } from './jobTone';

type Props = { job: JobSlip; overdue: boolean; onPress: () => void };

export default function JobCard({ job, overdue, onPress }: Props) {
  const { done, pending } = jobTotals(job);
  const due = formatDisplayDate(job.dueDate);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Text style={styles.number}>{job.number}</Text>
        <Text style={styles.qty}>
          {done}/{job.qty}
        </Text>
      </View>
      <Text style={styles.sub} numberOfLines={1}>
        {job.designName} · {job.jobType} · {job.karigarName}
      </Text>
      <View style={styles.bottom}>
        <View style={styles.badges}>
          <StatusBadge
            label={STATUS_LABEL[job.status]}
            tone={JOB_TONE[job.status]}
          />
          {overdue ? <StatusBadge label="Overdue" tone="danger" /> : null}
        </View>
        <Text style={styles.meta}>
          {pending} pending{due ? ` · Due ${due}` : ''}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { fontSize: 16, fontWeight: '800', color: colors.text },
  qty: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { marginTop: 4, fontSize: 14, color: colors.muted },
  bottom: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badges: { flexDirection: 'row', gap: 6 },
  meta: { fontSize: 12, color: colors.muted },
});
