import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'session-token';

export async function readToken() {
  if (Platform.OS === 'web') {
    return globalThis.sessionStorage?.getItem(KEY) ?? null;
  }
  return SecureStore.getItemAsync(KEY);
}

export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    globalThis.sessionStorage?.setItem(KEY, token);
    return;
  }
  await SecureStore.setItemAsync(KEY, token);
}

export async function clearToken() {
  if (Platform.OS === 'web') {
    globalThis.sessionStorage?.removeItem(KEY);
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
}
