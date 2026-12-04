import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import ScreenSheet from '../../components/ScreenSheet';
import TopBar from '../../components/TopBar';
import { isDashboardEmpty, KPI_META, kpisForRole } from '../../dashboard/kpis';
import type { DashboardFilter, DashboardTarget } from '../../dashboard/types';
import { useDashboard } from '../../hooks/useDashboard';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { RootTabParamList } from '../../navigation/RootTabs';
import { colors } from '../../theme';
import { AlertList, RecentList } from './DashboardSections';
import { DashboardSkeleton, Notice, StateMessage } from './DashboardStates';
import FilterBar from './FilterBar';
import KpiCard from './KpiCard';
import QuickActions from './QuickActions';
import { navigateToTarget } from './navigateToTarget';

type Props = BottomTabScreenProps<RootTabParamList, 'Home'>;

const INITIAL_FILTER: DashboardFilter = { range: 'today', branchId: 'all' };

export default function HomeScreen({ navigation }: Props) {
  const { role } = useWorkspace();
  const [filter, setFilter] = useState(INITIAL_FILTER);
  const { state, refreshing, staleError, refresh, retry } =
    useDashboard(filter);
  const kpiKeys = kpisForRole(role);

  const open = (target: DashboardTarget) =>
    navigateToTarget(navigation, target);

  const renderBody = () => {
    if (state.status === 'loading') {
      return <DashboardSkeleton cards={kpiKeys.length} />;
    }
    if (state.status === 'error') {
      return (
        <StateMessage
          title={state.kind === 'offline' ? "You're offline" : 'Could not load'}
          detail={
            state.kind === 'offline'
              ? 'Check your internet connection and try again.'
              : 'Something went wrong while loading the dashboard.'
          }
          actionLabel="Retry"
          onAction={retry}
        />
      );
    }
    const { data } = state;
    if (isDashboardEmpty(data)) {
      return (
        <StateMessage
          title="Nothing here yet"
          detail="There is no activity for these filters. Try another date range or branch."
        />
      );
    }
    const kpis = kpiKeys
      .map(key => data.kpis.find(k => k.key === key))
      .filter(kpi => kpi !== undefined);
    return (
      <>
        <View style={styles.grid}>
          {kpis.map(kpi => (
            <KpiCard
              key={kpi.key}
              kpi={kpi}
              onPress={() => open(KPI_META[kpi.key].target)}
            />
          ))}
        </View>
        <AlertList alerts={data.alerts} onPress={a => open(a.target)} />
        <RecentList records={data.recent} onPress={r => open(r.target)} />
      </>
    );
  };

  return (
    <ScreenSheet header={<TopBar />}>
      <FilterBar
        range={filter.range}
        branchId={filter.branchId}
        onRangeChange={range => setFilter(f => ({ ...f, range }))}
        onBranchChange={branchId => setFilter(f => ({ ...f, branchId }))}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[colors.primary]}
          />
        }
      >
        <QuickActions navigation={navigation} />
        <Notice text="Sample data until the server is connected" />
        {staleError ? (
          <Notice
            text={
              staleError === 'offline'
                ? "You're offline. Showing the last loaded data."
                : 'Could not refresh. Showing the last loaded data.'
            }
          />
        ) : null}
        {renderBody()}
      </ScrollView>
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 32 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 16,
  },
});
