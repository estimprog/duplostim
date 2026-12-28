const rawClientId = import.meta.env.VITE_ADSENSE_CLIENT_ID ?? '';
const rawSlotId = import.meta.env.VITE_ADSENSE_SLOT_ID ?? '';

function looksReal(value) {
  return Boolean(value) && !value.includes('XXXX') && !value.includes('undefined');
}

export class AdsService {
  constructor() {
    this.clientId = looksReal(rawClientId) && rawClientId.startsWith('ca-') ? rawClientId : '';
    this.slotId = looksReal(rawSlotId) ? rawSlotId : '';
    // Funding Choices identifies the publisher as pub-XXXX (client is ca-pub-XXXX).
    this.publisherId = this.clientId ? this.clientId.replace(/^ca-/, '') : '';
    this.scriptPromise = null;
    this.fcPromise = null;
  }

  get configured() {
    return Boolean(this.clientId && this.slotId);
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

  async mount(container) {
    if (!this.configured || !container) return false;
    container.replaceChildren();
    const slot = document.createElement('ins');
    slot.className = 'adsbygoogle ad-slot';
    slot.style.display = 'block';
    slot.dataset.adClient = this.clientId;
    slot.dataset.adSlot = this.slotId;
    slot.dataset.adFormat = 'auto';
    slot.dataset.fullWidthResponsive = 'true';
    container.append(slot);
    try {
      await this.loadScript();
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      return true;
    } catch {
      // Ad blockers and offline mode are normal; never surface an error.
      container.replaceChildren();
      return false;
    }
  }
}
