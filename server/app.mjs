import { createServer } from 'node:http';

import { createAccountService } from './accounts.mjs';
import { searchGoogleFlights } from './google-flights.mjs';
import { validateSearch } from '../shared/contract.mjs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
};

function send(response, status, body) {
  if (status === 204) {
    response.writeHead(status, CORS);
    response.end();
    return;
  }
  response.writeHead(status, {
    ...CORS,
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(body));
}

function tokenFrom(request) {
  const header = request.headers.authorization ?? '';
  const match = /^Bearer\s+(\S+)/i.exec(Array.isArray(header) ? header[0] : header);
  return match?.[1] ?? '';
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size > 65_536) {
        reject(Object.assign(new Error('Corps trop volumineux.'), { status: 413 }));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Le corps de la requête n’est pas du JSON.'), { status: 400 }));
      }
    });
    request.on('error', reject);
  });
}

async function liveFlights(query) {
  const validation = validateSearch(query);
  if (!validation.ok) return { status: 400, body: { message: validation.message } };

  try {
    const offers = await searchGoogleFlights(validation.search);
    return { status: 200, body: { source: 'google-flights', offers } };
  } catch (error) {
    return {
      status: 502,
      body: { message: error instanceof Error ? error.message : 'Google Flights n’a pas renvoyé d’offres.' },
    };
  }
}

function finish(response, result) {
  if (result.status === 204) {
    send(response, 204);
    return;
  }
  const body = result.ok === false ? { message: result.message } : { ...result };
  delete body.ok;
  delete body.status;
  send(response, result.status, body);
}

export function createApiServer({ service = createAccountService(), flights = liveFlights } = {}) {
  return createServer(async (request, response) => {
    if (request.method === 'OPTIONS') {
      send(response, 204);
      return;
    }

    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    const token = tokenFrom(request);

    try {
      if (url.pathname === '/health' && request.method === 'GET') {
        send(response, 200, { ok: true, source: 'google-flights' });
        return;
      }

      if (url.pathname === '/api/flights' && request.method === 'GET') {
        const result = await flights(Object.fromEntries(url.searchParams));
        send(response, result.status, result.body);
        return;
      }

      if (url.pathname === '/api/auth/register' && request.method === 'POST') {
        finish(response, service.register(await readJson(request)));
        return;
      }

      if (url.pathname === '/api/auth/login' && request.method === 'POST') {
        finish(response, service.login(await readJson(request)));
        return;
      }

      if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
        finish(response, service.logout(token));
        return;
      }

      if (url.pathname === '/api/auth/me' && request.method === 'GET') {
        finish(response, service.me(token));
        return;
      }

      if (url.pathname === '/api/auth/account' && request.method === 'PATCH') {
        finish(response, service.updateAccount(token, await readJson(request)));
        return;
      }

      if (url.pathname === '/api/auth/account' && request.method === 'DELETE') {
        finish(response, service.deleteAccount(token));
        return;
      }

      if (url.pathname === '/api/alerts' && request.method === 'GET') {
        finish(response, service.listAlerts(token));
        return;
      }

      if (url.pathname === '/api/alerts' && request.method === 'POST') {
        finish(response, service.createAlert(token, await readJson(request), validateSearch));
        return;
      }

      const alertMatch = /^\/api\/alerts\/([^/]+)$/.exec(url.pathname);
      if (alertMatch && request.method === 'DELETE') {
        finish(response, service.deleteAlert(token, decodeURIComponent(alertMatch[1])));
        return;
      }

      send(response, 404, { message: 'Introuvable.' });
    } catch (error) {
      const status = error && typeof error.status === 'number' ? error.status : 500;
      const message = status === 500 ? 'La requête a échoué.' : error.message;
      send(response, status, { message });
    }
  });
}
