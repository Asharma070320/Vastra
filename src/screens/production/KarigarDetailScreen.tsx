import React, { useMemo } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import StatusBadge from '../../components/StatusBadge';
import type { MoreStackParamList } from '../../navigation/types';
import { jobTotals, karigarSummary, STATUS_LABEL } from '../../production/jobs';
import { useProduction } from '../../production/store';
import { colors } from '../../theme';
import { formatCompactRupees } from '../../utils/format';
import { JOB_TONE } from './jobTone';

type Props = NativeStackScreenProps<MoreStackParamList, 'KarigarDetail'>;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function KarigarDetailScreen({ navigation, route }: Props) {
  const { karigarId } = route.params;
  const { karigars, jobs } = useProduction();
  const karigar = karigars.find(k => k.id === karigarId);
  const history = useMemo(
    () => jobs.filter(j => j.karigarId === karigarId),
    [jobs, karigarId],
  );
  const summary = useMemo(
    () => karigarSummary(jobs, karigarId),
    [jobs, karigarId],
  );

  if (!karigar) {
    return (
      <View style={styles.screen}>
        <AppBar title="Karigar" onBack={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar title={karigar.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <View style={styles.stats}>
            <Stat label="Pieces held" value={String(summary.holding)} />
            <Stat label="Active jobs" value={String(summary.activeJobs)} />
            <Stat label="Earned" value={formatCompactRupees(summary.earned)} />
          </View>
          {karigar.skill ? (
            <Text style={styles.meta}>Skill: {karigar.skill}</Text>
          ) : null}
          {karigar.phone ? (
            <Pressable
              style={styles.call}
              onPress={() => Linking.openURL(`tel:${karigar.phone}`)}
            >
              <Text style={styles.callText}>CALL {karigar.phone}</Text>
            </Pressable>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.heading}>Work history ({history.length})</Text>
          {history.length === 0 ? (
            <Text style={styles.none}>No jobs yet</Text>
          ) : (
            history.map(job => (
              <Pressable
                key={job.id}
                style={styles.job}
                onPress={() =>
                  navigation.navigate('JobDetail', { jobId: job.id })
                }
              >
                <View style={styles.jobText}>
                  <Text style={styles.jobNumber}>
                    {job.number} · {job.designName}
                  </Text>
                  <StatusBadge
                    label={STATUS_LABEL[job.status]}
                    tone={JOB_TONE[job.status]}
                  />
                </View>
                <Text style={styles.jobQty}>
                  {jobTotals(job).done}/{job.qty}
                </Text>
              </Pressable>
            ))
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, padding: 16 },
  stats: { flexDirection: 'row' },
  stat: { flex: 1 },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.text },
  statLabel: { marginTop: 2, fontSize: 12, color: colors.muted },
  meta: { marginTop: 14, fontSize: 14, color: colors.muted },
  call: {
    marginTop: 14,
    height: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  none: { marginTop: 8, color: colors.muted },
  job: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  jobText: { flex: 1, gap: 4 },
  jobNumber: { fontSize: 14, fontWeight: '700', color: colors.text },
  jobQty: { fontSize: 14, fontWeight: '800', color: colors.text },
});
