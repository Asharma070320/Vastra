import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Attachment } from '../../support/types';
import { colors } from '../../theme';

type Props = {
  attachment: Attachment;
  /** Shows a remove button when given. */
  onRemove?: () => void;
};

/** A file name in a small pill. */
export default function AttachmentChip({ attachment, onRemove }: Props) {
  return (
    <View style={styles.chip}>
      <Text style={styles.name} numberOfLines={1}>
        {attachment.name}
      </Text>
      {onRemove ? (
        <Pressable
          hitSlop={8}
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${attachment.name}`}
        >
          <Text style={styles.remove}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** The "attach a file" button. */
export function AttachButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Attach a file"
    >
      <Text style={styles.attach}>ATTACH FILE</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    maxWidth: '100%',
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: { flexShrink: 1, fontSize: 13, color: colors.text, fontWeight: '600' },
  remove: { fontSize: 13, color: colors.muted, fontWeight: '800' },
  attach: { fontSize: 13, fontWeight: '800', color: colors.primary },
});
