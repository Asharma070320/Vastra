import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from '../../../components/Icon';
import { colors } from '../../../theme';

export default function AddCategoryTypeButton({
  onPress,
}: {
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <View style={styles.plus}>
        <Icon name="plus" size={18} color={colors.onPrimary} />
      </View>
      <View style={styles.label}>
        <Text style={styles.labelText}>ADD CATEGORY TYPE</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    marginTop: 18,
    marginBottom: 6,
  },
  plus: {
    width: 38,
    height: 40,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  label: {
    backgroundColor: colors.primary,
    height: 40,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  labelText: {
    color: colors.onPrimary,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
