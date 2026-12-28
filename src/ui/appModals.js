import { APP_CONFIG } from '../config.js';
import { escapeHtml } from '../core/utils.js';
import { LEGAL_DOCS, getLegalDoc } from '../legal/documents.js';
import { renderLegalDocument } from '../legal/render.js';
import { safeStorage } from '../services/storage.js';
import { icon } from './icons.js';

const LAST_BACKUP_KEY = 'duplostim.cloud.lastBackup.v1';

export function openCloudPanel(ctx) {
  const { i18n, drive } = ctx;
  const configured = drive.configured;
  const signedIn = drive.signedIn;
  const lastBackup = safeStorage.get(LAST_BACKUP_KEY);

  const body = document.createElement('div');
  body.className = 'cloud-panel';
  body.innerHTML = `<div class="cloud-status ${configured ? 'is-configured' : 'is-local'}">
      <span class="cloud-status-icon">${icon(configured ? 'drive' : 'cloud', { size: 38 })}</span>
      <div class="cloud-status-copy">
        <div class="cloud-status-title-row">
          <strong>${escapeHtml(configured ? i18n.t('cloud.title') : i18n.t('cloud.localMode'))}</strong>
          <span class="status-badge ${signedIn ? 'is-on' : ''}">${escapeHtml(configured ? (signedIn ? i18n.t('cloud.connected') : i18n.t('cloud.localMode')) : i18n.t('cloud.notConfigured'))}</span>
        </div>
        <p>${escapeHtml(configured ? i18n.t('cloud.driveNote') : i18n.t('cloud.notConfiguredText'))}</p>
      </div>
    </div>

    ${configured
      ? `<div class="cloud-actions">
          ${signedIn
            ? `<button type="button" class="button button-primary" id="cloud-backup">${icon('upload')}<span>${escapeHtml(i18n.t('cloud.backup'))}</span></button>
               <button type="button" class="button button-secondary" id="cloud-restore">${icon('refresh')}<span>${escapeHtml(i18n.t('cloud.restore'))}</span></button>
               <button type="button" class="button button-ghost" id="cloud-disconnect">${escapeHtml(i18n.t('cloud.disconnect'))}</button>`
            : `<button type="button" class="button button-primary" id="cloud-connect">${icon('google')}<span>${escapeHtml(i18n.t('cloud.connect'))}</span></button>`}
        </div>
        <p class="cloud-last-backup">${escapeHtml(i18n.t('cloud.lastBackup', { date: lastBackup ? i18n.formatDate(lastBackup) : i18n.t('cloud.never') }))}</p>
        <div class="restore-confirm" id="restore-confirm" hidden>
          <h3>${escapeHtml(i18n.t('cloud.restoreTitle'))}</h3>
          <p>${escapeHtml(i18n.t('cloud.restoreText'))}</p>
          <div class="restore-confirm-actions">
            <button type="button" class="button button-secondary" id="restore-cancel">${escapeHtml(i18n.t('common.cancel'))}</button>
            <button type="button" class="button button-primary" id="restore-yes">${escapeHtml(i18n.t('cloud.restore'))}</button>
          </div>
        </div>`
      : ''}
    <p class="cloud-message" id="cloud-message" role="status" aria-live="polite"></p>`;

  ctx.openModal({
    title: i18n.t('cloud.title'),
    iconName: 'cloud',
    body,
    className: 'cloud-modal',
    actions: [{ label: i18n.t('common.close'), variant: 'secondary' }],
    onMount: (dialog) => {
      const message = dialog.querySelector('#cloud-message');
      const setMessage = (text, isError = false) => {
        if (!message) return;
        message.textContent = text;
        message.classList.toggle('is-error', isError);
      };
      const setBusy = (button, text) => {
        if (!button) return;
        button.disabled = true;
        button.innerHTML = `<span class="spinner spinner-small"></span><span>${escapeHtml(text)}</span>`;
      };

      dialog.querySelector('#cloud-connect')?.addEventListener('click', async (event) => {
        const button = event.currentTarget;
        setBusy(button, i18n.t('cloud.connecting'));
        try {
          await drive.signIn();
          openCloudPanel(ctx);
        } catch {
          setMessage(i18n.t('cloud.signInError'), true);
          button.disabled = false;
          button.innerHTML = `${icon('google')}<span>${escapeHtml(i18n.t('cloud.connect'))}</span>`;
        }
      });

      dialog.querySelector('#cloud-backup')?.addEventListener('click', async (event) => {
        const button = event.currentTarget;
        setBusy(button, i18n.t('cloud.backingUp'));
        try {
          const payload = await ctx.createBackup();
          await drive.backup(payload);
          safeStorage.set(LAST_BACKUP_KEY, new Date().toISOString());
          setMessage(i18n.t('cloud.backupDone'));
          button.disabled = false;
          button.innerHTML = `${icon('upload')}<span>${escapeHtml(i18n.t('cloud.backup'))}</span>`;
          const last = dialog.querySelector('.cloud-last-backup');
          if (last) last.textContent = i18n.t('cloud.lastBackup', { date: i18n.formatDate(new Date()) });
        } catch {
          setMessage(i18n.t('cloud.backupError'), true);
          button.disabled = false;
          button.innerHTML = `${icon('upload')}<span>${escapeHtml(i18n.t('cloud.backup'))}</span>`;
        }
      });

      dialog.querySelector('#cloud-restore')?.addEventListener('click', () => {
        const confirm = dialog.querySelector('#restore-confirm');
        if (confirm) confirm.hidden = false;
        dialog.querySelector('#restore-yes')?.focus();
      });
      dialog.querySelector('#restore-cancel')?.addEventListener('click', () => {
        const confirm = dialog.querySelector('#restore-confirm');
        if (confirm) confirm.hidden = true;
      });
      dialog.querySelector('#restore-yes')?.addEventListener('click', async (event) => {
        const button = event.currentTarget;
        setBusy(button, i18n.t('cloud.restoring'));
        try {
          const result = await drive.restore();
          if (!result) {
            setMessage(i18n.t('cloud.noBackup'), true);
            button.disabled = false;
            button.textContent = i18n.t('cloud.restore');
            return;
          }
          await ctx.restoreBackup(result.data);
          ctx.toast(i18n.t('cloud.restoreDone'));
          ctx.rerender();
        } catch {
          setMessage(i18n.t('cloud.restoreError'), true);
          button.disabled = false;
          button.textContent = i18n.t('cloud.restore');
        }
      });

      dialog.querySelector('#cloud-disconnect')?.addEventListener('click', () => {
        drive.disconnect();
        ctx.toast(i18n.t('cloud.signedOut'));
        openCloudPanel(ctx);
      });
    },
  });
}

export function openAboutPanel(ctx) {
  const { i18n } = ctx;
  const body = document.createElement('div');
  body.className = 'about-panel';
  body.innerHTML = `<div class="about-hero">
      <img src="./favicon.svg" alt="" width="88" height="88" />
      <div>
        <h3>DuploStim!</h3>
        <p>${escapeHtml(i18n.t('about.version', { version: APP_CONFIG.version }))}</p>
        <p class="about-made-by">${escapeHtml(i18n.t('about.madeBy'))}</p>
      </div>
    </div>
    <p class="about-thanks">${escapeHtml(i18n.t('about.thanks'))}</p>
    <div class="about-links">
      <a href="mailto:${escapeHtml(APP_CONFIG.developer.email)}" class="about-link">
        <span class="about-link-icon">@</span>
        <span><small>${escapeHtml(i18n.t('about.contact'))}</small><strong>${escapeHtml(APP_CONFIG.developer.email)}</strong></span>
      </a>
      <a href="${escapeHtml(APP_CONFIG.developer.website)}" target="_blank" rel="noopener noreferrer" class="about-link">
        <span class="about-link-icon">${icon('arrow', { size: 18 })}</span>
        <span><small>${escapeHtml(i18n.t('about.website'))}</small><strong>${escapeHtml(APP_CONFIG.developer.website)}</strong></span>
      </a>
    </div>
    <section class="privacy-note">
      <h3>${icon('lock', { size: 18 })}${escapeHtml(i18n.t('about.privacy'))}</h3>
      <p>${escapeHtml(i18n.t('about.privacyText'))}</p>
    </section>
    <div class="about-legal-links">
      ${LEGAL_DOCS.map(
        (doc) =>
          `<button type="button" class="about-legal-link" data-legal-doc="${doc.id}">${escapeHtml(doc[i18n.locale]?.short ?? doc.es.short)}</button>`,
      ).join('')}
    </div>`;

  ctx.openModal({
    title: i18n.t('about.title'),
    iconName: 'info',
    body,
    className: 'about-modal',
    actions: [{ label: i18n.t('about.close'), variant: 'primary', iconName: 'play' }],
    onMount: (dialog) => {
      dialog.querySelectorAll('[data-legal-doc]').forEach((button) => {
        button.addEventListener('click', () => openLegalPanel(ctx, button.dataset.legalDoc));
      });
    },
  });
}

export function openLegalPanel(ctx, initialId = 'privacy') {
  const { i18n } = ctx;
  let selectedId = getLegalDoc(initialId).id;
  const body = document.createElement('div');
  body.className = 'legal-panel';

  const render = () => {
    const selected = getLegalDoc(selectedId);
    body.innerHTML = `<nav class="legal-tabs" role="tablist" aria-label="${escapeHtml(i18n.t('legal.title'))}">
        ${LEGAL_DOCS.map((doc) => {
          const active = doc.id === selectedId;
          return `<button type="button" role="tab" class="legal-tab ${active ? 'is-active' : ''}" data-legal-tab="${doc.id}" aria-selected="${active}" tabindex="${active ? '0' : '-1'}">
            ${icon(doc.icon, { size: 18 })}<span>${escapeHtml(doc[i18n.locale]?.short ?? doc.es.short)}</span>
          </button>`;
        }).join('')}
      </nav>
      <div class="legal-content" role="tabpanel" aria-live="polite">
        ${renderLegalDocument(selected, i18n.locale)}
        <div class="legal-page-link">
          <a class="text-link" href="./${selected.id}.html" target="_blank" rel="noopener noreferrer">${escapeHtml(i18n.t('legal.openPage'))} ↗</a>
        </div>
      </div>`;
    body.querySelectorAll('[data-legal-tab]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedId = button.dataset.legalTab;
        render();
      });
    });
  };
  render();

  ctx.openModal({
    title: i18n.t('legal.title'),
    iconName: 'lock',
    body,
    className: 'legal-modal',
    actions: [
      ...(ctx.ads?.configured
        ? [
            {
              label: i18n.t('legal.googlePrivacySettings'),
              variant: 'secondary',
              iconName: 'lock',
              onClick: async () => {
                await ctx.ads.loadFundingChoices();
                ctx.ads.showFundingChoicesRevocation();
              },
            },
          ]
        : []),
      {
        label: i18n.t('legal.manageCookies'),
        variant: 'secondary',
        iconName: 'lock',
        onClick: () => ctx.openConsentSettings(),
      },
      { label: i18n.t('legal.close'), variant: 'primary' },
    ],
  });
}
