export class OrientationService extends EventTarget {
  constructor() {
    super();
    this.portrait = this.checkPortrait();
    this.onChange = this.onChange.bind(this);
    this.onFullscreen = this.onFullscreen.bind(this);
    this.started = false;
  }

  checkPortrait() {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(orientation: portrait)').matches ?? window.innerHeight > window.innerWidth;
  }

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener('resize', this.onChange, { passive: true });
    window.addEventListener('orientationchange', this.onChange, { passive: true });
    window.screen?.orientation?.addEventListener?.('change', this.onChange);
    document.addEventListener('fullscreenchange', this.onFullscreen);
    this.dispatchChange(true);
  }

  stop() {
    window.removeEventListener('resize', this.onChange);
    window.removeEventListener('orientationchange', this.onChange);
    window.screen?.orientation?.removeEventListener?.('change', this.onChange);
    document.removeEventListener('fullscreenchange', this.onFullscreen);
    this.started = false;
  }

  onChange() {
    const next = this.checkPortrait();
    if (next === this.portrait) return;
    this.portrait = next;
    this.dispatchChange();
  }

  dispatchChange(initial = false) {
    this.dispatchEvent(
      new CustomEvent('orientationchange', {
        detail: { portrait: this.portrait, initial },
      }),
    );
  }

  onFullscreen() {
    if (document.fullscreenElement) {
      this.lockLandscape();
    } else {
      try {
        window.screen?.orientation?.unlock?.();
      } catch {
        // The browser may not support unlocking; it is safe to ignore.
      }
    }
    this.dispatchEvent(
      new CustomEvent('fullscreenchange', { detail: { fullscreen: this.isFullscreen() } }),
    );
  }

  isFullscreen() {
    return Boolean(document.fullscreenElement);
  }

  canFullscreen() {
    return Boolean(document.fullscreenEnabled);
  }

  async requestFullscreen() {
    if (!this.canFullscreen()) return false;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      }
      await this.lockLandscape();
      return true;
    } catch {
      return false;
    }
  }

  async exitFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      window.screen?.orientation?.unlock?.();
    } catch {
      // Ignore unsupported fullscreen exits.
    }
  }

  async toggleFullscreen() {
    return this.isFullscreen() ? (await this.exitFullscreen(), false) : this.requestFullscreen();
  }

  async lockLandscape() {
    try {
      if (document.fullscreenElement && window.screen?.orientation?.lock) {
        await window.screen.orientation.lock('landscape');
        return true;
      }
    } catch {
      // Orientation locking is optional and unsupported on many browsers.
    }
    return false;
  }
}
