const TEST_HOST = 'https://test.api.amadeus.com';
const PRODUCTION_HOST = 'https://api.amadeus.com';

let tokenCache = { value: '', expiresAt: 0 };

export function amadeusConfigured() {
  return Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
}

export function amadeusSource() {
  return process.env.AMADEUS_HOST === 'production' ? 'amadeus' : 'amadeus-test';
}

function host() {
  return process.env.AMADEUS_HOST === 'production' ? PRODUCTION_HOST : TEST_HOST;
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

async function fetchToken(force = false) {
  if (!force && tokenCache.value && tokenCache.expiresAt > Date.now() + 15_000) {
    return tokenCache.value;
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: process.env.AMADEUS_CLIENT_ID ?? '',
    client_secret: process.env.AMADEUS_CLIENT_SECRET ?? '',
  });
  const response = await fetch(`${host()}/v1/security/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const payload = await readJson(response);
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error_description || 'Amadeus a refusé l’authentification.');
  }

  tokenCache = {
    value: payload.access_token,
    expiresAt: Date.now() + Number(payload.expires_in ?? 0) * 1000,
  };
  return tokenCache.value;
}

export async function searchAmadeus(search) {
  const params = new URLSearchParams({
    originLocationCode: search.origin,
    destinationLocationCode: search.destination,
    departureDate: search.departureDate,
    adults: String(search.adults),
    currencyCode: 'EUR',
    max: '20',
    travelClass: search.travelClass,
  });
  if (search.returnDate) params.set('returnDate', search.returnDate);

  const run = (token) =>
    fetch(`${host()}/v2/shopping/flight-offers?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

  let response = await run(await fetchToken());
  if (response.status === 401) response = await run(await fetchToken(true));

  const payload = await readJson(response);
  if (!response.ok) {
    const detail = payload.errors?.[0]?.detail || payload.errors?.[0]?.title;
    throw new Error(detail || 'Amadeus n’a pas pu renvoyer d’offres.');
  }
  return payload;
}
