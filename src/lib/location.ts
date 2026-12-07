import * as Location from 'expo-location';

import { nearestAirport } from '@/domain/nearest';

export async function closestAirportCode() {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.');
  }
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const code = nearestAirport(position.coords.latitude, position.coords.longitude);
  if (!code) throw new Error('Aucun aéroport connu à proximité.');
  return code;
}
