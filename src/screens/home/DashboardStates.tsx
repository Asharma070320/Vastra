import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';

/** Grey blocks shown while the first load is in progress. */
export function DashboardSkeleton({ cards }: { cards: number }) {
  return (
    <View style={styles.skeleton} accessibilityLabel="Loading dashboard">
      <View style={styles.grid}>
        {Array.from({ length: cards }, (_, i) => (
          <View key={i} style={styles.skeletonCard} />
        ))}
      </View>
      <View style={styles.skeletonRow} />
      <View style={styles.skeletonRow} />
    </View>
  );
}

type MessageProps = {
  title: string;
  detail: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Empty, offline and error states. */
export function StateMessage({
  title,
  detail,
  actionLabel,
  onAction,
}: MessageProps) {
  return (
    <View style={styles.message}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.detail}>{detail}</Text>
      {actionLabel ? (
        <Pressable style={styles.button} onPress={onAction}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** A one-line notice above the content. */
export function Notice({ text }: { text: string }) {
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { padding: 16, gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skeletonCard: {
    flexBasis: '47%',
    flexGrow: 1,
    height: 84,
    borderRadius: 10,
    backgroundColor: colors.border,
  },
  skeletonRow: { height: 52, borderRadius: 10, backgroundColor: colors.border },
  message: { alignItems: 'center', padding: 32, marginTop: 40 },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  detail: {
    marginTop: 8,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  button: {
    marginTop: 20,
    height: 44,
    paddingHorizontal: 28,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.onPrimary, fontWeight: '800' },
  notice: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
  },
  noticeText: { fontSize: 12, color: colors.text, fontWeight: '600' },
});
