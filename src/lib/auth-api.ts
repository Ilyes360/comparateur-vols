import type { FlightSearch } from '@/domain/contract';
import { apiOrigin } from '@/lib/api-origin';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type PriceAlert = FlightSearch & {
  id: string;
  createdAt: string;
};

type Options = {
  method?: string;
  token?: string;
  body?: unknown;
  keepalive?: boolean;
};

async function request(path: string, options: Options = {}) {
  let response: Response;
  try {
    response = await fetch(`${apiOrigin()}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('Le serveur est injoignable. Lancez npm run server dans un autre terminal.', 0);
  }

  if (response.status === 204) return null;
  const payload = (await response.json().catch(() => null)) as { message?: string } | null;
  if (!response.ok) {
    throw new ApiError(payload?.message || 'La requête a échoué.', response.status);
  }
  return payload;
}

type SessionPayload = { token?: string; email?: string; name?: string };

function readSession(payload: SessionPayload | null) {
  if (!payload?.token || !payload.email) throw new ApiError('La réponse du serveur est illisible.', 200);
  return { token: payload.token, email: payload.email, name: payload.name?.trim() ?? '' };
}

export async function registerAccount(name: string, email: string, password: string) {
  const payload = (await request('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
  })) as SessionPayload | null;
  return readSession(payload);
}

export async function loginAccount(email: string, password: string) {
  const payload = (await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  })) as SessionPayload | null;
  return readSession(payload);
}

export async function logoutAccount(token: string) {
  await request('/api/auth/logout', { method: 'POST', token });
}

export async function fetchMe(token: string) {
  const payload = (await request('/api/auth/me', { token })) as { email?: string; name?: string } | null;
  if (!payload?.email) throw new ApiError('La réponse du serveur est illisible.', 200);
  return { email: payload.email, name: payload.name?.trim() ?? '' };
}

export async function updateAccount(
  token: string,
  input: { name: string; email: string; currentPassword: string; newPassword: string },
) {
  const payload = (await request('/api/auth/account', { method: 'PATCH', token, body: input })) as {
    email?: string;
    name?: string;
  } | null;
  if (!payload?.email) throw new ApiError('La réponse du serveur est illisible.', 200);
  return { email: payload.email, name: payload.name?.trim() ?? '' };
}

export async function deleteAccount(token: string) {
  await request('/api/auth/account', { method: 'DELETE', token });
}

export async function listAlerts(token: string) {
  const payload = (await request('/api/alerts', { token })) as { alerts?: PriceAlert[] } | null;
  if (!payload || !Array.isArray(payload.alerts)) {
    throw new ApiError('La réponse du serveur est illisible.', 200);
  }
  return payload.alerts;
}

export async function createAlert(token: string, search: FlightSearch) {
  const payload = (await request('/api/alerts', { method: 'POST', token, body: search })) as {
    alert?: PriceAlert;
  } | null;
  if (!payload?.alert?.id) throw new ApiError('La réponse du serveur est illisible.', 200);
  return payload.alert;
}

export async function deleteAlert(token: string, id: string) {
  await request(`/api/alerts/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}
