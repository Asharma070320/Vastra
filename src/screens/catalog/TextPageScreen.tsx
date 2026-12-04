import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import type { CatalogStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<CatalogStackParamList, 'TextPage'>;

// One page used for both "Add Design Recipe" and "Add Note".
export default function TextPageScreen({ navigation, route }: Props) {
  const { kind, value } = route.params;
  const [text, setText] = useState(value);
  const isRecipe = kind === 'recipe';

  const save = () =>
    navigation.popTo(
      'AddDesign',
      isRecipe ? { recipe: text.trim() } : { note: text.trim() },
    );

  return (
    <View style={styles.screen}>
      <AppBar
        title={isRecipe ? 'Add Design Recipe' : 'Add Note'}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        <Text style={styles.hint}>
          {isRecipe
            ? 'Write the materials, fabric, cuts and steps needed to make this design.'
            : 'Write any private note about this design.'}
        </Text>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
          textAlignVertical="top"
          placeholder={isRecipe ? 'Design recipe' : 'Note'}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>
      <BottomButton label="SAVE" onPress={save} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, padding: 16 },
  hint: { color: colors.muted, fontSize: 13, marginBottom: 12, lineHeight: 18 },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
});
