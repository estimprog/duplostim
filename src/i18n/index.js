import es from './es.json';
import en from './en.json';
import { safeStorage } from '../services/storage.js';

export const SUPPORTED_LOCALES = ['es', 'en'];
const DICTIONARIES = { es, en };
const STORAGE_KEY = 'duplostim.locale.v1';

function readPath(object, path) {
  return path.split('.').reduce((value, part) => (value == null ? undefined : value[part]), object);
}

function interpolate(template, params) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function detectLocale() {
  const saved = safeStorage.get(STORAGE_KEY);
  if (SUPPORTED_LOCALES.includes(saved)) return saved;
  const browser = (navigator.languages?.[0] || navigator.language || 'es').toLowerCase();
  return browser.startsWith('en') ? 'en' : 'es';
}

export class I18n {
  constructor() {
    this.locale = detectLocale();
    this.listeners = new Set();
    this.applyDocumentLanguage();
  }

  applyDocumentLanguage() {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.locale;
      document.documentElement.dir = 'ltr';
    }
  }

  get(key, params) {
    const primary = readPath(DICTIONARIES[this.locale], key);
    const fallback = readPath(DICTIONARIES.es, key);
    const value = typeof primary === 'string' ? primary : fallback;
    if (typeof value !== 'string') return key;
    return interpolate(value, params);
  }

  t(key, params) {
    return this.get(key, params);
  }

  setLocale(locale) {
    if (!SUPPORTED_LOCALES.includes(locale) || locale === this.locale) return false;
    this.locale = locale;
    safeStorage.set(STORAGE_KEY, locale);
    this.applyDocumentLanguage();
    this.listeners.forEach((listener) => listener(locale));
    return true;
  }

  toggle() {
    return this.setLocale(this.locale === 'es' ? 'en' : 'es');
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  formatNumber(value) {
    try {
      return new Intl.NumberFormat(this.locale).format(value);
    } catch {
      return String(value);
    }
  }

  formatDate(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    try {
      return new Intl.DateTimeFormat(this.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
    } catch {
      return date.toLocaleString();
    }
  }
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
