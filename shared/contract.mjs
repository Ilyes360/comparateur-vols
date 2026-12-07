const TRAVEL_CLASSES = new Set(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']);
const IATA = /^[A-Z]{3}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const AIRLINES = [
  { code: 'AF', name: 'Air France' },
  { code: 'KL', name: 'KLM' },
  { code: 'LH', name: 'Lufthansa' },
  { code: 'BA', name: 'British Airways' },
  { code: 'IB', name: 'Iberia' },
  { code: 'EK', name: 'Emirates' },
  { code: 'TK', name: 'Turkish Airlines' },
  { code: 'TO', name: 'Transavia' },
];

const HUBS = ['AMS', 'FRA', 'LHR', 'MAD', 'IST', 'DOH', 'MUC', 'LIS'];

const CABIN_FACTOR = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.55,
  BUSINESS: 2.7,
  FIRST: 4.1,
};

export function parseIsoDuration(value) {
  const match = /P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(value ?? '');
  if (!match) return 0;
  const days = Number(match[1] ?? 0);
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  return days * 24 * 60 + hours * 60 + minutes;
}

export function formatMinutes(minutes) {
  const safe = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${String(rest).padStart(2, '0')}`;
}

export function minutesBetween(start, end) {
  if (!start || !end) return 0;
  const stamp = (value) => Date.parse(/[zZ]|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`);
  const diff = stamp(end) - stamp(start);
  if (!Number.isFinite(diff)) return 0;
  return Math.max(0, Math.round(diff / 60000));
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isRealDate(value) {
  if (!ISO_DATE.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function todayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function validateSearch(input) {
  const origin = String(input.origin ?? '')
    .trim()
    .toUpperCase();
  const destination = String(input.destination ?? '')
    .trim()
    .toUpperCase();
  const departureDate = String(input.departureDate ?? '').trim();
  const returnRaw = String(input.returnDate ?? '').trim();
  const adults = Number(input.adults ?? 1);
  const travelClass = String(input.travelClass ?? 'ECONOMY');

  if (!IATA.test(origin) || !IATA.test(destination)) {
    return { ok: false, message: 'Choisissez un aéroport de départ et d’arrivée.' };
  }
  if (origin === destination) {
    return { ok: false, message: 'Le départ et l’arrivée doivent être différents.' };
  }
  if (!isRealDate(departureDate)) {
    return { ok: false, message: 'La date de départ doit être au format AAAA-MM-JJ.' };
  }
  if (departureDate < todayIso()) {
    return { ok: false, message: 'La date de départ est déjà passée.' };
  }

  let returnDate;
  if (returnRaw) {
    if (!isRealDate(returnRaw)) {
      return { ok: false, message: 'La date de retour doit être au format AAAA-MM-JJ.' };
    }
    if (returnRaw < departureDate) {
      return { ok: false, message: 'Le retour doit être le même jour ou après le départ.' };
    }
    returnDate = returnRaw;
  }

  if (!Number.isInteger(adults) || adults < 1 || adults > 9) {
    return { ok: false, message: 'Le nombre de passagers doit être compris entre 1 et 9.' };
  }
  if (!TRAVEL_CLASSES.has(travelClass)) {
    return { ok: false, message: 'Cette cabine n’est pas proposée.' };
  }

  return {
    ok: true,
    search: {
      origin,
      destination,
      departureDate,
      ...(returnDate ? { returnDate } : {}),
      adults,
      travelClass,
    },
  };
}

function stamp(date, hour, minute) {
  return `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;
}

function arrivalStamp(departureAt, durationMinutes) {
  const arrival = new Date(Date.parse(`${departureAt}Z`) + durationMinutes * 60000);
  return stamp(arrival.toISOString().slice(0, 10), arrival.getUTCHours(), arrival.getUTCMinutes());
}

function makeSegment(from, to, departureAt, durationMinutes, airline, salt) {
  const arrivalAt = arrivalStamp(departureAt, durationMinutes);
  return {
    from,
    to,
    departureAt,
    arrivalAt,
    carrierCode: airline.code,
    carrierName: airline.name,
    flightNumber: `${airline.code} ${100 + (hashString(`${salt}${from}${to}`) % 800)}`,
    durationMinutes,
  };
}

function asItinerary(segments) {
  const first = segments[0];
  const last = segments[segments.length - 1];
  return {
    durationMinutes: minutesBetween(first.departureAt, last.arrivalAt),
    stops: Math.max(0, segments.length - 1),
    segments,
  };
}

function directItinerary(origin, destination, date, salt, airline) {
  const seed = hashString(`${origin}${destination}${date}${salt}`);
  const carrier = airline ?? AIRLINES[seed % AIRLINES.length];
  const departHour = 6 + (seed % 14);
  const departMinute = (seed % 2) * 30;
  const duration = 75 + ((seed >>> 4) % 700);
  const segment = makeSegment(
    origin,
    destination,
    stamp(date, departHour, departMinute),
    duration,
    carrier,
    salt,
  );
  return asItinerary([segment]);
}

function oneStopItinerary(origin, destination, date, salt, airline) {
  const seed = hashString(`${origin}${destination}${date}${salt}stop`);
  const carrier = airline ?? AIRLINES[(seed + 3) % AIRLINES.length];
  const hubs = HUBS.filter((code) => code !== origin && code !== destination);
  const hub = hubs[seed % hubs.length] ?? 'AMS';
  const departHour = 5 + (seed % 12);
  const firstDuration = 60 + (seed % 180);
  const layover = 50 + ((seed >>> 3) % 130);
  const secondDuration = 70 + ((seed >>> 8) % 420);
  const first = makeSegment(origin, hub, stamp(date, departHour, seed % 2 === 0 ? 0 : 25), firstDuration, carrier, salt);
  const secondDeparture = arrivalStamp(first.arrivalAt, layover);
  const second = makeSegment(hub, destination, secondDeparture, secondDuration, carrier, `${salt}-2`);
  return asItinerary([first, second]);
}

function airlineName(itineraries) {
  const names = new Set();
  for (const itinerary of itineraries) {
    for (const segment of itinerary.segments) names.add(segment.carrierName);
  }
  if (names.size === 1) return [...names][0];
  return 'Plusieurs compagnies';
}

export function createDemonstrationOffers(search) {
  const patterns = [
    { salt: 'matin', stop: false },
    { salt: 'soir', stop: false },
    { salt: 'escale-1', stop: true },
    { salt: 'escale-2', stop: true },
    { salt: 'express', stop: false },
  ];
  const cabin = CABIN_FACTOR[search.travelClass] ?? 1;
  const routeHash = hashString(`${search.origin}-${search.destination}`);
  const base = 70 + (routeHash % 380);

  return patterns.map((pattern, index) => {
    const airline = AIRLINES[hashString(`${search.origin}${search.destination}${pattern.salt}`) % AIRLINES.length];
    const outbound = pattern.stop
      ? oneStopItinerary(search.origin, search.destination, search.departureDate, pattern.salt, airline)
      : directItinerary(search.origin, search.destination, search.departureDate, pattern.salt, airline);
    const inbound = search.returnDate
      ? pattern.stop
        ? oneStopItinerary(search.destination, search.origin, search.returnDate, `${pattern.salt}-retour`, airline)
        : directItinerary(search.destination, search.origin, search.returnDate, `${pattern.salt}-retour`, airline)
      : undefined;
    const itineraries = inbound ? [outbound, inbound] : [outbound];
    const duration = itineraries.reduce((sum, itinerary) => sum + itinerary.durationMinutes, 0);
    const variation = (hashString(pattern.salt) % 90) - 25;
    const stopDiscount = outbound.stops > 0 ? 40 : 0;
    const price = Math.max(49, Math.round((base + duration / 10 + variation - stopDiscount) * cabin * search.adults));

    return {
      id: `demo-${index + 1}`,
      price,
      currency: 'EUR',
      airlineName: airlineName(itineraries),
      outbound,
      ...(inbound ? { inbound } : {}),
    };
  });
}

function normalizeSegment(segment, carriers) {
  const carrierCode = segment.carrierCode ?? '';
  return {
    from: segment.departure?.iataCode ?? '',
    to: segment.arrival?.iataCode ?? '',
    departureAt: segment.departure?.at ?? '',
    arrivalAt: segment.arrival?.at ?? '',
    carrierCode,
    carrierName: carriers[carrierCode] ?? (carrierCode || 'Compagnie'),
    flightNumber: `${carrierCode} ${segment.number ?? ''}`.trim(),
    durationMinutes: parseIsoDuration(segment.duration),
  };
}

function normalizeItinerary(itinerary, carriers) {
  const segments = (itinerary.segments ?? []).map((segment) => normalizeSegment(segment, carriers));
  if (segments.length === 0) return null;
  const first = segments[0];
  const last = segments[segments.length - 1];
  return {
    durationMinutes:
      parseIsoDuration(itinerary.duration) || minutesBetween(first.departureAt, last.arrivalAt),
    stops: Math.max(0, segments.length - 1),
    segments,
  };
}

export function normalizeAmadeus(body) {
  const carriers = body?.dictionaries?.carriers ?? {};
  const offers = Array.isArray(body?.data) ? body.data : [];

  return offers.flatMap((offer) => {
    const itineraries = (offer.itineraries ?? [])
      .map((itinerary) => normalizeItinerary(itinerary, carriers))
      .filter(Boolean);
    const price = Number(offer.price?.grandTotal ?? offer.price?.total);
    if (itineraries.length === 0 || !Number.isFinite(price)) return [];

    return [
      {
        id: String(offer.id),
        price,
        currency: offer.price?.currency ?? 'EUR',
        airlineName: airlineName(itineraries),
        outbound: itineraries[0],
        ...(itineraries[1] ? { inbound: itineraries[1] } : {}),
      },
    ];
  });
}
