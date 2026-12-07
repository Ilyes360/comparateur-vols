import type { FlightSearch } from '@/domain/contract';

export function bookingUrl(search: FlightSearch) {
  const dates = search.returnDate
    ? `${search.departureDate}/${search.returnDate}`
    : search.departureDate;
  return `https://www.kayak.fr/flights/${search.origin}-${search.destination}/${dates}?sort=price_a`;
}
