import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { ipv4FromUri, resolveApiOrigin } from '../../shared/api-origin.mjs';

function metroHost() {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.linkingUri ?? '';
  return ipv4FromUri(hostUri);
}

export function apiOrigin() {
  return resolveApiOrigin({
    configured: process.env.EXPO_PUBLIC_API_URL,
    platform: Platform.OS,
    host: metroHost(),
  });
}
