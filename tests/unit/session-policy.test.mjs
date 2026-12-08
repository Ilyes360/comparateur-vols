import assert from 'node:assert/strict';
import test from 'node:test';

import { IDLE_MS, shouldEndSessionOnLeave } from '../../shared/session-policy.mjs';

test('la session se termine quand l’application passe en arrière-plan', () => {
  assert.equal(IDLE_MS, 180_000);
  assert.equal(shouldEndSessionOnLeave('background', false), true);
  assert.equal(shouldEndSessionOnLeave('active', false), false);
  assert.equal(shouldEndSessionOnLeave('inactive', false), false);
  assert.equal(shouldEndSessionOnLeave('background', true), false);
});
