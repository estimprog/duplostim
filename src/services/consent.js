import { safeStorage } from './storage.js';

export const CONSENT_VERSION = 1;
const CONSENT_KEY = 'duplostim.consent.v1';
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

function defaultState() {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: false,
    ads: false,
    decidedAt: null,
  };
}

function normalize(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== CONSENT_VERSION || !raw.decidedAt) {
    return defaultState();
  }
  const decidedAt = new Date(raw.decidedAt);
  if (Number.isNaN(decidedAt.getTime()) || Date.now() - decidedAt.getTime() > MAX_AGE_MS) {
    return defaultState();
  }
  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(raw.analytics),
    ads: Boolean(raw.ads),
    decidedAt: raw.decidedAt,
  };
}

export class ConsentService extends EventTarget {
  constructor() {
    super();
    this.state = normalize(safeStorage.getJSON(CONSENT_KEY, null));
  }

  get() {
    return { ...this.state };
  }

  needsDecision() {
    return !this.state.decidedAt;
  }

  has(category) {
    if (category === 'necessary') return true;
    return Boolean(this.state[category]);
  }

  save({ analytics = false, ads = false } = {}) {
    this.state = {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: Boolean(analytics),
      ads: Boolean(ads),
      decidedAt: new Date().toISOString(),
    };
    safeStorage.setJSON(CONSENT_KEY, this.state);
    this.dispatchEvent(new CustomEvent('change', { detail: this.get() }));
    return this.get();
  }

  reset() {
    this.state = defaultState();
    safeStorage.remove(CONSENT_KEY);
    this.dispatchEvent(new CustomEvent('change', { detail: this.get() }));
  }
}
