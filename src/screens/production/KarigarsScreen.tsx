import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MoreStackParamList } from '../../navigation/types';
import KarigarPicker from './KarigarPicker';

type Props = NativeStackScreenProps<MoreStackParamList, 'Karigars'>;

export default function KarigarsScreen({ navigation }: Props) {
  return (
    <KarigarPicker
      title="Karigars"
      onBack={() => navigation.goBack()}
      onSelect={karigarId =>
        navigation.navigate('KarigarDetail', { karigarId })
      }
      onAdd={() => navigation.navigate('AddKarigar')}
    />
  );
}
