import assert from 'node:assert/strict';
import test from 'node:test';

import { validateSearch } from '../../shared/contract.mjs';
import { createAccountService, daysFromToday, ensureDemoAccounts } from '../../server/accounts.mjs';
import { createApiServer } from '../../server/app.mjs';

function futureSearch(origin, destination) {
  return {
    origin,
    destination,
    departureDate: daysFromToday(30),
    adults: 1,
    travelClass: 'ECONOMY',
  };
}

async function call(port, path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  return { status: response.status, payload: text ? JSON.parse(text) : null };
}

async function withServer(run) {
  const server = createApiServer({
    service: createAccountService(),
    flights: async () => ({ status: 200, body: { source: 'demonstration', offers: [] } }),
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await run((path, options) => call(port, path, options));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('deux comptes ne voient pas les alertes de l’autre', async () => {
  await withServer(async (request) => {
    const alice = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'alice@exemple.test', password: 'Alice-2026', name: 'Alice' },
    });
    const bruno = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'bruno@exemple.test', password: 'Bruno-2026', name: 'Bruno' },
    });
    assert.equal(alice.status, 201);
    assert.equal(alice.payload.name, 'Alice');
    assert.equal(bruno.status, 201);
    assert.equal(bruno.payload.name, 'Bruno');

    const created = await request('/api/alerts', {
      method: 'POST',
      token: alice.payload.token,
      body: futureSearch('CDG', 'JFK'),
    });
    assert.equal(created.status, 201);

    const seenByBruno = await request('/api/alerts', { token: bruno.payload.token });
    assert.equal(seenByBruno.status, 200);
    assert.deepEqual(seenByBruno.payload.alerts, []);

    const removed = await request(`/api/alerts/${created.payload.alert.id}`, {
      method: 'DELETE',
      token: bruno.payload.token,
    });
    assert.equal(removed.status, 404);

    const seenByAlice = await request('/api/alerts', { token: alice.payload.token });
    assert.equal(seenByAlice.payload.alerts.length, 1);
    assert.equal(seenByAlice.payload.alerts[0].destination, 'JFK');

    const again = await request('/api/alerts', {
      method: 'POST',
      token: alice.payload.token,
      body: futureSearch('CDG', 'JFK'),
    });
    assert.equal(again.status, 409);
    const stillOne = await request('/api/alerts', { token: alice.payload.token });
    assert.equal(stillOne.payload.alerts.length, 1);

    const brunoSameRoute = await request('/api/alerts', {
      method: 'POST',
      token: bruno.payload.token,
      body: futureSearch('CDG', 'JFK'),
    });
    assert.equal(brunoSameRoute.status, 201);
  });
});

test('supprimer un compte retire sa session et garde l’autre compte', async () => {
  await withServer(async (request) => {
    const alice = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'alice@exemple.test', password: 'Alice-2026', name: 'Alice' },
    });
    const bruno = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'bruno@exemple.test', password: 'Bruno-2026', name: 'Bruno' },
    });
    await request('/api/alerts', {
      method: 'POST',
      token: alice.payload.token,
      body: futureSearch('CDG', 'JFK'),
    });
    await request('/api/alerts', {
      method: 'POST',
      token: bruno.payload.token,
      body: futureSearch('LYS', 'BCN'),
    });

    const deleted = await request('/api/auth/account', {
      method: 'DELETE',
      token: alice.payload.token,
    });
    assert.equal(deleted.status, 204);

    const aliceAfter = await request('/api/auth/me', { token: alice.payload.token });
    assert.equal(aliceAfter.status, 401);

    const brunoAlerts = await request('/api/alerts', { token: bruno.payload.token });
    assert.equal(brunoAlerts.payload.alerts.length, 1);
    assert.equal(brunoAlerts.payload.alerts[0].destination, 'BCN');

    const aliceLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@exemple.test', password: 'Alice-2026', name: 'Alice' },
    });
    assert.equal(aliceLogin.status, 401);
  });
});

test('un compte garde le nom choisi à la connexion', async () => {
  await withServer(async (request) => {
    const missing = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026' },
    });
    assert.equal(missing.status, 400);

    const created = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026', name: 'Léa' },
    });
    assert.equal(created.status, 201);
    assert.equal(created.payload.name, 'Léa');

    const login = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026' },
    });
    assert.equal(login.status, 200);
    assert.equal(login.payload.name, 'Léa');

    const me = await request('/api/auth/me', { token: login.payload.token });
    assert.equal(me.payload.name, 'Léa');
  });
});

test('un compte peut modifier son nom, son e-mail et son mot de passe', async () => {
  await withServer(async (request) => {
    const created = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026', name: 'Léa' },
    });
    const token = created.payload.token;

    const wrongPassword = await request('/api/auth/account', {
      method: 'PATCH',
      token,
      body: { name: 'Léa', email: 'lea@exemple.test', currentPassword: 'mauvais', newPassword: '' },
    });
    assert.equal(wrongPassword.status, 401);

    const renamed = await request('/api/auth/account', {
      method: 'PATCH',
      token,
      body: { name: 'Léa Martin', email: 'lea.martin@exemple.test', currentPassword: 'Lea-2026', newPassword: 'Lea-2027' },
    });
    assert.equal(renamed.status, 200);
    assert.equal(renamed.payload.name, 'Léa Martin');
    assert.equal(renamed.payload.email, 'lea.martin@exemple.test');

    const oldLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026' },
    });
    assert.equal(oldLogin.status, 401);

    const nextLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'lea.martin@exemple.test', password: 'Lea-2027' },
    });
    assert.equal(nextLogin.status, 200);
    assert.equal(nextLogin.payload.name, 'Léa Martin');
  });
});

test('une modification de compte refuse un mot de passe court, un nom invalide ou une adresse prise', async () => {
  await withServer(async (request) => {
    const lea = await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026', name: 'Léa' },
    });
    await request('/api/auth/register', {
      method: 'POST',
      body: { email: 'bruno@exemple.test', password: 'Bruno-2026', name: 'Bruno' },
    });
    const token = lea.payload.token;
    const body = { name: 'Léa', email: 'lea@exemple.test', currentPassword: 'Lea-2026', newPassword: '' };

    const shortPassword = await request('/api/auth/account', {
      method: 'PATCH',
      token,
      body: { ...body, newPassword: 'court' },
    });
    assert.equal(shortPassword.status, 400);

    const invalidName = await request('/api/auth/account', {
      method: 'PATCH',
      token,
      body: { ...body, name: '123' },
    });
    assert.equal(invalidName.status, 400);

    const taken = await request('/api/auth/account', {
      method: 'PATCH',
      token,
      body: { ...body, email: 'bruno@exemple.test' },
    });
    assert.equal(taken.status, 409);

    const kept = await request('/api/auth/account', { method: 'PATCH', token, body });
    assert.equal(kept.status, 200);
    const samePassword = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'lea@exemple.test', password: 'Lea-2026' },
    });
    assert.equal(samePassword.status, 200);
  });
});

test('une requête sans session est refusée', async () => {
  await withServer(async (request) => {
    const alerts = await request('/api/alerts');
    assert.equal(alerts.status, 401);
    const removed = await request('/api/auth/account', { method: 'DELETE' });
    assert.equal(removed.status, 401);
    const edited = await request('/api/auth/account', {
      method: 'PATCH',
      body: { name: 'Léa', email: 'lea@exemple.test', currentPassword: 'Lea-2026', newPassword: '' },
    });
    assert.equal(edited.status, 401);
  });
});

test('les deux comptes de démo ont des alertes différentes', () => {
  const service = createAccountService();
  ensureDemoAccounts(service, validateSearch);
  const alice = service.login({ email: 'alice@demo.comparateur', password: 'Alice-2026' });
  const bruno = service.login({ email: 'bruno@demo.comparateur', password: 'Bruno-2026' });
  assert.equal(alice.ok, true);
  assert.equal(alice.name, 'Alice');
  assert.equal(bruno.ok, true);
  assert.equal(bruno.name, 'Bruno');
  const aliceAlerts = service.listAlerts(alice.token);
  const brunoAlerts = service.listAlerts(bruno.token);
  assert.equal(aliceAlerts.alerts[0].destination, 'JFK');
  assert.equal(brunoAlerts.alerts[0].destination, 'BCN');
  assert.equal(brunoAlerts.alerts.some((alert) => alert.destination === 'JFK'), false);
  service.logout(alice.token);
  service.logout(bruno.token);
});
