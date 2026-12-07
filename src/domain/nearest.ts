import { nearestAirport as nearestAirportValue } from '../../shared/nearest.mjs';

export function nearestAirport(latitude: number, longitude: number): string | null {
  const code = nearestAirportValue(latitude, longitude);
  return typeof code === 'string' ? code : null;
}
