import assert from 'node:assert/strict';
import test from 'node:test';

import {
  positionFailureMessage,
  resolveForegroundAccess,
  shouldRetryPositionRead,
} from '../../shared/location-access.mjs';

test('une autorisation toute fraîche relance la lecture sans afficher le premier échec', () => {
  assert.deepEqual(resolveForegroundAccess({ before: 'granted', asked: '', askedFailed: false, after: 'granted' }), {
    granted: true,
    justGranted: false,
  });
  assert.equal(shouldRetryPositionRead(false), false);

  assert.deepEqual(
    resolveForegroundAccess({ before: 'undetermined', asked: 'granted', askedFailed: false, after: 'denied' }),
    { granted: true, justGranted: true },
  );
  assert.deepEqual(
    resolveForegroundAccess({ before: 'undetermined', asked: 'denied', askedFailed: true, after: 'granted' }),
    { granted: true, justGranted: true },
  );
  assert.equal(shouldRetryPositionRead(true), true);
});

test('un refus confirmé et un second échec de position s’affichent', () => {
  assert.deepEqual(
    resolveForegroundAccess({ before: 'undetermined', asked: 'denied', askedFailed: false, after: 'denied' }),
    { granted: false, justGranted: true },
  );
  assert.equal(
    positionFailureMessage('Current location is unavailable'),
    'La position est indisponible. Vous pouvez choisir l’aéroport à la main.',
  );
  assert.equal(
    positionFailureMessage('La localisation est refusée. Vous pouvez choisir l’aéroport à la main.'),
    'La localisation est refusée. Vous pouvez choisir l’aéroport à la main.',
  );
});
