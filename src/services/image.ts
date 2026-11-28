import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import type { PickedImage } from '../types';

async function ensurePermission(source: 'camera' | 'library'): Promise<boolean> {
  const result =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (result.granted) return true;

  Alert.alert(
    'صلاحية مطلوبة',
    source === 'camera'
      ? 'اسمح للتطبيق باستخدام الكاميرا من إعدادات الهاتف لتصوير اللوحة.'
      : 'اسمح للتطبيق بالوصول إلى الصور من إعدادات الهاتف لاختيار صورة لوحة.',
  );
  return false;
}

function toPicked(result: ImagePicker.ImagePickerResult): PickedImage | null {
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  if (!asset.base64) {
    Alert.alert('تعذّر قراءة الصورة', 'جرّب اختيار صورة أصغر أو التقط صورة جديدة.');
    return null;
  }
  return {
    uri: asset.uri,
    base64: asset.base64,
    width: asset.width || 1200,
    height: asset.height || 900,
  };
}

export async function pickFromGallery(): Promise<PickedImage | null> {
  if (!(await ensurePermission('library'))) return null;
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
      allowsEditing: false,
    });
    return toPicked(result);
  } catch {
    Alert.alert('خطأ', 'تعذّر فتح المعرض. حاول مرة أخرى.');
    return null;
  }
}

export async function takePhoto(): Promise<PickedImage | null> {
  if (!(await ensurePermission('camera'))) return null;
  try {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
      allowsEditing: false,
    });
    return toPicked(result);
  } catch {
    Alert.alert('خطأ', 'تعذّر فتح الكاميرا. حاول مرة أخرى.');
    return null;
  }
}
