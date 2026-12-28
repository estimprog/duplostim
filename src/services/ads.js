const rawClientId = import.meta.env.VITE_ADSENSE_CLIENT_ID ?? '';
const rawSlotId = import.meta.env.VITE_ADSENSE_SLOT_ID ?? '';
const rawLevelsSlotId = import.meta.env.VITE_ADSENSE_SLOT_ID_LEVELS ?? '';
const rawCompleteSlotId = import.meta.env.VITE_ADSENSE_SLOT_ID_COMPLETE ?? '';

function looksReal(value) {
  return Boolean(value) && !value.includes('XXXX') && !value.includes('undefined');
}

export class AdsService {
  constructor() {
    this.clientId = looksReal(rawClientId) && rawClientId.startsWith('ca-') ? rawClientId : '';
    this.slotId = looksReal(rawSlotId) ? rawSlotId : '';
    // Optional per-placement units. Until their own units exist in AdSense
    // and are configured, both placements fall back to the shared slot above.
    this.levelsSlotId = looksReal(rawLevelsSlotId) ? rawLevelsSlotId : '';
    this.completeSlotId = looksReal(rawCompleteSlotId) ? rawCompleteSlotId : '';
    // Funding Choices identifies the publisher as pub-XXXX (client is ca-pub-XXXX).
    this.publisherId = this.clientId ? this.clientId.replace(/^ca-/, '') : '';
    this.scriptPromise = null;
    this.fcPromise = null;
  }

  get configured() {
    return Boolean(this.clientId && (this.slotId || this.levelsSlotId || this.completeSlotId));
  }

  slotFor(placement) {
    if (placement === 'levels') return this.levelsSlotId || this.slotId;
    if (placement === 'complete') return this.completeSlotId || this.slotId;
    return this.slotId;
  }

  // Google's certified CMP (Funding Choices / Privacy & messaging). It only
  // shows a message where the publisher has published one (EEA/UK/CH); a
  // failure here must never block the game or the ad request.
  loadFundingChoices() {
    if (!this.configured || !this.publisherId) return Promise.resolve(false);
    if (this.fcPromise) return this.fcPromise;
    this.fcPromise = new Promise((resolve) => {
      const signalGooglefcPresent = () => {
        try {
          if (!window.frames['googlefcPresent']) {
            const iframe = document.createElement('iframe');
            iframe.style = 'width: 0; height: 0; border: none; position: absolute; z-index: -99999; overflow: hidden;';
            iframe.name = 'googlefcPresent';
            document.body.appendChild(iframe);
          }
        } catch {
          // The signal iframe is best-effort; Funding Choices still loads.
        }
      };
      if (document.body) signalGooglefcPresent();
      else window.addEventListener('DOMContentLoaded', signalGooglefcPresent, { once: true });

      if (document.querySelector('script[data-duplostim-funding-choices]')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.dataset.duplostimFundingChoices = 'true';
      script.src = `https://fundingchoicesmessages.google.com/i/${encodeURIComponent(this.publisherId)}?ers=1`;
      script.onload = () => resolve(true);
      script.onerror = () => {
        this.fcPromise = null;
        resolve(false);
      };
      document.head.append(script);
    });
    return this.fcPromise;
  }

  showFundingChoicesRevocation() {
    const fc = window.googlefc;
    if (!fc?.callbackQueue || typeof fc.showRevocationMessage !== 'function') return false;
    fc.callbackQueue.push(fc.showRevocationMessage);
    return true;
  }

  loadScript() {
    if (!this.configured) return Promise.reject(new Error('AdSense is not configured'));
    if (this.scriptPromise) return this.scriptPromise;
    this.scriptPromise = (async () => {
      await this.loadFundingChoices();
      return new Promise((resolve, reject) => {
      window.adsbygoogle = window.adsbygoogle || [];
      const existing = document.querySelector('script[data-duplostim-adsense]');
      if (existing) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.dataset.duplostimAdsense = 'true';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(this.clientId)}`;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('AdSense could not load'));
        document.head.append(script);
      });
    })();
    return this.scriptPromise;
  }

  // AdSense marks the slot data-ad-status="filled"|"unfilled" (and injects
  // an iframe when filled). Hide the whole labelled area while unfilled so
  // an empty dashed box is never left on screen; keep watching briefly so
  // a late fill can still appear.
  watchAdFill(slot, area) {
    if (!area) return;
    const startedAt = Date.now();
    let stopped = false;
    const stop = () => {
      stopped = true;
      observer?.disconnect();
      clearInterval(timer);
    };
    const tick = () => {
      if (stopped) return;
      if (!slot.isConnected) {
        stop();
        return;
      }
      const status = slot.dataset.adStatus;
      const filled = status === 'filled' || Boolean(slot.querySelector('iframe'));
      if (filled) {
        area.hidden = false;
        area.style.display = '';
        if (status === 'filled') stop();
        return;
      }
      if (status === 'unfilled' || Date.now() - startedAt > 8000) {
        area.hidden = true;
        area.style.display = 'none';
        if (status === 'unfilled') stop();
      }
    };
    const observer = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(tick)
      : null;
    observer?.observe(slot, { attributes: true, childList: true, subtree: true });
    const timer = setInterval(tick, 300);
    tick();
  }

  async mount(container, placement = 'default') {
    const slotId = this.slotFor(placement);
    if (!this.configured || !container || !slotId) return false;
    const area = container.closest('.ad-area');
    container.replaceChildren();
    const slot = document.createElement('ins');
    slot.className = 'adsbygoogle ad-slot';
    slot.style.display = 'block';
    slot.dataset.adClient = this.clientId;
    slot.dataset.adSlot = slotId;
    slot.dataset.adFormat = 'auto';
    slot.dataset.fullWidthResponsive = 'true';
    container.append(slot);
    try {
      await this.loadScript();
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      this.watchAdFill(slot, area);
      return true;
    } catch {
      // Ad blockers and offline mode are normal; never surface an error.
      container.replaceChildren();
      if (area) {
        area.hidden = true;
        area.style.display = 'none';
      }
      return false;
    }
  }
}
