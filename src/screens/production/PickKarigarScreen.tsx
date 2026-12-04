import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MoreStackParamList } from '../../navigation/types';
import KarigarPicker from './KarigarPicker';

type Props = NativeStackScreenProps<MoreStackParamList, 'PickKarigar'>;

/** Choose the karigar for a new job and hand them back to it. */
export default function PickKarigarScreen({ navigation }: Props) {
  return (
    <KarigarPicker
      title="Select karigar"
      onBack={() => navigation.goBack()}
      onSelect={karigarId => navigation.popTo('NewJob', { karigarId })}
      onAdd={() => navigation.navigate('AddKarigar')}
    />
  );
}
