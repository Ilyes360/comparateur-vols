import { validateSearch, type FlightSearch, type Validation } from '@/domain/contract';

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function searchFromParams(
  params: Record<string, string | string[] | undefined>,
): Validation {
  return validateSearch({
    origin: readParam(params.origin),
    destination: readParam(params.destination),
    departureDate: readParam(params.departureDate),
    returnDate: readParam(params.returnDate),
    adults: readParam(params.adults),
    travelClass: readParam(params.travelClass),
  });
}

export function searchToParams(search: FlightSearch) {
  return {
    origin: search.origin,
    destination: search.destination,
    departureDate: search.departureDate,
    returnDate: search.returnDate ?? '',
    adults: String(search.adults),
    travelClass: search.travelClass,
  };
}
