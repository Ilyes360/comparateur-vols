import assert from 'node:assert/strict';
import test from 'node:test';

import {
  permissionAfterPrompt,
  positionFailureMessage,
  shouldRetryPositionRead,
} from '../../shared/location-access.mjs';

test('une autorisation toute fraîche relance la lecture sans afficher le premier échec', () => {
  assert.deepEqual(permissionAfterPrompt({ asked: 'granted', askedFailed: false, after: 'denied', poll: 0 }), {
    granted: true,
    justGranted: true,
    pollAgain: false,
  });
  assert.deepEqual(permissionAfterPrompt({ asked: 'denied', askedFailed: true, after: 'denied', poll: 0 }), {
    granted: false,
    justGranted: true,
    pollAgain: true,
  });
  assert.deepEqual(permissionAfterPrompt({ asked: 'denied', askedFailed: true, after: 'granted', poll: 1 }), {
    granted: true,
    justGranted: true,
    pollAgain: false,
  });
  assert.equal(shouldRetryPositionRead(1), true);
  assert.equal(shouldRetryPositionRead(2), true);
});

test('un refus confirmé et un dernier échec de position s’affichent', () => {
  assert.deepEqual(permissionAfterPrompt({ asked: 'denied', askedFailed: false, after: 'denied', poll: 4 }), {
    granted: false,
    justGranted: true,
    pollAgain: false,
  });
  assert.equal(shouldRetryPositionRead(3), false);
  assert.equal(
    positionFailureMessage('Current location is unavailable'),
    'La position est indisponible. Vous pouvez choisir l’aéroport à la main.',
  );
  assert.equal(
    positionFailureMessage('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.'),
    'La localisation est refusée. Vous pouvez choisir l’aéroport à la main.',
  );
});
