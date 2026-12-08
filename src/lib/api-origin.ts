import Constants from 'expo-constants';
import { Platform } from 'react-native';

function metroHost() {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.linkingUri ?? '';
  const match = hostUri.match(/(\d{1,3}(?:\.\d{1,3}){3})/);
  return match?.[1] ?? null;
}

export function apiOrigin() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
  const configuredIsLocal = configured != null && /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configured);
  if (configured && !(Platform.OS !== 'web' && configuredIsLocal)) return configured;

  if (Platform.OS === 'web') return 'http://localhost:8787';
  const host = metroHost();
  return host ? `http://${host}:8787` : 'http://localhost:8787';
}
