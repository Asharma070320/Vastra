import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import Chip from '../../components/Chip';
import Fab from '../../components/Fab';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import { useSearch } from '../../hooks/useSearch';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { toIsoDate } from '../../orders/dates';
import {
  inGroup,
  isOverdue,
  JOB_GROUPS,
  JobGroup,
} from '../../production/jobs';
import { useProduction } from '../../production/store';
import type { JobSlip } from '../../production/types';
import { colors } from '../../theme';
import JobCard from './JobCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'JobSlips'>;

const jobText = (j: JobSlip) => [
  j.number,
  j.designName,
  j.karigarName,
  j.jobType,
];

export default function JobSlipsScreen({ navigation }: Props) {
  const { jobs, ready } = useProduction();
  const { can } = useWorkspace();
  const [group, setGroup] = useState<JobGroup>('all');
  const { query, setQuery, results } = useSearch(jobs, jobText);
  const today = toIsoDate(new Date());
  const shown = useMemo(
    () => results.filter(job => inGroup(job, group, today)),
    [results, group, today],
  );

  return (
    <ScreenSheet
      header={
        <AppBar title="Production" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by job, design or karigar"
          />
        </AppBar>
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chips}
      >
        {JOB_GROUPS.map(item => (
          <Chip
            key={item.id}
            label={item.label}
            on={item.id === group}
            onPress={() => setGroup(item.id)}
          />
        ))}
      </ScrollView>
      <FlatList
        data={shown}
        keyExtractor={j => j.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {jobs.length === 0 ? 'No job slips yet' : 'No matching jobs'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <JobCard
            job={item}
            overdue={isOverdue(item, today)}
            onPress={() => navigation.navigate('JobDetail', { jobId: item.id })}
          />
        )}
      />
      {can('production.create') ? (
        <Fab label="NEW JOB" onPress={() => navigation.navigate('NewJob')} />
      ) : null}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  list: { padding: 16, paddingTop: 4, paddingBottom: 110, gap: 10 },
  empty: { textAlign: 'center', marginTop: 48, color: colors.muted },
});
