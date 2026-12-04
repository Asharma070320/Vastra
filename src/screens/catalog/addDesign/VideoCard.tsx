import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MAX_VIDEO_MB } from '../../../catalog/constants';
import { Card } from '../../../components/FormBits';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';

type Props = { hasVideo: boolean; onPick: () => void; onRemove: () => void };

export default function VideoCard({ hasVideo, onPick, onRemove }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Icon name="video" size={20} color={colors.primary} />
        <Text style={styles.title}>Video</Text>
      </View>
      <Pressable style={styles.uploadBox} onPress={onPick}>
        <View style={styles.uploadRow}>
          <Icon name="upload" size={20} color={colors.primary} />
          <Text style={styles.uploadText}>
            {hasVideo ? 'Video added  (tap to change)' : 'Upload Video'}
          </Text>
        </View>
        <Text style={styles.hint}>{`(MP4, MOV up to ${MAX_VIDEO_MB} MB)`}</Text>
      </Pressable>
      {hasVideo ? (
        <Pressable onPress={onRemove}>
          <Text style={styles.remove}>Remove video</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.tintBg, marginTop: 0, borderTopWidth: 0 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.primary },
  uploadBox: {
    backgroundColor: colors.white,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 18,
    elevation: 1,
  },
  uploadRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  uploadText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 4 },
  remove: {
    color: colors.error,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
});
