import * as Location from 'expo-location';
import { AppState, Platform } from 'react-native';

import { nearestAirport } from '@/domain/nearest';
import { holdSession, releaseSessionHoldWhenActive } from '@/lib/session-hold';
import {
  permissionAfterPrompt,
  positionFailureMessage,
  shouldRetryPositionRead,
} from '../../shared/location-access.mjs';

const READ_TIMEOUT_MS = 8000;
const RETURN_TIMEOUT_MS = 45000;

export async function closestAirportCode() {
  holdSession();
  try {
    const access = await ensureForegroundPermission();
    if (!access.granted) {
      throw new Error('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.');
    }
    await enableLocationServices();
    const position = await readPosition();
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

  let asked = '';
  let askedFailed = false;
  try {
    const requested = await Location.requestForegroundPermissionsAsync();
    asked = requested.status;
  } catch {
    askedFailed = true;
  }

  await waitUntilActive();

  let after = asked;
  let poll = 0;
  let decision = permissionAfterPrompt({ asked, askedFailed, after, poll });
  while (decision.pollAgain) {
    await delay(500);
    await waitUntilActive();
    poll += 1;
    const checked = await Location.getForegroundPermissionsAsync();
    after = checked.status;
    decision = permissionAfterPrompt({ asked, askedFailed, after, poll });
  }
  return { granted: decision.granted, justGranted: true };
}

async function enableLocationServices() {
  if (Platform.OS !== 'android') return;
  try {
    await Location.enableNetworkProviderAsync();
  } catch {
    // La fenêtre système peut rejeter l’appel avant le retour dans l’application.
  }
  await waitUntilActive();
}

async function readPosition() {
  await waitUntilActive();
  const cached = await readLastKnown();
  if (cached) return cached;

  let failed = 0;
  let lastError: unknown;
  while (true) {
    try {
      return await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low,
          mayShowUserSettingsDialog: false,
        }),
        READ_TIMEOUT_MS,
      );
    } catch (error) {
      lastError = error;
      failed += 1;
      if (!shouldRetryPositionRead(failed)) break;
      await waitUntilActive();
      await delay(800);
    }
  }

  const watched = await watchFirstFix();
  if (watched) return watched;
  throw positionError(lastError);
}

async function readLastKnown() {
  try {
    return await Location.getLastKnownPositionAsync({ maxAge: 15 * 60 * 1000 });
  } catch {
    return null;
  }
}

function watchFirstFix() {
  return new Promise<Location.LocationObject | null>((resolve) => {
    let subscription: Location.LocationSubscription | null = null;
    let settled = false;
    const finish = (value: Location.LocationObject | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subscription?.remove();
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), READ_TIMEOUT_MS);
    Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Low,
        timeInterval: 1000,
        distanceInterval: 0,
        mayShowUserSettingsDialog: false,
      },
      (position) => finish(position),
      () => finish(null),
    )
      .then((next) => {
        subscription = next;
        if (settled) next.remove();
      })
      .catch(() => finish(null));
  });
}

function positionError(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  return new Error(positionFailureMessage(message));
}

function waitUntilActive() {
  if (AppState.currentState === 'active') return Promise.resolve();
  return new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      subscription.remove();
      resolve();
    }, RETURN_TIMEOUT_MS);
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      clearTimeout(timer);
      subscription.remove();
      resolve();
    });
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
