import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import Icon from './Icon';

type Props = {
  title: string;
  onBack?: () => void;
  /** Use an X instead of the back arrow. */
  closeIcon?: boolean;
  right?: React.ReactNode;
  /** Extra content under the title row (e.g. a search box). */
  children?: React.ReactNode;
};

export default function AppBar({
  title,
  onBack,
  closeIcon,
  right,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12} style={styles.left}>
            <Icon
              name={closeIcon ? 'close' : 'back'}
              color={colors.onPrimary}
              size={24}
            />
          </Pressable>
        ) : null}
        <Text
          style={[styles.title, !onBack && styles.titleNoBack]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <View style={styles.right}>{right}</View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.primary },
  row: { height: 56, flexDirection: 'row', alignItems: 'center' },
  left: { paddingHorizontal: 16 },
  title: { flex: 1, color: colors.onPrimary, fontSize: 20, fontWeight: '700' },
  titleNoBack: { marginLeft: 16 },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    gap: 16,
  },
});
