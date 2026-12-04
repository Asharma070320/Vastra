import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';

type Props = {
  name: string;
  price: string;
  onChangePrice: (text: string) => void;
  onRemove: () => void;
};

/** One customer category with an editable price and a delete button. */
export default function CategoryPriceRow({
  name,
  price,
  onChangePrice,
  onRemove,
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
      <View style={styles.priceWrap}>
        <Text style={styles.priceLabel}>Price</Text>
        <TextInput
          value={price}
          onChangeText={onChangePrice}
          keyboardType="decimal-pad"
          style={styles.priceInput}
        />
      </View>
      <Pressable
        style={styles.remove}
        hitSlop={6}
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${name}`}
      >
        <Icon name="trash" size={20} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    marginTop: 14,
    paddingLeft: 12,
    overflow: 'hidden',
  },
  name: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  priceWrap: { width: 110, marginHorizontal: 10 },
  priceLabel: { fontSize: 11, color: colors.muted },
  priceInput: {
    fontSize: 16,
    color: colors.text,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  remove: {
    width: 48,
    alignSelf: 'stretch',
    minHeight: 52,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
