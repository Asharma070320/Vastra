import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCatalog } from '../../catalog/store';
import AppBar from '../../components/AppBar';
import BottomButton from '../../components/BottomButton';
import { Field } from '../../components/FormBits';
import type { InventoryStackParamList } from '../../navigation/types';
import { colors } from '../../theme';

type Props = NativeStackScreenProps<InventoryStackParamList, 'FindByCode'>;

/**
 * Looks a design up by its code. A hardware scanner types into this field
 * like a keyboard; camera scanning needs a native scanner package that has
 * not been added yet.
 */
export default function FindByCodeScreen({ navigation }: Props) {
  const { designs } = useCatalog();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const find = () => {
    const wanted = code.trim().toLowerCase();
    const design = designs.find(d => d.name.trim().toLowerCase() === wanted);
    if (!design) {
      setError(
        wanted ? `No design with code "${code.trim()}"` : 'Enter a design code',
      );
      return;
    }
    navigation.replace('StockDetail', { designId: design.id });
  };

  return (
    <View style={styles.screen}>
      <AppBar title="Find by code" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <Field
          label="Design code"
          value={code}
          onChangeText={text => {
            setCode(text);
            setError('');
          }}
          autoCapitalize="characters"
          autoFocus
          onSubmitEditing={find}
          error={error}
        />
        <Text style={styles.note}>
          Type the code, or scan it with a Bluetooth or handheld scanner.
        </Text>
      </View>
      <BottomButton label="FIND" onPress={find} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  body: { flex: 1, padding: 16, paddingTop: 24 },
  note: { marginTop: 16, fontSize: 13, color: colors.muted },
});
