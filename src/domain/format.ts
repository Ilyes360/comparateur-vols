import type { FlightItinerary, FlightOffer, TravelClass } from '@/domain/contract';

export function isoDateFromToday(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatIsoDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day));
}

export function formatTime(isoLocal: string) {
  return isoLocal.slice(11, 16);
}

export function dayOffset(start: string, end: string) {
  const startDay = Date.parse(start.slice(0, 10));
  const endDay = Date.parse(end.slice(0, 10));
  if (!Number.isFinite(startDay) || !Number.isFinite(endDay)) return 0;
  return Math.max(0, Math.round((endDay - startDay) / 86400000));
}

export function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${Math.round(amount)} ${currency}`;
  }
}

export function stopsLabel(stops: number) {
  if (stops <= 0) return 'Direct';
  if (stops === 1) return '1 escale';
  return `${stops} escales`;
}

export function totalDuration(offer: FlightOffer) {
  return offer.outbound.durationMinutes + (offer.inbound?.durationMinutes ?? 0);
}

export function itineraryEnds(itinerary: FlightItinerary) {
  const first = itinerary.segments[0];
  const last = itinerary.segments[itinerary.segments.length - 1];
  return { first, last };
}

export const CABIN_OPTIONS: { id: TravelClass; label: string }[] = [
  { id: 'ECONOMY', label: 'Éco' },
  { id: 'PREMIUM_ECONOMY', label: 'Premium' },
  { id: 'BUSINESS', label: 'Affaires' },
  { id: 'FIRST', label: 'Première' },
];

export function cabinLabel(travelClass: TravelClass) {
  switch (travelClass) {
    case 'ECONOMY':
      return 'Économique';
    case 'PREMIUM_ECONOMY':
      return 'Premium économie';
    case 'BUSINESS':
      return 'Affaires';
    case 'FIRST':
      return 'Première';
  }
}

export function passengerLabel(adults: number) {
  return adults > 1 ? `${adults} adultes` : '1 adulte';
}

export function sourceNote(source: 'google-flights' | 'demonstration' | 'amadeus-test' | 'amadeus') {
  switch (source) {
    case 'google-flights':
      return 'Prix Google Flights au moment de la recherche. Le bouton ouvre cette offre.';
    case 'demonstration':
      return 'Prix de démonstration, générés pour ce trajet.';
    case 'amadeus-test':
      return 'Offres de l’environnement de test Amadeus. Ce ne sont pas les prix du marché en direct.';
    case 'amadeus':
      return 'Prix indicatifs Amadeus. La réservation se fait chez le vendeur.';
  }
}
