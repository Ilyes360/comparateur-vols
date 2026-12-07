import { formatMinutes as formatMinutesValue, validateSearch as validateSearchValue } from '../../shared/contract.mjs';

export type TravelClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';

export type FlightSearch = {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  travelClass: TravelClass;
};

export type Validation =
  | { ok: true; search: FlightSearch }
  | { ok: false; message: string };

export type FlightSegment = {
  from: string;
  to: string;
  departureAt: string;
  arrivalAt: string;
  carrierCode: string;
  carrierName: string;
  flightNumber: string;
  durationMinutes: number;
};

export type FlightItinerary = {
  durationMinutes: number;
  stops: number;
  segments: FlightSegment[];
};

export type FlightOffer = {
  id: string;
  price: number;
  currency: string;
  airlineName: string;
  outbound: FlightItinerary;
  inbound?: FlightItinerary;
  bookingUrl?: string;
};

export type PriceSource = 'google-flights' | 'demonstration' | 'amadeus-test' | 'amadeus';

export type FlightSearchResponse = {
  source: PriceSource;
  offers: FlightOffer[];
};

export function validateSearch(input: Record<string, unknown>): Validation {
  return validateSearchValue(input) as Validation;
}

export function formatMinutes(minutes: number): string {
  return formatMinutesValue(minutes) as string;
}
