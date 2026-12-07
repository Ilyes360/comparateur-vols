import type { FlightSearch, FlightSearchResponse } from '@/domain/contract';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';

export async function fetchFlights(search: FlightSearch): Promise<FlightSearchResponse> {
  const params = new URLSearchParams({
    origin: search.origin,
    destination: search.destination,
    departureDate: search.departureDate,
    adults: String(search.adults),
    travelClass: search.travelClass,
  });
  if (search.returnDate) params.set('returnDate', search.returnDate);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/flights?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new Error('Le serveur de recherche est injoignable. Lancez npm run server dans un autre terminal.');
  }

  const body = (await response.json().catch(() => null)) as { message?: string } | FlightSearchResponse | null;
  if (!response.ok) {
    const message = body && 'message' in body ? body.message : undefined;
    throw new Error(message || 'La recherche a échoué.');
  }
  if (!body || !('offers' in body) || !Array.isArray(body.offers)) {
    throw new Error('La réponse du serveur est illisible.');
  }
  return body;
}
