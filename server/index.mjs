import { createServer } from 'node:http';

import { amadeusConfigured, amadeusSource, searchAmadeus } from './amadeus.mjs';
import { loadEnvFile } from './env.mjs';
import { createDemonstrationOffers, normalizeAmadeus, validateSearch } from '../shared/contract.mjs';

loadEnvFile();

const port = Number(process.env.PORT ?? 8787);

function send(response, status, body) {
  response.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(body));
}

async function search(query) {
  const validation = validateSearch(query);
  if (!validation.ok) {
    return { status: 400, body: { message: validation.message } };
  }

  if (!amadeusConfigured()) {
    return {
      status: 200,
      body: {
        source: 'demonstration',
        offers: createDemonstrationOffers(validation.search),
      },
    };
  }

  const payload = await searchAmadeus(validation.search);
  return {
    status: 200,
    body: {
      source: amadeusSource(),
      offers: normalizeAmadeus(payload),
    },
  };
}

const server = createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    send(response, 204, {});
    return;
  }

  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);

  if (url.pathname === '/health' && request.method === 'GET') {
    send(response, 200, {
      ok: true,
      source: amadeusConfigured() ? amadeusSource() : 'demonstration',
    });
    return;
  }

  if (url.pathname === '/api/flights' && request.method === 'GET') {
    try {
      const result = await search(Object.fromEntries(url.searchParams));
      send(response, result.status, result.body);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La recherche a échoué.';
      send(response, 502, { message });
    }
    return;
  }

  send(response, 404, { message: 'Introuvable.' });
});

server.listen(port, '0.0.0.0', () => {
  const mode = amadeusConfigured() ? amadeusSource() : 'demonstration';
  console.log(`API vols sur http://localhost:${port} (${mode})`);
});
