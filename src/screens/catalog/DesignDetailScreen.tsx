import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ruleLabel, ruleValue } from '../../catalog/pricing';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import DressPlaceholder from '../../components/DressPlaceholder';
import { Card } from '../../components/FormBits';
import type { CatalogStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { formatRupees } from '../../utils/format';

type Props = NativeStackScreenProps<CatalogStackParamList, 'DesignDetail'>;

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) {
    return null;
  }
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function DesignDetailScreen({ navigation, route }: Props) {
  const { designs, categories } = useCatalog();
  const d = designs.find(x => x.id === route.params.designId);

  if (!d) {
    return (
      <View style={styles.screen}>
        <AppBar title="Design" onBack={() => navigation.goBack()} />
        <Text style={styles.missing}>This design no longer exists.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppBar
        title={d.name}
        onBack={() => navigation.goBack()}
        right={
          <Pressable
            hitSlop={10}
            onPress={() =>
              navigation.navigate('EditDesign', { designId: d.id })
            }
            accessibilityRole="button"
          >
            <Text style={styles.edit}>EDIT</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {d.imageUri ? (
            <Image
              source={{ uri: d.imageUri }}
              style={styles.heroImg}
              resizeMode="contain"
            />
          ) : (
            <DressPlaceholder size={90} />
          )}
          {d.outOfStock ? (
            <View style={styles.oos}>
              <Text style={styles.oosText}>Out of stock</Text>
            </View>
          ) : null}
        </View>

        <Card style={styles.firstCard}>
          <Text style={styles.name}>{d.name}</Text>
          <View style={styles.priceLine}>
            <Text style={styles.priceLabel}>Sales Price</Text>
            <Text style={styles.price}>{formatRupees(d.salesPrice)}</Text>
          </View>
          {d.description ? (
            <Text style={styles.desc}>{d.description}</Text>
          ) : null}
          {d.tags.length ? (
            <View style={styles.chips}>
              {d.tags.map(t => (
                <View key={t} style={styles.chip}>
                  <Text style={styles.chipText}>#{t}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        <Card>
          <Text style={styles.section}>Customer Category Prices</Text>
          {d.categoryPrices.length === 0 ? (
            <Text style={styles.none}>No category prices added.</Text>
          ) : (
            d.categoryPrices.map(c => {
              const cat = categories.find(x => x.id === c.categoryId);
              return (
                <View key={c.categoryId} style={styles.catRow}>
                  <View style={styles.flex}>
                    <Text style={styles.catName}>{c.name}</Text>
                    {cat ? (
                      <Text style={styles.catRule}>
                        {ruleLabel(cat)}: {ruleValue(cat)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={styles.catPrice}>{formatRupees(c.price)}</Text>
                </View>
              );
            })
          )}
        </Card>

        {[
          d.hsn,
          d.gst,
          d.minStock,
          d.minOrder,
          d.samplePrice,
          d.sampleSource,
          d.pdfName,
          d.videoUri,
          d.recipe,
          d.note,
        ].some(Boolean) || d.setWise ? (
          <Card>
            <Text style={styles.section}>Additional Detail</Text>
            <Row label="HSN Code" value={d.hsn} />
            <Row label="GST" value={d.gst ? `${d.gst}%` : ''} />
            <Row label="Minimum stock alert" value={d.minStock} />
            <Row label="Minimum order qty" value={d.minOrder} />
            <Row label="SetWise" value={d.setWise ? 'Yes' : ''} />
            <Row
              label="Sample price"
              value={d.samplePrice ? formatRupees(d.samplePrice) : ''}
            />
            <Row label="Sample source" value={d.sampleSource} />
            <Row label="PDF" value={d.pdfName} />
            <Row label="Video" value={d.videoUri ? 'Added' : ''} />
            <Row label="Recipe" value={d.recipe} />
            <Row label="Note" value={d.note} />
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  edit: { color: colors.onPrimary, fontWeight: '800', fontSize: 14 },
  flex: { flex: 1 },
  content: { paddingBottom: 32 },
  firstCard: { marginTop: 0 },
  screen: { flex: 1, backgroundColor: colors.surface },
  missing: { textAlign: 'center', marginTop: 60, color: colors.muted },
  hero: {
    height: 260,
    backgroundColor: colors.heroBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImg: { width: '100%', height: '100%' },
  oos: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: colors.badge,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  oosText: { color: colors.onPrimary, fontSize: 11, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  priceLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  priceLabel: { color: colors.muted, fontSize: 14 },
  price: { color: colors.text, fontSize: 18, fontWeight: '800' },
  desc: { marginTop: 12, color: colors.text, fontSize: 14, lineHeight: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  section: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
  },
  none: { color: colors.muted, fontSize: 13, marginTop: 4 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  catName: { fontSize: 15, fontWeight: '600', color: colors.text },
  catRule: { fontSize: 12, color: colors.muted, marginTop: 2 },
  catPrice: { fontSize: 17, fontWeight: '800', color: colors.primary },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 16,
  },
  rowLabel: { color: colors.muted, fontSize: 14 },
  rowValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
});
