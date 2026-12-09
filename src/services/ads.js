const rawClientId = import.meta.env.VITE_ADSENSE_CLIENT_ID ?? '';
const rawSlotId = import.meta.env.VITE_ADSENSE_SLOT_ID ?? '';

function looksReal(value) {
  return Boolean(value) && !value.includes('XXXX') && !value.includes('undefined');
}

export class AdsService {
  constructor() {
    this.clientId = looksReal(rawClientId) && rawClientId.startsWith('ca-') ? rawClientId : '';
    this.slotId = looksReal(rawSlotId) ? rawSlotId : '';
    this.scriptPromise = null;
  }

  get configured() {
    return Boolean(this.clientId && this.slotId);
  }

  loadScript() {
    if (!this.configured) return Promise.reject(new Error('AdSense is not configured'));
    if (this.scriptPromise) return this.scriptPromise;
    this.scriptPromise = new Promise((resolve, reject) => {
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
