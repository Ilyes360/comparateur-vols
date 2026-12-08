import assert from 'node:assert/strict';
import test from 'node:test';

import { ipv4FromUri, resolveApiOrigin } from '../../shared/api-origin.mjs';

test('extrait l’adresse IPv4 annoncée par Expo', () => {
  assert.equal(ipv4FromUri('exp://10.92.6.105:8081'), '10.92.6.105');
  assert.equal(ipv4FromUri('http://localhost:8081'), null);
});

test('un téléphone ignore localhost et reprend l’hôte Expo', () => {
  assert.equal(
    resolveApiOrigin({ configured: 'http://localhost:8787', platform: 'android', host: '10.92.6.105' }),
    'http://10.92.6.105:8787',
  );
  assert.equal(
    resolveApiOrigin({ configured: 'http://192.168.1.20:8787', platform: 'android', host: '10.0.0.2' }),
    'http://192.168.1.20:8787',
  );
  assert.equal(resolveApiOrigin({ platform: 'web', host: '10.92.6.105' }), 'http://localhost:8787');
  assert.equal(resolveApiOrigin({ platform: 'ios', host: null }), 'http://localhost:8787');
});
