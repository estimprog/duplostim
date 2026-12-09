import { safeSession } from './storage.js';
import { APP_CONFIG } from '../config.js';

const CACHE_KEY = 'duplostim.visits.v1';
const ABACUS_ENDPOINT = `https://abacus.jasoncameron.dev/hit/${APP_CONFIG.abacus.namespace}/${APP_CONFIG.abacus.key}`;

/**
 * Increments at most once per browser tab session and caches the number.
 * Any network/API/offline error is deliberately silent: the game never waits
 * for this counter and never shows an error because of it.
 */
export async function fetchVisitCount({ timeout = 3500 } = {}) {
  const cached = safeSession.get(CACHE_KEY);
  if (cached !== null && cached !== '') {
    const parsed = Number(cached);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(ABACUS_ENDPOINT, {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const value = Number(payload?.value);
    if (!Number.isFinite(value)) return null;
    safeSession.set(CACHE_KEY, value);
    return value;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
