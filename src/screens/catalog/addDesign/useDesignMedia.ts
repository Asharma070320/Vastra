import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  IMAGE_PICK_OPTIONS,
  MAX_VIDEO_BYTES,
  MAX_VIDEO_MB,
  VIDEO_MIME,
} from '../../../catalog/constants';

export type PickedPdf = { uri: string; name: string };

/** Photo, PDF and video attachments of a design, and the pickers that set them. */
export function useDesignMedia() {
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [pdf, setPdf] = useState<PickedPdf | undefined>();
  const [videoUri, setVideoUri] = useState<string | undefined>();

  const pickPhoto = useCallback(async (source: 'camera' | 'gallery') => {
    const res =
      source === 'camera'
        ? await launchCamera(IMAGE_PICK_OPTIONS)
        : await launchImageLibrary({
            ...IMAGE_PICK_OPTIONS,
            selectionLimit: 1,
          });
    if (res.errorCode) {
      Alert.alert(
        `Could not open ${source}`,
        res.errorMessage ?? res.errorCode,
      );
      return;
    }
    const uri = res.assets?.[0]?.uri;
    if (uri) {
      setImageUri(uri);
    }
  }, []);

  const pickPdf = useCallback(async () => {
    try {
      const [file] = await pick({ type: [types.pdf] });
      const fileName = file.name ?? 'design.pdf';
      // Copy it into the app's storage so it survives the source being removed.
      const [copy] = await keepLocalCopy({
        files: [{ uri: file.uri, fileName }],
        destination: 'documentDirectory',
      });
      setPdf({
        uri: copy.status === 'success' ? copy.localUri : file.uri,
        name: fileName,
      });
    } catch (e) {
      if (!(isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED)) {
        Alert.alert('Could not attach PDF', String(e));
      }
    }
  }, []);

  const pickVideo = useCallback(async () => {
    const res = await launchImageLibrary({
      mediaType: 'video',
      selectionLimit: 1,
    });
    if (res.errorCode) {
      Alert.alert('Could not open videos', res.errorMessage ?? res.errorCode);
      return;
    }
    const video = res.assets?.[0];
    if (!video?.uri) {
      return;
    }
    if (video.fileSize && video.fileSize > MAX_VIDEO_BYTES) {
      Alert.alert(
        'Video too large',
        `Please choose a video up to ${MAX_VIDEO_MB} MB.`,
      );
      return;
    }
    if (video.type && !VIDEO_MIME.test(video.type)) {
      Alert.alert('Unsupported video', 'Only MP4 or MOV videos are allowed.');
      return;
    }
    setVideoUri(video.uri);
  }, []);

  const clearPdf = useCallback(() => setPdf(undefined), []);
  const clearVideo = useCallback(() => setVideoUri(undefined), []);

  return {
    imageUri,
    pdf,
    videoUri,
    pickPhoto,
    pickPdf,
    pickVideo,
    clearPdf,
    clearVideo,
  };
}
