import assert from 'node:assert/strict';
import test from 'node:test';

import {
  IDLE_MS,
  externalPageTimedOut,
  shouldEndSessionForIdle,
  shouldEndSessionOnLeave,
  trackExternalPage,
} from '../../shared/session-policy.mjs';

test('la session se termine quand l’application passe en arrière-plan', () => {
  assert.equal(IDLE_MS, 180_000);
  assert.equal(shouldEndSessionOnLeave('background', false), true);
  assert.equal(shouldEndSessionOnLeave('active', false), false);
  assert.equal(shouldEndSessionOnLeave('inactive', false), false);
  assert.equal(shouldEndSessionOnLeave('background', true), false);
});

test('un lien externe et le délai d’inactivité ne ferment pas la session tant que la page est ouverte', () => {
  assert.equal(shouldEndSessionForIdle(true), false);
  assert.equal(shouldEndSessionForIdle(false), true);

  const opened = trackExternalPage(false, 'background');
  assert.equal(opened.sawLeave, true);
  assert.equal(opened.release, false);
  const returned = trackExternalPage(opened.sawLeave, 'active');
  assert.equal(returned.release, true);
  assert.equal(externalPageTimedOut(false, 'active'), true);
  assert.equal(externalPageTimedOut(true, 'active'), false);
});
