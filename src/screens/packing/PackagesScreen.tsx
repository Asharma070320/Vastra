import React, { useEffect, useMemo, useState } from 'react';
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
import {
  findByCode,
  PACKAGE_GROUPS,
  PackageGroup,
} from '../../packing/packing';
import { usePacking } from '../../packing/store';
import type { Package } from '../../packing/types';
import { colors } from '../../theme';
import PackageCard from './PackageCard';

type Props = NativeStackScreenProps<MoreStackParamList, 'Packages'>;

const packageText = (p: Package) => [p.number, p.orderNumber, p.customerName];

export default function PackagesScreen({ navigation, route }: Props) {
  const { packages, ready } = usePacking();
  const { can } = useWorkspace();
  const [group, setGroup] = useState<PackageGroup>(
    route.params?.group ?? 'all',
  );
  const { query, setQuery, results } = useSearch(packages, packageText);
  const shown = useMemo(
    () => (group === 'all' ? results : results.filter(p => p.status === group)),
    [results, group],
  );

  // A scanner types the package code and presses enter: open that package.
  useEffect(() => {
    const hit = findByCode(packages, query);
    if (hit) {
      setQuery('');
      navigation.navigate('PackageDetail', { packageId: hit.id });
    }
  }, [query, packages, setQuery, navigation]);

  return (
    <ScreenSheet
      header={
        <AppBar title="Packing & Dispatch" onBack={() => navigation.goBack()}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search or scan package code"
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
        {PACKAGE_GROUPS.map(item => (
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
        keyExtractor={p => p.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          ready ? (
            <Text style={styles.empty}>
              {packages.length === 0
                ? 'No packages yet'
                : 'No matching packages'}
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <PackageCard
            pkg={item}
            onPress={() =>
              navigation.navigate('PackageDetail', { packageId: item.id })
            }
          />
        )}
      />
      {can('packing.create') ? (
        <Fab
          label="NEW PACKAGE"
          onPress={() => navigation.navigate('NewPackage')}
        />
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
