import * as Location from 'expo-location';

import { nearestAirport } from '@/domain/nearest';
import { holdSession, releaseSessionHoldWhenActive } from '@/lib/session-hold';
import {
  positionFailureMessage,
  resolveForegroundAccess,
  shouldRetryPositionRead,
} from '../../shared/location-access.mjs';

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
  if (before.status === 'granted') {
    return resolveForegroundAccess({ before: 'granted', asked: '', askedFailed: false, after: 'granted' });
  }

  let asked = '';
  let askedFailed = false;
  try {
    const requested = await Location.requestForegroundPermissionsAsync();
    asked = requested.status;
  } catch {
    askedFailed = true;
  }

  const immediate = resolveForegroundAccess({ before: before.status, asked, askedFailed, after: 'denied' });
  if (immediate.granted) return immediate;

  let after = await Location.getForegroundPermissionsAsync();
  if (after.status !== 'granted') {
    await delay(400);
    after = await Location.getForegroundPermissionsAsync();
  }
  return resolveForegroundAccess({ before: before.status, asked, askedFailed, after: after.status });
}

async function readPosition(justGranted: boolean) {
  try {
    return await Location.getCurrentPositionAsync(POSITION);
  } catch (error) {
    if (!shouldRetryPositionRead(justGranted)) throw positionError(error);
    await delay(400);
    try {
      return await Location.getCurrentPositionAsync(POSITION);
    } catch (retryError) {
      throw positionError(retryError);
    }
  }
}

function positionError(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  return new Error(positionFailureMessage(message));
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
