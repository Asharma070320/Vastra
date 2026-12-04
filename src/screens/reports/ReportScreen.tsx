import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import SectionChart from '../../components/SectionChart';
import Chip from '../../components/Chip';
import { Card } from '../../components/FormBits';
import { useWorkspace } from '../../hooks/useWorkspace';
import { WAREHOUSES } from '../../inventory/warehouses';
import { useInvoices } from '../../invoices/store';
import type { MoreStackParamList } from '../../navigation/types';
import { PERIODS } from '../../reports/period';
import { REPORTS, reportText } from '../../reports/reports';
import type { Period, ValueKind } from '../../reports/types';
import { useReport } from '../../reports/useReport';
import { colors } from '../../theme';
import { formatMoney } from '../../utils/format';

type Props = NativeStackScreenProps<MoreStackParamList, 'Report'>;

const show = (kind: ValueKind) => (value: number) =>
  kind === 'money' ? formatMoney(value) : String(value);

export default function ReportScreen({ navigation, route }: Props) {
  const { kind } = route.params;
  const meta = REPORTS.find(r => r.kind === kind)!;
  const { can } = useWorkspace();
  const [period, setPeriod] = useState<Period>('month');
  const { invoices } = useInvoices();
  const [customerId, setCustomerId] = useState<string | undefined>();
  const [warehouseId, setWarehouseId] = useState<string | undefined>();
  const view = useReport(kind, period, { customerId, warehouseId });
  const customers = useMemo(() => {
    const seen = new Map<string, string>();
    for (const i of invoices) {
      if (i.status === 'issued') {
        seen.set(i.customerId, i.customerName);
      }
    }
    return [...seen].map(([id, name]) => ({ id, name }));
  }, [invoices]);
  const options =
    meta.narrowBy === 'customer'
      ? customers.map(c => ({ id: c.id, label: c.name }))
      : meta.narrowBy === 'warehouse'
      ? WAREHOUSES.map(w => ({ id: w.id, label: w.name }))
      : [];
  const picked = meta.narrowBy === 'customer' ? customerId : warehouseId;
  const pick = meta.narrowBy === 'customer' ? setCustomerId : setWarehouseId;

  return (
    <View style={styles.screen}>
      <AppBar title={meta.title} onBack={() => navigation.goBack()} />
      {meta.usesPeriod ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chips}
        >
          {PERIODS.map(item => (
            <Chip
              key={item.id}
              label={item.label}
              on={item.id === period}
              onPress={() => setPeriod(item.id)}
            />
          ))}
        </ScrollView>
      ) : null}
      {options.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chips}
        >
          <Chip label="All" on={!picked} onPress={() => pick(undefined)} />
          {options.map(o => (
            <Chip
              key={o.id}
              label={o.label}
              on={o.id === picked}
              onPress={() => pick(o.id)}
            />
          ))}
        </ScrollView>
      ) : null}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          !meta.usesPeriod && options.length <= 1 && styles.contentFirst,
        ]}
      >
        <View style={styles.figures}>
          {view.figures.map(figure => (
            <View key={figure.label} style={styles.figure}>
              <Text style={styles.figureLabel}>{figure.label}</Text>
              <Text style={styles.figureValue}>
                {show(figure.kind)(figure.value)}
              </Text>
            </View>
          ))}
        </View>

        {view.sections.map(section => (
          <Card key={section.title} style={styles.card}>
            <Text style={styles.heading}>{section.title}</Text>
            {section.bars.length === 0 ? (
              <Text style={styles.empty}>{section.empty}</Text>
            ) : (
              <SectionChart
                bars={section.bars}
                format={show(section.kind)}
                timeline={section.title === 'Over time'}
              />
            )}
          </Card>
        ))}

        {can('reports.share') ? (
          <Pressable
            style={styles.outline}
            onPress={() =>
              Share.share({
                message: reportText(
                  meta.title,
                  meta.usesPeriod ? period : null,
                  view,
                ),
              })
            }
          >
            <Text style={styles.outlineText}>SHARE REPORT</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  content: { padding: 16, paddingTop: 4, gap: 12, paddingBottom: 32 },
  contentFirst: { paddingTop: 16 },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  figure: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  figureLabel: { fontSize: 12, color: colors.muted },
  figureValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  card: { borderRadius: 12, padding: 16 },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 14,
  },
  empty: { fontSize: 13, color: colors.muted },
  outline: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
});
