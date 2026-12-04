import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { DesignDetails } from '../../../catalog/types';
import { Card, Field, NavRow } from '../../../components/FormBits';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';
import { decimalOnly, digitsOnly } from '../../../utils/input';

type Props = {
  details: DesignDetails;
  onChange: <K extends keyof DesignDetails>(
    key: K,
    value: DesignDetails[K],
  ) => void;
  hasRecipe: boolean;
  hasNote: boolean;
  onOpenRecipe: () => void;
  onOpenNote: () => void;
};

/** The collapsible "ADDITIONAL DETAIL" part of the design form. */
export default function AdditionalDetailSection({
  details,
  onChange,
  hasRecipe,
  hasNote,
  onOpenRecipe,
  onOpenNote,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable style={styles.header} onPress={() => setOpen(o => !o)}>
        <Text style={styles.headerTitle}>ADDITIONAL DETAIL</Text>
        <Icon
          name={open ? 'chevron-down' : 'chevron-right'}
          size={20}
          color={colors.muted}
        />
      </Pressable>

      {open ? (
        <View>
          <Card>
            <View style={styles.pair}>
              <Field
                label="HSN Code"
                value={details.hsn}
                onChangeText={t => onChange('hsn', digitsOnly(t))}
                keyboardType="number-pad"
                flex
              />
              <View style={styles.pairGap} />
              <Field
                label="GST%"
                value={details.gst}
                onChangeText={t => onChange('gst', decimalOnly(t))}
                keyboardType="decimal-pad"
                flex
              />
            </View>
          </Card>

          <QuantityCard
            title="Minimum Stock Quantity"
            hint="Notify me when minimum stock is less than"
            value={details.minStock}
            onChange={t => onChange('minStock', digitsOnly(t))}
          />
          <QuantityCard
            title="Minimum Order Qty Limit"
            hint="Customers cannot place an order below this minimum quantity."
            value={details.minOrder}
            onChange={t => onChange('minOrder', digitsOnly(t))}
          />

          <Card>
            <View style={styles.switchRow}>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Is this Design SetWise?</Text>
                <Text style={styles.switchHint}>
                  Please enter Piece Quantity per set
                </Text>
              </View>
              <ThemedSwitch
                value={details.setWise}
                onChange={v => onChange('setWise', v)}
              />
            </View>
          </Card>

          <Card>
            <View style={styles.switchRow}>
              <Text style={[styles.cardTitle, styles.flex]}>
                Indicate Out of Stock in Your Store.
              </Text>
              <ThemedSwitch
                value={details.outOfStock}
                onChange={v => onChange('outOfStock', v)}
              />
            </View>
          </Card>

          <Card>
            <Text style={styles.sampleTitle}>Sample</Text>
            <Field
              label="Sample Design Price"
              value={details.samplePrice}
              onChangeText={t => onChange('samplePrice', decimalOnly(t))}
              keyboardType="decimal-pad"
            />
            <Field
              label="Sample Design Source"
              value={details.sampleSource}
              onChangeText={t => onChange('sampleSource', t)}
            />
          </Card>

          <NavRow
            title="ADD DESIGN RECIPE"
            subtitle={hasRecipe ? 'Added' : undefined}
            onPress={onOpenRecipe}
          />
          <NavRow
            title="ADD NOTE"
            subtitle={hasNote ? 'Added' : undefined}
            onPress={onOpenNote}
          />
        </View>
      ) : null}
    </>
  );
}

function QuantityCard({
  title,
  hint,
  value,
  onChange,
}: {
  title: string;
  hint: string;
  value: string;
  onChange: (text: string) => void;
}) {
  return (
    <Card>
      <View style={styles.quantityHead}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Icon name="help" size={20} color={colors.muted} />
      </View>
      <View style={styles.quantityRow}>
        <Text style={styles.quantityHint}>{hint}</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="number-pad"
          style={styles.quantityInput}
        />
      </View>
    </Card>
  );
}

function ThemedSwitch({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ true: colors.primaryLight, false: colors.border }}
      thumbColor={value ? colors.primary : colors.white}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.3,
  },
  pair: { flexDirection: 'row' },
  pairGap: { width: 16 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  quantityHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 12,
    gap: 24,
  },
  quantityHint: { flex: 1, color: colors.muted, fontSize: 14, lineHeight: 20 },
  quantityInput: {
    width: 80,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
    textAlign: 'center',
    fontSize: 16,
    color: colors.text,
    paddingVertical: 4,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  switchHint: { color: colors.muted, fontSize: 13, marginTop: 2 },
  sampleTitle: { fontSize: 13, color: colors.text, fontWeight: '700' },
});
