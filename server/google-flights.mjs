import { AIRLINE_NAMES } from './vendor/fli-js/lib/models/airline.js';
import { SeatType, TripType } from './vendor/fli-js/lib/models/google-flights/base.js';
import { FlightSearchFilters, FlightSegment, MaxStops, SearchFlights, SortBy } from './vendor/fli-js/lib/index.js';

const SEAT = {
  ECONOMY: SeatType.ECONOMY,
  PREMIUM_ECONOMY: SeatType.PREMIUM_ECONOMY,
  BUSINESS: SeatType.BUSINESS,
  FIRST: SeatType.FIRST,
};

const cache = new Map();
const CACHE_MS = 5 * 60 * 1000;

function wallClock(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:00`;
}

function toSegment(leg) {
  const code = String(leg.airline ?? '').replace(/^_/, '');
  return {
    from: String(leg.departure_airport ?? ''),
    to: String(leg.arrival_airport ?? ''),
    departureAt: wallClock(leg.departure_datetime),
    arrivalAt: wallClock(leg.arrival_datetime),
    carrierCode: code,
    carrierName: AIRLINE_NAMES[code] ?? code,
    flightNumber: `${code} ${leg.flight_number ?? ''}`.trim(),
    durationMinutes: Math.max(0, Math.round(Number(leg.duration) || 0)),
  };
}

function toItinerary(result) {
  const segments = (result?.legs ?? []).map(toSegment).filter((segment) => segment.from && segment.to && segment.departureAt);
  if (segments.length === 0) return null;
  return {
    durationMinutes: Math.max(0, Math.round(Number(result.duration) || 0)) || segments.reduce((sum, segment) => sum + segment.durationMinutes, 0),
    stops: Math.max(0, segments.length - 1),
    segments,
  };
}

function airlineName(itineraries) {
  const names = new Set();
  for (const itinerary of itineraries) {
    for (const segment of itinerary.segments) names.add(segment.carrierName);
  }
  if (names.size === 1) return [...names][0];
  return 'Plusieurs compagnies';
}

function comboPrice(parts) {
  for (let index = parts.length - 1; index >= 0; index -= 1) {
    const price = Number(parts[index]?.price);
    if (Number.isFinite(price)) return price;
  }
  return null;
}

function offerId(itineraries) {
  return itineraries
    .flatMap((itinerary) => itinerary.segments.map((segment) => `${segment.flightNumber.replace(/\s+/g, '')}-${segment.departureAt}`))
    .join('_');
}

export function mapFlightResults(results, buildBookingUrl) {
  const rows = Array.isArray(results) ? results : [];
  const offers = [];
  for (const row of rows) {
    const parts = Array.isArray(row) ? row : [row];
    const outbound = toItinerary(parts[0]);
    const inbound = parts[1] ? toItinerary(parts[1]) : null;
    const price = comboPrice(parts);
    if (!outbound || price == null) continue;
    const itineraries = inbound ? [outbound, inbound] : [outbound];
    offers.push({
      id: offerId(itineraries),
      price,
      currency: parts[parts.length - 1]?.currency || parts[0]?.currency || 'EUR',
      airlineName: airlineName(itineraries),
      outbound,
      ...(inbound ? { inbound } : {}),
      bookingUrl: buildBookingUrl(parts.length > 1 ? parts : parts[0]),
    });
    if (offers.length >= 20) break;
  }
  return offers;
}

export async function searchGoogleFlights(search) {
  const key = JSON.stringify(search);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.offers;

  const roundTrip = Boolean(search.returnDate);
  const client = new SearchFlights();
  const filters = new FlightSearchFilters({
    trip_type: roundTrip ? TripType.ROUND_TRIP : TripType.ONE_WAY,
    passenger_info: {
      adults: search.adults,
      children: 0,
      infants_in_seat: 0,
      infants_on_lap: 0,
    },
    flight_segments: [
      new FlightSegment({
        departure_airport: [[[search.origin, 0]]],
        arrival_airport: [[[search.destination, 0]]],
        travel_date: search.departureDate,
      }),
      ...(roundTrip
        ? [
            new FlightSegment({
              departure_airport: [[[search.destination, 0]]],
              arrival_airport: [[[search.origin, 0]]],
              travel_date: search.returnDate,
            }),
          ]
        : []),
    ],
    seat_type: SEAT[search.travelClass] ?? SeatType.ECONOMY,
    stops: MaxStops.ANY,
    sort_by: SortBy.CHEAPEST,
  });

  let results;
  try {
    results = await client.search(filters, {
      currency: 'EUR',
      language: 'fr',
      country: 'FR',
      topN: roundTrip ? 4 : undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new Error(message || 'Google Flights n’a pas renvoyé d’offres.');
  }

  const offers = mapFlightResults(results, (itinerary) =>
    client.buildFlightBookingUrl(itinerary, {
      currency: 'EUR',
      language: 'fr',
      country: 'FR',
      seatType: SEAT[search.travelClass] ?? SeatType.ECONOMY,
      passengerInfo: { adults: search.adults, children: 0, infants_in_seat: 0, infants_on_lap: 0 },
    }),
  );

  cache.set(key, { offers, expiresAt: Date.now() + CACHE_MS });
  return offers;
}
