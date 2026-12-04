import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { brand } from '../../brand';
import { useCatalog } from '../../catalog/store';
import type { Design } from '../../catalog/types';
import AppBar from '../../components/AppBar';
import ScreenSheet from '../../components/ScreenSheet';
import SearchPill from '../../components/SearchPill';
import DressPlaceholder from '../../components/DressPlaceholder';
import Fab from '../../components/Fab';
import Icon from '../../components/Icon';
import { useSearch } from '../../hooks/useSearch';
import type { CatalogStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme';

type Props = NativeStackScreenProps<CatalogStackParamList, 'CatalogList'>;

const designSearchText = (d: Design) => [
  d.name,
  ...d.tags,
  ...d.categoryPrices.map(c => c.name),
];

function DesignCard({ item, onPress }: { item: Design; onPress: () => void }) {
  const share = () => {
    const price = item.salesPrice ? `\nRate: ${item.salesPrice}` : '';
    Share.share({ message: `${item.name}${price}` });
  };
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.imgBox}>
        {item.imageUri ? (
          <Image
            source={{ uri: item.imageUri }}
            style={styles.img}
            resizeMode="cover"
          />
        ) : (
          <DressPlaceholder size={78} />
        )}
        <Pressable onPress={share} style={styles.shareBtn} hitSlop={6}>
          <Icon name="share" size={16} color={colors.primary} />
        </Pressable>
      </View>
      <View style={styles.info}>
        {item.salesPrice ? (
          <Text style={styles.rate}>
            Rate: <Text style={styles.rateVal}>{item.salesPrice}</Text>
          </Text>
        ) : (
          <Text style={styles.rate}> </Text>
        )}
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
      </View>
      {item.outOfStock ? (
        <View style={styles.oos}>
          <Text style={styles.oosText}>Out of stock</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function CatalogListScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { designs, ready } = useCatalog();
  const [showTip, setShowTip] = useState(true);
  const {
    query,
    setQuery,
    results: shown,
  } = useSearch(designs, designSearchText);

  return (
    <ScreenSheet
      header={
        <AppBar title={brand.name}>
          <SearchPill
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, tag or category"
          />
        </AppBar>
      }
    >
      <FlatList
        data={shown}
        numColumns={2}
        keyExtractor={d => d.id}
        columnWrapperStyle={styles.col}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
        ListHeaderComponent={
          showTip ? (
            <Pressable style={styles.tip} onPress={() => setShowTip(false)}>
              <View style={styles.tipIcon}>
                <Icon name="video" size={16} color={colors.onPrimary} />
              </View>
              <Text style={styles.tipText}>
                Learn how to use design catalog.
              </Text>
              <Icon name="chevron-right" size={18} color={colors.text} />
            </Pressable>
          ) : undefined
        }
        ListEmptyComponent={
          ready ? (
            <View style={styles.empty}>
              <DressPlaceholder size={70} />
              <Text style={styles.emptyTitle}>
                {query ? 'No designs found' : 'No designs yet'}
              </Text>
              {!query ? (
                <Text style={styles.emptySub}>
                  Tap ADD NEW DESIGN to add your first one.
                </Text>
              ) : null}
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <DesignCard
            item={item}
            onPress={() =>
              navigation.navigate('DesignDetail', { designId: item.id })
            }
          />
        )}
      />

      <Fab
        label="ADD NEW DESIGN"
        onPress={() => navigation.navigate('AddDesign')}
      />
    </ScreenSheet>
  );
}

const styles = StyleSheet.create({
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 46,
  },
  tipIcon: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: colors.badge,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  tipText: { flex: 1, color: colors.text, fontSize: 14 },
  col: { paddingHorizontal: 10, gap: 10, marginBottom: 10 },
  card: {
    flex: 1,
    maxWidth: '50%',
    backgroundColor: colors.card,
    borderRadius: 6,
    overflow: 'hidden',
    elevation: 1,
  },
  imgBox: {
    height: 150,
    backgroundColor: colors.tintBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: { width: '100%', height: '100%' },
  shareBtn: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  info: { padding: 10 },
  rate: { fontSize: 12, color: colors.muted },
  rateVal: { color: colors.text, fontWeight: '700' },
  name: { fontSize: 15, color: colors.text, marginTop: 2 },
  oos: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.badge,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  oosText: { color: colors.onPrimary, fontSize: 10, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: spacing.xl * 2 },
  emptyTitle: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  emptySub: { marginTop: 4, fontSize: 13, color: colors.muted },
});
