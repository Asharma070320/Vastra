import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';

type Props = { tags: string[]; onRemove: (tag: string) => void };

/** Tags as chips; tapping one removes it. */
export default function TagChips({ tags, onRemove }: Props) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <View style={styles.wrap}>
      {tags.map(tag => (
        <Pressable key={tag} style={styles.chip} onPress={() => onRemove(tag)}>
          <Text style={styles.text}>#{tag}</Text>
          <Icon name="close" size={12} color={colors.primary} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  text: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});
