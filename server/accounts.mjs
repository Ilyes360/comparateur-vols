import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const KEY_LENGTH = 32;
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const DUMMY = hashPassword('dummy-password-not-used');

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(String(password), salt, KEY_LENGTH).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const actual = scryptSync(String(password), salt, KEY_LENGTH);
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(actual, expected);
}

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeName(name) {
  return String(name ?? '').trim().replace(/\s+/g, ' ');
}

function validName(name) {
  return name.length >= 1 && name.length <= 40 && /^[\p{L}][\p{L}\s'’-]*$/u.test(name);
}

function displayName(user) {
  const stored = normalizeName(user?.name);
  if (validName(stored)) return stored;
  const local = String(user?.email ?? '').split('@')[0] ?? '';
  const word = local.split(/[._+-]/)[0] ?? '';
  if (!word) return 'Voyageur';
  return word.charAt(0).toLocaleUpperCase('fr-FR') + word.slice(1);
}

function sameTrip(alert, search) {
  return (
    alert.origin === search.origin &&
    alert.destination === search.destination &&
    alert.departureDate === search.departureDate &&
    (alert.returnDate ?? '') === (search.returnDate ?? '') &&
    alert.adults === search.adults &&
    alert.travelClass === search.travelClass
  );
}

function publicAlert(alert) {
  return {
    id: alert.id,
    origin: alert.origin,
    destination: alert.destination,
    departureDate: alert.departureDate,
    ...(alert.returnDate ? { returnDate: alert.returnDate } : {}),
    adults: alert.adults,
    travelClass: alert.travelClass,
    createdAt: alert.createdAt,
  };
}

function load(file) {
  if (!file || !existsSync(file)) return { users: [], sessions: [], alerts: [] };
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
    };
  } catch {
    return { users: [], sessions: [], alerts: [] };
  }
}

function createSession(state, userId) {
  const session = {
    token: randomBytes(32).toString('base64url'),
    userId,
    expiresAt: Date.now() + SESSION_MS,
  };
  state.sessions.push(session);
  return session;
}

export function createAccountService({ file } = {}) {
  const state = load(file);

  function persist() {
    if (!file) return;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
      file,
      JSON.stringify({
        users: state.users.map((user) => ({
          id: user.id,
          email: user.email,
          name: user.name ?? '',
          salt: user.salt,
          hash: user.hash,
          createdAt: user.createdAt,
        })),
        sessions: state.sessions,
        alerts: state.alerts,
      }),
    );
  }

  function userFromToken(token) {
    if (!token) return null;
    const session = state.sessions.find((item) => item.token === token);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      state.sessions = state.sessions.filter((item) => item.token !== token);
      persist();
      return null;
    }
    return state.users.find((user) => user.id === session.userId) ?? null;
  }

  return {
    register({ email, password, name }) {
      const normalized = normalizeEmail(email);
      const chosenName = normalizeName(name);
      if (!validName(chosenName)) {
        return { ok: false, status: 400, message: 'Indiquez un nom composé de lettres.' };
      }
      if (!validEmail(normalized)) {
        return { ok: false, status: 400, message: 'Indiquez une adresse e-mail valide.' };
      }
      if (String(password ?? '').length < 8) {
        return { ok: false, status: 400, message: 'Le mot de passe doit contenir au moins 8 caractères.' };
      }
      if (state.users.some((user) => user.email === normalized)) {
        return { ok: false, status: 409, message: 'Un compte existe déjà avec cette adresse.' };
      }
      const { salt, hash } = hashPassword(password);
      const user = {
        id: randomBytes(8).toString('hex'),
        email: normalized,
        name: chosenName,
        salt,
        hash,
        createdAt: new Date().toISOString(),
      };
      state.users.push(user);
      const session = createSession(state, user.id);
      persist();
      return { ok: true, status: 201, token: session.token, email: user.email, name: user.name };
    },

    login({ email, password }) {
      const normalized = normalizeEmail(email);
      const user = state.users.find((item) => item.email === normalized);
      const passwordOk = user
        ? verifyPassword(password, user.salt, user.hash)
        : verifyPassword(password, DUMMY.salt, DUMMY.hash) && false;
      if (!user || !passwordOk) {
        return { ok: false, status: 401, message: 'E-mail ou mot de passe incorrect.' };
      }
      const session = createSession(state, user.id);
      persist();
      return { ok: true, status: 200, token: session.token, email: user.email, name: displayName(user) };
    },

    updateAccount(token, { name, email, currentPassword, newPassword }) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      if (!verifyPassword(currentPassword, user.salt, user.hash)) {
        return { ok: false, status: 401, message: 'Le mot de passe actuel est incorrect.' };
      }
      const chosenName = normalizeName(name);
      if (!validName(chosenName)) {
        return { ok: false, status: 400, message: 'Indiquez un nom composé de lettres.' };
      }
      const normalized = normalizeEmail(email);
      if (!validEmail(normalized)) {
        return { ok: false, status: 400, message: 'Indiquez une adresse e-mail valide.' };
      }
      if (state.users.some((item) => item.email === normalized && item.id !== user.id)) {
        return { ok: false, status: 409, message: 'Un compte existe déjà avec cette adresse.' };
      }
      const nextPassword = String(newPassword ?? '');
      if (nextPassword && nextPassword.length < 8) {
        return { ok: false, status: 400, message: 'Le mot de passe doit contenir au moins 8 caractères.' };
      }
      user.name = chosenName;
      user.email = normalized;
      if (nextPassword) {
        const next = hashPassword(nextPassword);
        user.salt = next.salt;
        user.hash = next.hash;
      }
      persist();
      return { ok: true, status: 200, email: user.email, name: displayName(user) };
    },

    assignName(token, name) {
      const user = userFromToken(token);
      if (!user || validName(normalizeName(user.name))) return { ok: true, status: 204 };
      const chosenName = normalizeName(name);
      if (!validName(chosenName)) return { ok: false, status: 400, message: 'Indiquez un nom composé de lettres.' };
      user.name = chosenName;
      persist();
      return { ok: true, status: 204 };
    },

    logout(token) {
      state.sessions = state.sessions.filter((item) => item.token !== token);
      persist();
      return { ok: true, status: 204 };
    },

    me(token) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      return { ok: true, status: 200, email: user.email, name: displayName(user) };
    },

    deleteAccount(token) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      state.users = state.users.filter((item) => item.id !== user.id);
      state.sessions = state.sessions.filter((item) => item.userId !== user.id);
      state.alerts = state.alerts.filter((item) => item.userId !== user.id);
      persist();
      return { ok: true, status: 204 };
    },

    listAlerts(token) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      const alerts = state.alerts.filter((item) => item.userId === user.id).map(publicAlert);
      return { ok: true, status: 200, alerts };
    },

    createAlert(token, input, validateSearch) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      const owned = state.alerts.filter((item) => item.userId === user.id).length;
      if (owned >= 20) {
        return { ok: false, status: 400, message: 'Vous avez déjà 20 alertes. Supprimez-en une.' };
      }
      const validation = validateSearch(input ?? {});
      if (!validation.ok) return { ok: false, status: 400, message: validation.message };
      const duplicate = state.alerts.some(
        (item) => item.userId === user.id && sameTrip(item, validation.search),
      );
      if (duplicate) {
        return { ok: false, status: 409, message: 'Cette alerte existe déjà sur votre compte.' };
      }
      const alert = {
        id: randomBytes(8).toString('hex'),
        userId: user.id,
        ...validation.search,
        createdAt: new Date().toISOString(),
      };
      state.alerts.push(alert);
      persist();
      return { ok: true, status: 201, alert: publicAlert(alert) };
    },

    deleteAlert(token, alertId) {
      const user = userFromToken(token);
      if (!user) return { ok: false, status: 401, message: 'Session expirée ou absente.' };
      const alert = state.alerts.find((item) => item.id === alertId);
      if (!alert || alert.userId !== user.id) {
        return { ok: false, status: 404, message: 'Alerte introuvable.' };
      }
      state.alerts = state.alerts.filter((item) => item.id !== alertId);
      persist();
      return { ok: true, status: 204 };
    },
  };
}

export function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const DEMO_ACCOUNTS = [
  {
    email: 'alice@demo.comparateur',
    password: 'Alice-2026',
    name: 'Alice',
    search: () => ({
      origin: 'CDG',
      destination: 'JFK',
      departureDate: daysFromToday(21),
      returnDate: daysFromToday(28),
      adults: 1,
      travelClass: 'ECONOMY',
    }),
  },
  {
    email: 'bruno@demo.comparateur',
    password: 'Bruno-2026',
    name: 'Bruno',
    search: () => ({
      origin: 'LYS',
      destination: 'BCN',
      departureDate: daysFromToday(14),
      adults: 1,
      travelClass: 'ECONOMY',
    }),
  },
];

export function ensureDemoAccounts(service, validateSearch) {
  for (const demo of DEMO_ACCOUNTS) {
    const existing = service.login({ email: demo.email, password: demo.password });
    const token = existing.ok
      ? existing.token
      : service.register({ email: demo.email, password: demo.password, name: demo.name }).token;
    if (!token) continue;
    if (existing.ok) service.assignName(token, demo.name);
    const alerts = service.listAlerts(token);
    if (alerts.ok && alerts.alerts.length === 0) {
      service.createAlert(token, demo.search(), validateSearch);
    }
    service.logout(token);
  }
}
