import { escapeHtml } from '../core/utils.js';
import { icon } from './icons.js';

export function createConsentBanner({ root, i18n, consent, ads, onSave = () => {}, openLegal = () => {} }) {
  let visible = false;
  let allowCancel = false;

  const save = (analytics, adConsent) => {
    consent.save({ analytics, ads: adConsent });
    hide();
    onSave(consent.get());
  };

  const legalLinks = () => `<div class="consent-legal-links">
      <button type="button" class="text-link" data-legal="privacy">${escapeHtml(i18n.t('consent.privacy'))}</button>
      <span aria-hidden="true">·</span>
      <button type="button" class="text-link" data-legal="cookies">${escapeHtml(i18n.t('consent.cookies'))}</button>
    </div>`;

  const toggle = (id, title, description, checked, disabled = false) => `<label class="consent-option ${disabled ? 'is-required' : ''}">
      <span class="consent-option-copy">
        <strong>${escapeHtml(title)}</strong>
        <small>${escapeHtml(description)}</small>
      </span>
      <span class="consent-switch">
        <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
        <span class="consent-switch-track" aria-hidden="true"><span></span></span>
        <em>${disabled ? escapeHtml(i18n.t('consent.alwaysOn')) : ''}</em>
      </span>
    </label>`;

  function render({ configure = false, force = false } = {}) {
    allowCancel = force || !consent.needsDecision();
    const current = consent.get();
    const adsAvailable = Boolean(ads?.configured);
    root.innerHTML = `<section class="consent-banner" role="dialog" aria-labelledby="consent-title" aria-describedby="consent-text">
      <div class="consent-main">
        <span class="consent-icon" aria-hidden="true">${icon('lock', { size: 26 })}</span>
        <div class="consent-copy">
          <h2 id="consent-title">${escapeHtml(i18n.t('consent.title'))}</h2>
          <p id="consent-text">${escapeHtml(i18n.t('consent.text'))}</p>
          ${legalLinks()}
        </div>
      </div>
      <div class="consent-quick-actions" ${configure ? 'hidden' : ''}>
        <button type="button" class="button button-secondary" data-consent-essential>${escapeHtml(i18n.t('consent.onlyEssential'))}</button>
        <button type="button" class="button button-secondary" data-consent-configure aria-expanded="false">${escapeHtml(i18n.t('consent.configure'))}</button>
        <button type="button" class="button button-primary" data-consent-accept>${escapeHtml(i18n.t('consent.acceptAll'))}</button>
      </div>
      <div class="consent-config" ${configure ? '' : 'hidden'}>
        <div class="consent-options">
          ${toggle('consent-necessary', i18n.t('consent.essential'), i18n.t('consent.essentialDesc'), true, true)}
          ${toggle('consent-analytics', i18n.t('consent.analytics'), i18n.t('consent.analyticsDesc'), current.analytics)}
          ${adsAvailable ? toggle('consent-ads', i18n.t('consent.ads'), i18n.t('consent.adsDesc'), current.ads) : ''}
        </div>
        <div class="consent-config-actions">
          <button type="button" class="button button-primary" data-consent-save>${escapeHtml(i18n.t('consent.save'))}</button>
          ${allowCancel ? `<button type="button" class="button button-ghost" data-consent-cancel>${escapeHtml(i18n.t('common.cancel'))}</button>` : ''}
        </div>
      </div>
    </section>`;
    visible = true;

    const config = root.querySelector('.consent-config');
    const quickActions = root.querySelector('.consent-quick-actions');
    root.querySelector('[data-consent-configure]')?.addEventListener('click', () => {
      if (config) config.hidden = false;
      if (quickActions) quickActions.hidden = true;
      root.querySelector('[data-consent-configure]')?.setAttribute('aria-expanded', 'true');
      root.querySelector('#consent-analytics')?.focus();
    });
    root.querySelector('[data-consent-essential]')?.addEventListener('click', () => save(false, false));
    root.querySelector('[data-consent-accept]')?.addEventListener('click', () => save(true, adsAvailable));
    root.querySelector('[data-consent-save]')?.addEventListener('click', () => {
      const analytics = Boolean(root.querySelector('#consent-analytics')?.checked);
      const adConsent = adsAvailable ? Boolean(root.querySelector('#consent-ads')?.checked) : false;
      save(analytics, adConsent);
    });
    root.querySelector('[data-consent-cancel]')?.addEventListener('click', hide);
    root.querySelectorAll('[data-legal]').forEach((button) => {
      button.addEventListener('click', () => openLegal(button.dataset.legal));
    });
  }

  function show({ configure = false, force = false } = {}) {
    if (!force && !consent.needsDecision()) return;
    render({ configure, force });
  }

  function hide() {
    root.replaceChildren();
    visible = false;
  }

  return {
    show,
    hide,
    get visible() {
      return visible;
    },
    destroy: hide,
  };
}
