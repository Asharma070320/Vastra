import { Alert } from 'react-native';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
} from '@react-native-documents/picker';
import type { Attachment } from './types';

/** Lets the user choose a file and keeps a copy in the app's storage. */
export async function pickAttachment(): Promise<Attachment | null> {
  try {
    const [file] = await pick();
    const name = file.name ?? 'attachment';
    const [copy] = await keepLocalCopy({
      files: [{ uri: file.uri, fileName: name }],
      destination: 'documentDirectory',
    });
    return {
      name,
      uri: copy.status === 'success' ? copy.localUri : file.uri,
    };
  } catch (e) {
    if (!(isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED)) {
      Alert.alert('Could not attach file', String(e));
    }
    return null;
  }
}
