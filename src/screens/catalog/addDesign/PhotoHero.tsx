import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import DressPlaceholder from '../../../components/DressPlaceholder';
import Icon, { IconName } from '../../../components/Icon';
import { colors } from '../../../theme';

type Props = {
  imageUri?: string;
  hasPdf: boolean;
  onPickGallery: () => void;
  onPickPdf: () => void;
  onPickCamera: () => void;
};

/** Design photo area with the three round source buttons (gallery, PDF, camera). */
export default function PhotoHero({
  imageUri,
  hasPdf,
  onPickGallery,
  onPickPdf,
  onPickCamera,
}: Props) {
  return (
    <View style={styles.hero}>
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <DressPlaceholder size={90} />
      )}
      <View style={styles.sources}>
        <SourceButton icon="image" badge="AI" onPress={onPickGallery} />
        <SourceButton icon="pdf" onPress={onPickPdf} active={hasPdf} />
        <SourceButton icon="camera" onPress={onPickCamera} />
      </View>
    </View>
  );
}

type SourceButtonProps = {
  icon: IconName;
  badge?: string;
  active?: boolean;
  onPress: () => void;
};

function SourceButton({ icon, badge, active, onPress }: SourceButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.sourceBtn, active && styles.sourceBtnActive]}
    >
      <Icon name={icon} size={22} color={colors.onPrimary} />
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 220,
    backgroundColor: colors.heroBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  sources: {
    position: 'absolute',
    right: 16,
    bottom: -28,
    flexDirection: 'row',
    gap: 14,
    zIndex: 2,
  },
  sourceBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  sourceBtnActive: { backgroundColor: colors.primaryDark },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    backgroundColor: colors.white,
    borderRadius: 6,
    paddingHorizontal: 3,
  },
  badgeText: { fontSize: 8, fontWeight: '900', color: colors.primary },
});
