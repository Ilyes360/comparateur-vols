import assert from 'node:assert/strict';
import test from 'node:test';

import { mapFlightResults } from '../../server/google-flights.mjs';

function leg(airline, number, from, to, departure, arrival) {
  return {
    airline,
    flight_number: number,
    departure_airport: from,
    arrival_airport: to,
    departure_datetime: new Date(departure),
    arrival_datetime: new Date(arrival),
    duration: 90,
  };
}

function roundTrip() {
  return [
    {
      price: 716,
      currency: 'EUR',
      duration: 1510,
      stops: 1,
      legs: [
        leg('DL', '225', 'CDG', 'BOS', '2026-12-28T11:15:00Z', '2026-12-28T13:20:00Z'),
        leg('DL', '2566', 'BOS', 'JFK', '2026-12-29T05:00:00Z', '2026-12-29T06:25:00Z'),
      ],
    },
    {
      price: 767,
      currency: 'EUR',
      duration: 1145,
      stops: 1,
      legs: [
        leg('DL', '5765', 'JFK', 'BOS', '2027-01-04T05:00:00Z', '2027-01-04T06:32:00Z'),
        leg('AF', '61', 'BOS', 'CDG', '2027-01-04T17:20:00Z', '2027-01-05T06:05:00Z'),
      ],
    },
  ];
}

test('une offre reprend les vols et le lien de cet itinéraire', () => {
  const seen = [];
  const offers = mapFlightResults([roundTrip()], (itinerary) => {
    seen.push(itinerary);
    return 'https://www.google.com/travel/flights/booking?tfs=offre-1';
  });

  assert.equal(offers.length, 1);
  assert.equal(offers[0].price, 767);
  assert.equal(offers[0].currency, 'EUR');
  assert.equal(offers[0].airlineName, 'Plusieurs compagnies');
  assert.deepEqual(
    offers[0].outbound.segments.map((segment) => segment.flightNumber),
    ['DL 225', 'DL 2566'],
  );
  assert.equal(offers[0].outbound.segments[1].departureAt, '2026-12-29T05:00:00');
  assert.equal(offers[0].inbound.segments[1].flightNumber, 'AF 61');
  assert.equal(offers[0].inbound.segments[1].to, 'CDG');
  assert.equal(offers[0].bookingUrl, 'https://www.google.com/travel/flights/booking?tfs=offre-1');
  assert.equal(seen.length, 1);
  assert.equal(seen[0].length, 2);
});

test('un aller simple n’a pas de retour et ignore une ligne incomplète', () => {
  const offers = mapFlightResults(
    [
      {
        price: 570,
        currency: 'EUR',
        duration: 490,
        stops: 1,
        legs: [
          leg('TK', '1822', 'CDG', 'IST', '2026-12-28T10:15:00Z', '2026-12-28T15:00:00Z'),
          leg('TK', '11', 'IST', 'JFK', '2026-12-28T18:30:00Z', '2026-12-28T21:15:00Z'),
        ],
      },
      { price: 400, currency: 'EUR', legs: [] },
      { legs: [leg('AF', '1', 'CDG', 'JFK', '2026-12-28T08:00:00Z', '2026-12-28T10:00:00Z')] },
    ],
    () => 'https://www.google.com/travel/flights/booking?tfs=simple',
  );

  assert.equal(offers.length, 1);
  assert.equal(offers[0].price, 570);
  assert.equal(offers[0].airlineName, 'Turkish Airlines');
  assert.equal(offers[0].inbound, undefined);
  assert.equal(offers[0].outbound.stops, 1);
  assert.equal(offers[0].id, 'TK1822-2026-12-28T10:15:00_TK11-2026-12-28T18:30:00');
});

test('au plus vingt offres sont gardées', () => {
  const row = {
    price: 100,
    currency: 'EUR',
    duration: 60,
    stops: 0,
    legs: [leg('AF', '22', 'CDG', 'JFK', '2026-12-28T10:00:00Z', '2026-12-28T12:00:00Z')],
  };
  const offers = mapFlightResults(Array.from({ length: 25 }, () => row), () => 'https://exemple.test/offre');
  assert.equal(offers.length, 20);
});
