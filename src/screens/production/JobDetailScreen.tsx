import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import {
  formatDateTime,
  formatDisplayDate,
  toIsoDate,
} from '../../orders/dates';
import {
  ACTION_LABEL,
  availableActions,
  canRecordProgress,
  isOverdue,
  jobTotals,
  STATUS_LABEL,
} from '../../production/jobs';
import { useProduction } from '../../production/store';
import type { JobAction } from '../../production/types';
import { colors } from '../../theme';
import { formatCompactRupees, formatRupees } from '../../utils/format';
import { JOB_TONE } from './jobTone';
import MaterialsCard from './MaterialsCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'JobDetail'>;

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function JobDetailScreen({ navigation, route }: Props) {
  const { jobs, runAction } = useProduction();
  const { can } = useWorkspace();
  const job = jobs.find(j => j.id === route.params.jobId);

  if (!job) {
    return (
      <View style={styles.screen}>
        <AppBar title="Job slip" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  const totals = jobTotals(job);
  const actions = availableActions(job.status, can);
  const due = formatDisplayDate(job.dueDate);
  const overdue = isOverdue(job, toIsoDate(new Date()));

  const perform = (action: JobAction) => {
    const run = () =>
      runAction(job.id, action).catch(() =>
        Alert.alert(
          'Could not update',
          'Something went wrong. Please try again.',
        ),
      );
    if (action !== 'cancel') {
      run();
      return;
    }
    Alert.alert(
      'Cancel job?',
      `${job.number} will be cancelled. This cannot be undone.`,
      [
        { text: 'Keep job', style: 'cancel' },
        { text: ACTION_LABEL.cancel, style: 'destructive', onPress: run },
      ],
    );
  };

  const primary = actions.find(a => a !== 'cancel');
  const canCancel = actions.includes('cancel');

  return (
    <View style={styles.screen}>
      <AppBar title={job.number} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <View style={styles.badges}>
            <StatusBadge
              label={STATUS_LABEL[job.status]}
              tone={JOB_TONE[job.status]}
            />
            {overdue ? <StatusBadge label="Overdue" tone="danger" /> : null}
          </View>
          <Text style={styles.title}>{job.designName}</Text>
          <Text style={styles.meta}>
            {job.jobType} · {job.qty} pieces
            {job.rate ? ` · ${formatRupees(job.rate)} each` : ''}
          </Text>
          <Pressable
            onPress={() =>
              navigation.navigate('KarigarDetail', { karigarId: job.karigarId })
            }
          >
            <Text style={styles.link}>Karigar: {job.karigarName}</Text>
          </Pressable>
          {due ? <Text style={styles.meta}>Due {due}</Text> : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Progress</Text>
          <View style={styles.stats}>
            <Stat label="Done" value={totals.done} />
            <Stat label="Pending" value={totals.pending} />
            <Stat label="Rejected" value={totals.rejected} />
            <Stat label="Rework" value={totals.rework} />
          </View>
          {job.rate ? (
            <Text style={[styles.meta, styles.payable]}>
              Payable so far: {formatCompactRupees(totals.done * job.rate)}
            </Text>
          ) : null}
          {job.progress.map(entry => (
            <View key={entry.id} style={styles.entry}>
              <Text style={styles.entryMain}>
                {entry.done} done
                {entry.rejected ? ` · ${entry.rejected} rejected` : ''}
                {entry.rework ? ` · ${entry.rework} rework` : ''}
              </Text>
              <Text style={styles.meta}>
                {formatDateTime(entry.at)}
                {entry.remarks ? ` · ${entry.remarks}` : ''}
              </Text>
            </View>
          ))}
        </Card>

        {job.materials || job.instructions ? (
          <Card style={styles.card}>
            {job.materials ? (
              <>
                <Text style={styles.heading}>Materials given</Text>
                <Text style={styles.body}>{job.materials}</Text>
              </>
            ) : null}
            {job.instructions ? (
              <>
                <Text style={[styles.heading, job.materials && styles.gap]}>
                  Instructions
                </Text>
                <Text style={styles.body}>{job.instructions}</Text>
              </>
            ) : null}
          </Card>
        ) : null}

        <MaterialsCard
          jobId={job.id}
          canEdit={
            can('production.update') &&
            (job.status === 'open' || job.status === 'in_progress')
          }
          onOpen={kind =>
            navigation.navigate('NewMaterial', { jobId: job.id, kind })
          }
        />

        <Card style={styles.card}>
          <Text style={styles.heading}>Status history</Text>
          {job.timeline.map(item => (
            <View key={`${item.status}-${item.at}`} style={styles.entry}>
              <Text style={styles.entryMain}>{STATUS_LABEL[item.status]}</Text>
              <Text style={styles.meta}>{formatDateTime(item.at)}</Text>
            </View>
          ))}
        </Card>

        {canCancel ? (
          <Pressable style={styles.cancel} onPress={() => perform('cancel')}>
            <Text style={styles.cancelText}>CANCEL JOB</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {canRecordProgress(job.status, can) ? (
        <BottomButton
          label="RECORD OUTPUT"
          onPress={() => navigation.navigate('AddProgress', { jobId: job.id })}
        />
      ) : primary ? (
        <BottomButton
          label={ACTION_LABEL[primary].toUpperCase()}
          onPress={() => perform(primary)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16 },
  badges: { flexDirection: 'row', gap: 6 },
  title: { marginTop: 10, fontSize: 20, fontWeight: '800', color: colors.text },
  meta: { marginTop: 4, fontSize: 13, color: colors.muted },
  link: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  gap: { marginTop: 14 },
  payable: { marginTop: 10 },
  body: { marginTop: 6, fontSize: 14, color: colors.text },
  stats: { flexDirection: 'row', marginTop: 12 },
  stat: { flex: 1 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted },
  entry: { marginTop: 12 },
  entryMain: { fontSize: 14, fontWeight: '700', color: colors.text },
  cancel: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { color: colors.error, fontWeight: '800', fontSize: 13 },
});
