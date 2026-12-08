import assert from 'node:assert/strict';
import test from 'node:test';

import { nearestAirport } from '../../shared/nearest.mjs';

test('choisit l’aéroport le plus proche des coordonnées', () => {
  assert.equal(nearestAirport(49.0097, 2.5479), 'CDG');
  assert.equal(nearestAirport(40.6413, -73.7781), 'JFK');
  assert.equal(nearestAirport(45.7256, 5.0811), 'LYS');
});

test('refuse des coordonnées inutilisables', () => {
  assert.equal(nearestAirport(Number.NaN, 2), null);
  assert.equal(nearestAirport(48.8, Number.POSITIVE_INFINITY), null);
});

test('départage deux aéroports voisins', () => {
  assert.equal(nearestAirport(48.7233, 2.3794), 'ORY');
  assert.notEqual(nearestAirport(49.0097, 2.5479), 'ORY');
});
