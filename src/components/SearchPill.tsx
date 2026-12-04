import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../theme';
import Icon from './Icon';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Rounded search box for the green header. */
export default function SearchPill({
  value,
  onChangeText,
  placeholder,
}: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.pill}>
        <Icon name="search" size={20} color={colors.onHeaderMuted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.onHeaderMuted}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingBottom: 16 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    paddingHorizontal: 16,
    gap: 10,
    borderRadius: 23,
    backgroundColor: colors.headerSoft,
  },
  input: { flex: 1, padding: 0, fontSize: 15, color: colors.onPrimary },
});
