import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createDemonstrationOffers,
  formatMinutes,
  normalizeAmadeus,
  parseIsoDuration,
  validateSearch,
} from '../../shared/contract.mjs';

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

test('parse une durée ISO 8601', () => {
  assert.equal(parseIsoDuration('PT8H30M'), 510);
  assert.equal(parseIsoDuration('PT2H'), 120);
  assert.equal(parseIsoDuration('P1DT1H'), 1500);
  assert.equal(parseIsoDuration(''), 0);
});

test('formate les minutes en français', () => {
  assert.equal(formatMinutes(45), '45 min');
  assert.equal(formatMinutes(120), '2 h');
  assert.equal(formatMinutes(510), '8 h 30');
});

test('refuse un trajet invalide', () => {
  const sameAirport = validateSearch({
    origin: 'CDG',
    destination: 'cdg',
    departureDate: futureDate(10),
    adults: 1,
    travelClass: 'ECONOMY',
  });
  assert.equal(sameAirport.ok, false);

  const past = validateSearch({
    origin: 'CDG',
    destination: 'JFK',
    departureDate: '2020-01-01',
    adults: 1,
    travelClass: 'ECONOMY',
  });
  assert.equal(past.ok, false);
});

test('accepte un aller-retour et produit des offres comparables', () => {
  const departureDate = futureDate(21);
  const returnDate = futureDate(28);
  const validation = validateSearch({
    origin: 'cdg',
    destination: 'jfk',
    departureDate,
    returnDate,
    adults: '2',
    travelClass: 'ECONOMY',
  });
  assert.equal(validation.ok, true);
  if (!validation.ok) return;

  const offers = createDemonstrationOffers(validation.search);
  assert.equal(offers.length, 5);
  assert.ok(offers.some((offer) => offer.outbound.stops === 0));
  assert.ok(offers.some((offer) => offer.outbound.stops > 0));
  for (const offer of offers) {
    assert.ok(offer.price >= 49);
    assert.equal(offer.currency, 'EUR');
    assert.ok(offer.inbound);
    assert.equal(offer.inbound.segments.at(-1).to, 'CDG');
  }
});

test('normalise une réponse Amadeus', () => {
  const offers = normalizeAmadeus({
    data: [
      {
        id: '1',
        price: { grandTotal: '350.40', currency: 'EUR' },
        itineraries: [
          {
            duration: 'PT8H25M',
            segments: [
              {
                departure: { iataCode: 'CDG', at: '2026-07-01T10:20:00' },
                arrival: { iataCode: 'JFK', at: '2026-07-01T12:45:00' },
                carrierCode: 'AF',
                number: '22',
                duration: 'PT8H25M',
              },
            ],
          },
        ],
      },
    ],
    dictionaries: { carriers: { AF: 'AIR FRANCE' } },
  });

  assert.equal(offers.length, 1);
  assert.equal(offers[0].id, '1');
  assert.equal(offers[0].price, 350.4);
  assert.equal(offers[0].airlineName, 'AIR FRANCE');
  assert.equal(offers[0].outbound.stops, 0);
  assert.equal(offers[0].outbound.segments[0].flightNumber, 'AF 22');
  assert.equal(offers[0].inbound, undefined);
});
