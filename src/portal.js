// -----------------------------------------------------------------------------
// Client of the Eau du Grand Lyon customer portal (cloud).
//
// WARNING: the portal has no public documentation. The endpoints and the
// response shapes below are ASSUMPTIONS, modelled on the Veolia customer
// portals the service is built on. They live in this single file (and are
// exercised by tests with a stubbed `fetch`) so that correcting them against
// the real portal touches nothing else. Never log the token nor the password.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'portal' });

export const PORTAL_URL = 'https://agence.eaudugrandlyon.com';
const TIMEOUT_MS = 20_000;

export class PortalError extends Error {
  constructor(message, { status } = {}) {
    super(message);
    this.name = 'PortalError';
    this.status = status;
  }
}

async function request(fetchImpl, path, options) {
  let response;
  try {
    response = await fetchImpl(`${PORTAL_URL}${path}`, {
      ...options,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new PortalError(`Portal unreachable: ${err.message}`);
  }
  if (response.status === 401 || response.status === 403) {
    throw new PortalError('Invalid credentials', { status: response.status });
  }
  if (!response.ok) {
    throw new PortalError(`Portal HTTP ${response.status}`, { status: response.status });
  }
  return response.json();
}

/**
 * Log in and resolve the access token.
 * @returns {Promise<string>}
 */
export async function login({ username, password }, fetchImpl = globalThis.fetch) {
  const body = await request(fetchImpl, '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: username, password }),
  });
  if (!body?.token) {
    throw new PortalError('Login answer without token');
  }
  return body.token;
}

/**
 * Read the consumption of the subscriber's meter.
 * Assumed answer: `{ contract: "<id>", index_m3: 1234.5,
 * daily: [{ date: "2026-12-15", liters: 312 }, ...] }`.
 * @returns {Promise<{ contractId: string, indexM3: number|null,
 *   days: Array<{ date: string, liters: number }> }>}
 */
export async function fetchConsumption(config, fetchImpl = globalThis.fetch) {
  const token = await login(config, fetchImpl);
  const body = await request(fetchImpl, '/api/consumption/daily', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  const days = (Array.isArray(body?.daily) ? body.daily : [])
    .map((d) => ({ date: String(d.date), liters: Number(d.liters) }))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date) && Number.isFinite(d.liters))
    .sort((a, b) => a.date.localeCompare(b.date));
  const indexM3 = Number(body?.index_m3);
  logger.debug(`Portal returned ${days.length} day(s)`);
  return {
    contractId: String(body?.contract ?? ''),
    indexM3: Number.isFinite(indexM3) ? indexM3 : null,
    days,
  };
}
