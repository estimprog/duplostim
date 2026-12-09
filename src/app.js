import { APP_CONFIG } from './config.js';
import { I18n, SUPPORTED_LOCALES } from './i18n/index.js';
import { ProgressStore } from './core/progress.js';
import { isImageDataUrl } from './core/utils.js';
import { AudioService } from './services/audio.js';
import { AdsService } from './services/ads.js';
import { DriveService } from './services/drive.js';
import { OrientationService } from './services/orientation.js';
import { Confetti } from './services/confetti.js';
import { deckRepository } from './services/db.js';
import { ConsentService } from './services/consent.js';
import { backupFileName, createBackupEnvelope, readBackupEnvelope } from './services/backup.js';
import { safeStorage } from './services/storage.js';
import { ModalManager } from './ui/modals.js';
import { openCloudPanel, openLegalPanel } from './ui/appModals.js';
import { createConsentBanner } from './ui/consentBanner.js';
import { icon } from './ui/icons.js';
import { renderHome } from './ui/screens/home.js';
import { renderLevels } from './ui/screens/levels.js';
import { renderQuickPlay } from './ui/screens/quickplay.js';
import { renderDecks } from './ui/screens/decks.js';
import { renderBackup } from './ui/screens/backup.js';
import { renderGame } from './ui/screens/game.js';

const SCREENS = {
  home: renderHome,
  levels: renderLevels,
  quickplay: renderQuickPlay,
  decks: renderDecks,
  backup: renderBackup,
  game: renderGame,
};

function sanitizeDeck(deck) {
  if (!deck || typeof deck.id !== 'string' || !Array.isArray(deck.images)) return null;
  const images = deck.images
    .filter((image) => image && typeof image.id === 'string' && isImageDataUrl(image.dataUrl))
    .slice(0, 36)
    .map((image) => ({
      id: image.id.slice(0, 120),
      name: String(image.name ?? 'photo').slice(0, 80),
      dataUrl: image.dataUrl,
      width: Number(image.width) || 0,
      height: Number(image.height) || 0,
      bytes: Number(image.bytes) || 0,
    }));
  if (images.length === 0) return null;
  const now = new Date().toISOString();
  return {
    id: deck.id.slice(0, 120),
    name: String(deck.name ?? 'My deck').slice(0, 40),
    createdAt: typeof deck.createdAt === 'string' ? deck.createdAt : now,
    updatedAt: typeof deck.updatedAt === 'string' ? deck.updatedAt : now,
    images,
  };
}

export class App {
  constructor(root) {
    this.root = root;
    this.current = { name: 'home', params: {} };
    this.cleanup = null;
    this.fullscreenBusy = false;

    this.i18n = new I18n();
    this.progress = new ProgressStore();
    this.audio = new AudioService();
    this.ads = new AdsService();
    this.drive = new DriveService();
    this.orientation = new OrientationService();
    this.consent = new ConsentService();
    this.consentBanner = null;
    this.consentBannerOptions = { force: false, configure: false };
    this.confetti = null;
    this.modals = null;
    this.screenRoot = null;
    this.ctx = null;
  }

  async init() {
    this.buildShell();
    this.ctx = this.createContext();
    this.consentBanner = createConsentBanner({
      root: this.root.querySelector('#consent-root'),
      i18n: this.i18n,
      consent: this.consent,
      ads: this.ads,
      openLegal: (id) => openLegalPanel(this.ctx, id),
      onSave: () => this.toast(this.i18n.t('consent.saved')),
    });
    this.consent.addEventListener('change', () => {
      if (this.current.name !== 'game') this.navigate(this.current.name, this.current.params);
    });
    this.bindGlobalActions();
    this.orientation.addEventListener('orientationchange', (event) => {
      this.updateOrientationOverlay(event.detail.portrait);
    });
    this.orientation.addEventListener('fullscreenchange', () => this.refreshFullscreenButtons());
    this.orientation.start();
    this.updateOrientationOverlay(this.orientation.checkPortrait());
    this.navigate('home');
    window.addEventListener('offline', () => this.toast(this.i18n.t('errors.offline')));
  }

  buildShell() {
    this.root.innerHTML = `<div class="app-shell">
      <div class="app-background" aria-hidden="true">
        <span class="bg-blob bg-blob-1"></span>
        <span class="bg-blob bg-blob-2"></span>
        <span class="bg-blob bg-blob-3"></span>
        <span class="bg-dot bg-dot-1"></span>
        <span class="bg-dot bg-dot-2"></span>
        <span class="bg-star bg-star-1">✦</span>
        <span class="bg-star bg-star-2">✦</span>
      </div>
      <main id="screen-root" class="screen-root"></main>
      <div class="consent-root" id="consent-root"></div>
      <div class="orientation-overlay" id="orientation-overlay" hidden></div>
      <canvas class="confetti-canvas" id="confetti-canvas" aria-hidden="true"></canvas>
      <div id="modal-root"></div>
      <div class="toast-root" id="toast-root" role="status" aria-live="polite"></div>
    </div>`;
    this.screenRoot = this.root.querySelector('#screen-root');
    this.orientationOverlay = this.root.querySelector('#orientation-overlay');
    this.modals = new ModalManager(this.root.querySelector('#modal-root'));
    this.confetti = new Confetti(this.root.querySelector('#confetti-canvas'));
    this.renderOrientationContent();
  }

  createContext() {
    return {
      app: this,
      i18n: this.i18n,
      t: (key, params) => this.i18n.t(key, params),
      audio: this.audio,
      progress: this.progress,
      ads: this.ads,
      drive: this.drive,
      orientation: this.orientation,
      consent: this.consent,
      confetti: this.confetti,
      navigate: (name, params) => this.navigate(name, params),
      rerender: () => this.navigate(this.current.name, this.current.params),
      startLevel: (id) => this.startLevel(id),
      startGame: (config) => this.startGame(config),
      toast: (message) => this.toast(message),
      openModal: (options) => this.openModal(options),
      closeModal: () => this.modals.close(),
      openCloud: () => openCloudPanel(this.ctx),
      openLegal: (id) => openLegalPanel(this.ctx, id),
      openConsentSettings: () => this.openConsentSettings(),
      createBackup: () => this.createBackup(),
      restoreBackup: (payload) => this.restoreBackup(payload),
      createLocalBackup: (options) => this.createLocalBackup(options),
      readLocalBackup: (text, options) => this.readLocalBackup(text, options),
      applyLocalBackup: (payload, options) => this.applyLocalBackup(payload, options),
    };
  }

  bindGlobalActions() {
    this.root.addEventListener('click', async (event) => {
      const localeButton = event.target.closest('[data-locale]');
      if (localeButton) {
        this.setLocale(localeButton.dataset.locale);
        return;
      }
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'toggle-sound') {
        this.audio.toggle();
        this.refreshSoundButtons();
      } else if (action === 'toggle-fullscreen' && !this.fullscreenBusy) {
        this.fullscreenBusy = true;
        try {
          await this.orientation.toggleFullscreen();
          this.refreshFullscreenButtons();
        } finally {
          this.fullscreenBusy = false;
        }
      }
    });
  }

  refreshSoundButtons() {
    const label = this.audio.muted ? this.i18n.t('home.soundOff') : this.i18n.t('home.soundOn');
    this.root.querySelectorAll('[data-action="toggle-sound"]').forEach((button) => {
      button.innerHTML = icon(this.audio.muted ? 'mute' : 'volume');
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  }

  refreshFullscreenButtons() {
    const isFullscreen = this.orientation.isFullscreen();
    const label = isFullscreen ? this.i18n.t('home.exitFullscreen') : this.i18n.t('home.fullscreen');
    this.root.querySelectorAll('[data-action="toggle-fullscreen"]').forEach((button) => {
      button.innerHTML = icon(isFullscreen ? 'exitFullscreen' : 'fullscreen');
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  }

  setLocale(locale) {
    if (!SUPPORTED_LOCALES.includes(locale) || locale === this.i18n.locale) return;
    const bannerWasVisible = this.consentBanner?.visible ?? false;
    const bannerOptions = this.consentBannerOptions;
    this.i18n.setLocale(locale);
    this.renderOrientationContent();
    this.updateOrientationOverlay(this.orientation.checkPortrait());
    if (this.current.name === 'game') {
      // Never rebuild an active game just to change language.
      return;
    }
    this.navigate(this.current.name, this.current.params);
    if (bannerWasVisible && this.consentBanner) {
      this.consentBanner.hide();
      this.consentBanner.show(bannerOptions);
    }
  }

  renderOrientationContent() {
    if (!this.orientationOverlay) return;
    this.orientationOverlay.innerHTML = `<div class="orientation-card">
      <div class="rotate-illustration" aria-hidden="true">
        <span class="rotate-phone"><i></i></span>
        <span class="rotate-spark rotate-spark-1">✦</span>
        <span class="rotate-spark rotate-spark-2">✦</span>
        <span class="rotate-arrow">↻</span>
      </div>
      <h2>${this.i18n.t('orientation.title')}</h2>
      <p>${this.i18n.t('orientation.text')}</p>
      <span class="orientation-hint">${this.i18n.t('orientation.hint')}</span>
    </div>`;
  }

  updateOrientationOverlay(portrait) {
    if (!this.orientationOverlay) return;
    this.orientationOverlay.hidden = !portrait;
    document.body.classList.toggle('is-portrait', Boolean(portrait));
  }

  navigate(name, params = {}) {
    const renderer = SCREENS[name] ?? SCREENS.home;
    this.modals?.close();
    if (this.cleanup) {
      try {
        this.cleanup();
      } catch {
        // A screen cleanup should never block navigation.
      }
      this.cleanup = null;
    }
    this.current = { name, params };
    if (!this.screenRoot) return;
    this.screenRoot.innerHTML = '';
    this.screenRoot.dataset.screen = name;
    const cleanup = renderer(this.ctx, this.screenRoot, params);
    this.cleanup = typeof cleanup === 'function' ? cleanup : null;
    this.updateConsentBannerForScreen(name);
  }

  updateConsentBannerForScreen(name) {
    if (!this.consentBanner) return;
    if (name === 'game') {
      this.consentBanner.hide();
      return;
    }
    if (this.consent.needsDecision() && !this.consentBanner.visible) {
      this.consentBannerOptions = { force: false, configure: false };
      this.consentBanner.show(this.consentBannerOptions);
    }
  }

  openConsentSettings() {
    if (!this.consentBanner) return;
    this.consentBannerOptions = { force: true, configure: true };
    this.consentBanner.show(this.consentBannerOptions);
  }

  startLevel(id) {
    if (!this.progress.isUnlocked(id)) {
      this.toast(this.i18n.t('levels.locked'));
      return;
    }
    this.navigate('game', { mode: 'level', levelId: Number(id), origin: 'levels' });
  }

  startGame(config) {
    this.navigate('game', { ...config });
  }

  openModal(options) {
    return this.modals.open({ ...options, closeLabel: this.i18n.t('common.close') });
  }

  toast(message) {
    const root = this.root.querySelector('#toast-root');
    if (!root || !message) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    root.append(node);
    requestAnimationFrame(() => node.classList.add('is-visible'));
    setTimeout(() => {
      node.classList.remove('is-visible');
      setTimeout(() => node.remove(), 220);
    }, 2600);
    while (root.children.length > 3) root.firstElementChild?.remove();
  }

  async createBackup() {
    const decks = await deckRepository.list();
    return {
      app: APP_CONFIG.name,
      schemaVersion: APP_CONFIG.backup.schemaVersion,
      exportedAt: new Date().toISOString(),
      progress: this.progress.exportData(),
      settings: {
        locale: this.i18n.locale,
        soundMuted: this.audio.muted,
      },
      decks,
    };
  }

  async createLocalBackup({ includeDecks = true, includePreferences = true, password = '' } = {}) {
    const decks = includeDecks ? await deckRepository.list() : [];
    const preferences = includePreferences
      ? {
          locale: this.i18n.locale,
          soundMuted: this.audio.muted,
          quickChoice: safeStorage.getJSON('duplostim.quick.v1', null),
        }
      : null;
    const payload = {
      progress: this.progress.exportData(),
      included: { decks: includeDecks, preferences: includePreferences },
      ...(includePreferences ? { preferences } : {}),
      ...(includeDecks ? { decks } : {}),
    };
    const envelope = await createBackupEnvelope(payload, { password });
    return { envelope, fileName: backupFileName(), payload };
  }

  async readLocalBackup(text, { password = '' } = {}) {
    return readBackupEnvelope(text, { password });
  }

  async applyLocalBackup(payload, { mode = 'merge', restorePreferences = true } = {}) {
    if (!payload || typeof payload !== 'object' || !payload.progress || typeof payload.progress !== 'object') {
      throw new Error('Invalid DuploStim backup');
    }
    const decksIncluded = Array.isArray(payload.decks) && payload.included?.decks !== false;
    const decks = decksIncluded ? payload.decks.map(sanitizeDeck).filter(Boolean) : [];

    if (mode === 'replace') this.progress.replaceWith(payload.progress);
    else this.progress.mergeBackup(payload.progress);

    if (decksIncluded) {
      if (mode === 'replace') await deckRepository.replaceAll(decks);
      else await deckRepository.importDecks(decks);
    }

    if (restorePreferences && payload.preferences && payload.included?.preferences !== false) {
      const locale = payload.preferences.locale;
      if (SUPPORTED_LOCALES.includes(locale)) {
        this.i18n.setLocale(locale);
        this.renderOrientationContent();
        this.updateOrientationOverlay(this.orientation.checkPortrait());
      }
      if (typeof payload.preferences.soundMuted === 'boolean') {
        this.audio.setMuted(payload.preferences.soundMuted);
      }
      const quick = payload.preferences.quickChoice;
      if (quick && Number(quick.rows) && Number(quick.cols) && typeof quick.categoryId === 'string') {
        safeStorage.setJSON('duplostim.quick.v1', {
          categoryId: quick.categoryId,
          rows: Number(quick.rows),
          cols: Number(quick.cols),
        });
      }
      this.refreshSoundButtons();
    }

    return { mode, decks: decks.length };
  }

  async restoreBackup(payload) {
    if (!payload || ![APP_CONFIG.name, 'DuploStim'].includes(payload.app) || !payload.progress) {
      throw new Error('Invalid DuploStim backup');
    }
    this.progress.mergeBackup(payload.progress);
    const decks = (Array.isArray(payload.decks) ? payload.decks : []).map(sanitizeDeck).filter(Boolean);
    if (decks.length > 0) await deckRepository.importDecks(decks);
    const locale = payload.settings?.locale;
    if (SUPPORTED_LOCALES.includes(locale)) {
      this.i18n.setLocale(locale);
      this.renderOrientationContent();
    }
    if (typeof payload.settings?.soundMuted === 'boolean') {
      this.audio.setMuted(payload.settings.soundMuted);
    }
    this.refreshSoundButtons();
    return { decks: decks.length };
  }
}
