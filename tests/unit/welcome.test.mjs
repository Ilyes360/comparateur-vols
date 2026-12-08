import assert from 'node:assert/strict';
import test from 'node:test';

import { welcomeMessage } from '../../shared/welcome.mjs';

test('le message de bienvenue reprend le nom choisi', () => {
  assert.equal(welcomeMessage('Ilyes'), 'Bienvenue, Ilyes');
  assert.equal(welcomeMessage('  Léa  '), 'Bienvenue, Léa');
  assert.equal(welcomeMessage(''), 'Bienvenue');
  assert.equal(welcomeMessage('   '), 'Bienvenue');
});
