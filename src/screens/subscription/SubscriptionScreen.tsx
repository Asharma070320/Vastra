import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import { Card } from '../../components/FormBits';
import ScreenSheet from '../../components/ScreenSheet';
import StatusBadge from '../../components/StatusBadge';
import type { Tone } from '../../components/StatusBadge';
import { useEmployees } from '../../employees/store';
import { BRANCHES } from '../../employees/employees';
import { useWorkspace } from '../../hooks/useWorkspace';
import type { MoreStackParamList } from '../../navigation/types';
import { formatDisplayDate } from '../../orders/dates';
import { fetchSubscription } from '../../subscription/sampleApi';
import {
  daysLeft,
  daysLeftText,
  stateOf,
  usageOf,
} from '../../subscription/subscription';
import type { SubscriptionState, Usage } from '../../subscription/subscription';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<MoreStackParamList, 'Subscription'>;

const STATE: Record<SubscriptionState, { label: string; tone: Tone }> = {
  active: { label: 'ACTIVE', tone: 'success' },
  expiring: { label: 'ENDING SOON', tone: 'warning' },
  expired: { label: 'EXPIRED', tone: 'danger' },
};

const NOTICE: Record<SubscriptionState, string | null> = {
  active: null,
  expiring: 'Your plan ends soon. Contact Sparkroot to renew it.',
  expired: 'Your plan has ended. Contact Sparkroot to renew it.',
};

function UsageRow({ label, usage }: { label: string; usage: Usage }) {
  return (
    <View style={styles.usage}>
      <View style={styles.usageHead}>
        <Text style={styles.usageLabel}>{label}</Text>
        <Text style={[styles.usageValue, usage.over && styles.over]}>
          {usage.used} of {usage.limit}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            usage.over && styles.fillOver,
            { width: `${usage.percent}%` },
          ]}
        />
      </View>
    </View>
  );
}

export default function SubscriptionScreen({ navigation }: Props) {
  const { name, can } = useWorkspace();
  const { employees } = useEmployees();
  const today = useMemo(() => new Date(), []);
  const subscription = useMemo(() => fetchSubscription(today), [today]);

  const days = daysLeft(subscription, today);
  const state = stateOf(days);
  const activeStaff = employees.filter(e => e.active).length;
  const notice = NOTICE[state];
  const allowed = can('subscription.view');

  return (
    <ScreenSheet
      header={
        <AppBar title="Subscription" onBack={() => navigation.goBack()} />
      }
    >
      {!allowed ? (
        <Text style={styles.denied}>
          Only the owner can see the subscription.
        </Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.card}>
            <Text style={styles.business}>{name}</Text>
            <View style={styles.planRow}>
              <Text style={styles.plan}>{subscription.plan} plan</Text>
              <StatusBadge {...STATE[state]} />
            </View>
            <Text style={styles.days}>{daysLeftText(days)}</Text>
            <View style={styles.dates}>
              <View>
                <Text style={styles.label}>Started</Text>
                <Text style={styles.value}>
                  {formatDisplayDate(subscription.startedOn)}
                </Text>
              </View>
              <View>
                <Text style={styles.label}>
                  {state === 'expired' ? 'Ended on' : 'Renews on'}
                </Text>
                <Text style={styles.value}>
                  {formatDisplayDate(subscription.renewsOn)}
                </Text>
              </View>
            </View>
          </Card>

          {notice ? (
            <View
              style={[
                styles.notice,
                state === 'expired' && styles.noticeDanger,
              ]}
            >
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          ) : null}

          <Card style={styles.card}>
            <Text style={styles.heading}>Usage</Text>
            <UsageRow
              label="Active employees"
              usage={usageOf(activeStaff, subscription.limits.employees)}
            />
            <UsageRow
              label="Branches"
              usage={usageOf(BRANCHES.length, subscription.limits.branches)}
            />
          </Card>

          <Text style={styles.footnote}>
            Plan details come from Sparkroot. To renew or change your plan,
            contact Sparkroot.
          </Text>
        </ScrollView>
      )}
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { borderRadius: 12, padding: 16, marginTop: 0 },
  business: { fontSize: 13, color: colors.muted },
  planRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plan: { fontSize: 22, fontWeight: '800', color: colors.text },
  days: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
  dates: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: { fontSize: 12, color: colors.muted },
  value: { marginTop: 2, fontSize: 15, fontWeight: '600', color: colors.text },
  notice: {
    backgroundColor: colors.warningLight,
    borderRadius: 12,
    padding: 14,
  },
  noticeDanger: { backgroundColor: colors.errorLight },
  noticeText: { fontSize: 14, fontWeight: '600', color: colors.text },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 14,
  },
  usage: { marginBottom: 14, gap: 6 },
  usageHead: { flexDirection: 'row', justifyContent: 'space-between' },
  usageLabel: { fontSize: 14, color: colors.text },
  usageValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  over: { color: colors.error },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  fillOver: { backgroundColor: colors.error },
  denied: {
    padding: 24,
    textAlign: 'center',
    fontSize: 15,
    color: colors.muted,
  },
  footnote: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
