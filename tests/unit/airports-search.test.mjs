import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { AIRPORT_COORDINATES } from '../../shared/nearest.mjs';
import { searchAirports } from '../../shared/airports-search.mjs';

const SAMPLE = [
  { code: 'BSL', city: 'Bâle-Mulhouse', name: 'EuroAirport', country: 'France' },
  { code: 'HAH', city: 'Moroni', name: 'Prince Saïd Ibrahim', country: 'Comores' },
  { code: 'BES', city: 'Brest', name: 'Bretagne', country: 'France' },
];

test('la recherche ignore les accents et accepte le code', () => {
  assert.equal(searchAirports(SAMPLE, 'bale').length, 1);
  assert.equal(searchAirports(SAMPLE, 'HAH')[0].city, 'Moroni');
  assert.equal(searchAirports(SAMPLE, 'zzzz').length, 0);
  assert.equal(searchAirports(SAMPLE, '  ').length, SAMPLE.length);
});

test('chaque aéroport proposé a des coordonnées, sans code en double', () => {
  const source = readFileSync(fileURLToPath(new URL('../../src/data/airports.ts', import.meta.url)), 'utf8');
  const codes = [...source.matchAll(/code: '([A-Z]{3})'/g)].map((match) => match[1]);
  assert.equal(new Set(codes).size, codes.length);
  const missing = codes.filter((code) => !(code in AIRPORT_COORDINATES));
  assert.deepEqual(missing, []);
  assert.match(source, /code: 'HAH', city: 'Moroni'/);
  assert.match(source, /code: 'BES', city: 'Brest'/);
});
