import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

declare module '@firebase/auth' {
  export function getReactNativePersistence(storage: typeof AsyncStorage): Persistence;
}

const app = initializeApp({
  apiKey: 'AIzaSyAvXqippd1xSZPLBbwFLng8NC7RzXE14GQ',
  authDomain: 'mathcode-8d824.firebaseapp.com',
  projectId: 'mathcode-8d824',
  storageBucket: 'mathcode-8d824.firebasestorage.app',
  messagingSenderId: '754726350451',
  appId: '1:754726350451:web:ebd4c7b1179bc5e08f4406',
});

export const auth =
  Platform.OS === 'web' ? getAuth(app) : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);

export function authErrorMessage(error: unknown) {
  switch ((error as { code?: string })?.code) {
    case 'auth/invalid-credential':
      return 'Email atau password salah.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk.';
    case 'auth/weak-password':
      return 'Password minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Tidak ada koneksi internet.';
    default:
      return 'Terjadi kesalahan. Coba lagi.';
  }
}
