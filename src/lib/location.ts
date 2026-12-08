import * as Location from 'expo-location';

import { nearestAirport } from '@/domain/nearest';
import { holdSession, releaseSessionHoldWhenActive } from '@/lib/session-hold';

const POSITION = { accuracy: Location.Accuracy.Balanced };

export async function closestAirportCode() {
  holdSession();
  try {
    const access = await ensureForegroundPermission();
    if (!access.granted) {
      throw new Error('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.');
    }
    const position = await readPosition(access.justGranted);
    const code = nearestAirport(position.coords.latitude, position.coords.longitude);
    if (!code) throw new Error('Aucun aéroport connu à proximité.');
    return code;
  } finally {
    releaseSessionHoldWhenActive();
  }
}

async function ensureForegroundPermission() {
  const before = await Location.getForegroundPermissionsAsync();
  if (before.status === 'granted') return { granted: true, justGranted: false };

  try {
    const asked = await Location.requestForegroundPermissionsAsync();
    if (asked.status === 'granted') return { granted: true, justGranted: true };
  } catch {
    // La fenêtre système peut rejeter l’appel au moment où l’accès vient d’être accordé.
  }

  let after = await Location.getForegroundPermissionsAsync();
  if (after.status !== 'granted') {
    await delay(400);
    after = await Location.getForegroundPermissionsAsync();
  }
  return { granted: after.status === 'granted', justGranted: true };
}

async function readPosition(justGranted: boolean) {
  try {
    return await Location.getCurrentPositionAsync(POSITION);
  } catch (error) {
    if (!justGranted) throw positionError(error);
    await delay(400);
    try {
      return await Location.getCurrentPositionAsync(POSITION);
    } catch (retryError) {
      throw positionError(retryError);
    }
  }
}

function positionError(error: unknown) {
  if (error instanceof Error && error.message.startsWith('La ')) return error;
  return new Error('La position est indisponible. Vous pouvez choisir l’aéroport à la main.');
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
