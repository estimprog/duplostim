import { countCompleted, countStars } from '../../core/levels.js';
import { escapeHtml, formatBytes } from '../../core/utils.js';
import { inspectBackup } from '../../services/backup.js';
import { deckRepository } from '../../services/db.js';
import { safeStorage } from '../../services/storage.js';
import { topBar } from '../components.js';
import { icon } from '../icons.js';

const LAST_EXPORT_KEY = 'duplostim.localBackup.lastExport.v1';

function summarizePayload(payload) {
  const levels = Object.values(payload?.progress?.levels ?? {}).filter((entry) => Number(entry?.stars) > 0).length;
  const stars = Object.values(payload?.progress?.levels ?? {}).reduce(
    (total, entry) => total + Math.max(0, Math.min(3, Number(entry?.stars) || 0)),
    0,
  );
  const decks = Array.isArray(payload?.decks) ? payload.decks.length : 0;
  const photos = Array.isArray(payload?.decks)
    ? payload.decks.reduce((total, deck) => total + (Array.isArray(deck.images) ? deck.images.length : 0), 0)
    : 0;
  return { levels, stars, decks, photos };
}

function backupErrorMessage(error, i18n) {
  if (error?.code === 'wrong-password') return i18n.t('backup.wrongPassword');
  if (error?.code === 'password-required') return i18n.t('backup.passwordNeeded');
  if (error?.code === 'unsupported-version') return i18n.t('backup.unsupportedVersion');
  return i18n.t('backup.invalidFile');
}

function downloadFile(text, fileName) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function renderBackup(ctx, root, params = {}) {
  const { i18n, progress } = ctx;
  const origin = params.origin ?? 'home';
  let active = true;
  let importText = '';
  let importMeta = null;
  let importPayload = null;
  const lastExport = safeStorage.get(LAST_EXPORT_KEY);

  root.innerHTML = `<section class="screen backup-screen" aria-label="${escapeHtml(i18n.t('backup.title'))}">
    ${topBar({ title: i18n.t('backup.title'), subtitle: i18n.t('backup.subtitle'), backLabel: i18n.t('common.back') })}
    <div class="backup-scroll">
      <div class="backup-grid">
        <section class="backup-card" aria-labelledby="backup-export-title">
          <div class="backup-card-head">
            <span class="backup-card-icon">${icon('upload', { size: 26 })}</span>
            <div><h2 id="backup-export-title">${escapeHtml(i18n.t('backup.exportTitle'))}</h2><p>${escapeHtml(i18n.t('backup.exportText'))}</p></div>
          </div>
          <p class="backup-summary" id="backup-summary">${escapeHtml(i18n.t('common.loading'))}</p>
          <div class="backup-options">
            <label class="check-row"><input type="checkbox" id="backup-include-decks" checked /><span>${escapeHtml(i18n.t('backup.includeDecks'))}</span></label>
            <label class="check-row"><input type="checkbox" id="backup-include-prefs" checked /><span>${escapeHtml(i18n.t('backup.includePreferences'))}</span></label>
            <label class="check-row check-row-highlight"><input type="checkbox" id="backup-encrypt" checked /><span>${escapeHtml(i18n.t('backup.encrypt'))}</span></label>
          </div>
          <div class="backup-password-fields" id="backup-password-fields">
            <label class="field"><span class="field-label">${escapeHtml(i18n.t('backup.password'))}</span><input class="text-input" type="password" id="backup-password" autocomplete="new-password" /></label>
            <label class="field"><span class="field-label">${escapeHtml(i18n.t('backup.passwordConfirm'))}</span><input class="text-input" type="password" id="backup-password-confirm" autocomplete="new-password" /></label>
            <p class="field-hint">${escapeHtml(i18n.t('backup.passwordHint'))}</p>
          </div>
          <p class="backup-warning" id="backup-no-password" hidden>${escapeHtml(i18n.t('backup.noPasswordWarning'))}</p>
          <button type="button" class="button button-primary backup-action" id="backup-export">${icon('upload')}<span>${escapeHtml(i18n.t('backup.exportButton'))}</span></button>
          <p class="backup-status" id="backup-export-status" role="status" aria-live="polite"></p>
          <p class="backup-last" id="backup-last" ${lastExport ? '' : 'hidden'}>${lastExport ? escapeHtml(i18n.t('backup.lastExport', { date: i18n.formatDate(lastExport) })) : ''}</p>
        </section>

        <section class="backup-card" aria-labelledby="backup-import-title">
          <div class="backup-card-head">
            <span class="backup-card-icon backup-card-icon-teal">${icon('refresh', { size: 26 })}</span>
            <div><h2 id="backup-import-title">${escapeHtml(i18n.t('backup.importTitle'))}</h2><p>${escapeHtml(i18n.t('backup.importText'))}</p></div>
          </div>
          <input type="file" id="backup-file" accept=".duplostim,.json,application/json" hidden />
          <button type="button" class="button button-secondary backup-action" id="backup-pick-file">${icon('decks')}<span>${escapeHtml(i18n.t('backup.chooseFile'))}</span></button>
          <div class="backup-file-box" id="backup-file-box" hidden>
            <p class="backup-file-info" id="backup-file-info"></p>
            <span class="status-badge" id="backup-file-type"></span>
            <div class="backup-import-password" id="backup-import-password-wrap" hidden>
              <label class="field"><span class="field-label">${escapeHtml(i18n.t('backup.password'))}</span><input class="text-input" type="password" id="backup-import-password" autocomplete="current-password" /></label>
            </div>
            <button type="button" class="button button-secondary backup-action" id="backup-read">${icon('check')}<span>${escapeHtml(i18n.t('backup.readBackup'))}</span></button>
          </div>

          <div class="backup-preview" id="backup-preview" hidden>
            <h3>${escapeHtml(i18n.t('backup.previewTitle'))}</h3>
            <p class="backup-preview-date" id="backup-preview-date"></p>
            <p class="backup-preview-summary" id="backup-preview-summary"></p>
            <fieldset class="restore-mode">
              <legend>${escapeHtml(i18n.t('backup.restoreMode'))}</legend>
              <label class="radio-card">
                <input type="radio" name="restore-mode" value="merge" checked />
                <span><strong>${escapeHtml(i18n.t('backup.merge'))}</strong><small>${escapeHtml(i18n.t('backup.mergeHint'))}</small></span>
              </label>
              <label class="radio-card radio-card-danger">
                <input type="radio" name="restore-mode" value="replace" />
                <span><strong>${escapeHtml(i18n.t('backup.replace'))}</strong><small>${escapeHtml(i18n.t('backup.replaceHint'))}</small></span>
              </label>
            </fieldset>
            <label class="check-row" id="backup-restore-prefs-row"><input type="checkbox" id="backup-restore-prefs" checked /><span>${escapeHtml(i18n.t('backup.restorePreferences'))}</span></label>
            <button type="button" class="button button-primary backup-action" id="backup-restore">${icon('refresh')}<span>${escapeHtml(i18n.t('backup.restoreButton'))}</span></button>
          </div>
          <p class="backup-status" id="backup-import-status" role="status" aria-live="polite"></p>
        </section>
      </div>
      <p class="backup-note">${icon('info', { size: 16 })}${escapeHtml(i18n.t('backup.decksNote'))}</p>
    </div>
  </section>`;

  root.querySelector('[data-action="back"]')?.addEventListener('click', () => ctx.navigate(origin));

  const summaryElement = root.querySelector('#backup-summary');
  deckRepository
    .list()
    .then((decks) => {
      if (!active || !summaryElement) return;
      const photos = decks.reduce((total, deck) => total + (deck.images?.length ?? 0), 0);
      summaryElement.textContent = i18n.t('backup.summary', {
        levels: countCompleted(progress.get()),
        stars: countStars(progress.get()),
        decks: decks.length,
        photos,
      });
    })
    .catch(() => {
      if (summaryElement) summaryElement.textContent = i18n.t('backup.noData');
    });

  const encryptInput = root.querySelector('#backup-encrypt');
  const passwordFields = root.querySelector('#backup-password-fields');
  const noPasswordWarning = root.querySelector('#backup-no-password');
  const updatePasswordFields = () => {
    const encrypt = Boolean(encryptInput?.checked);
    if (passwordFields) passwordFields.hidden = !encrypt;
    if (noPasswordWarning) noPasswordWarning.hidden = encrypt;
  };
  encryptInput?.addEventListener('change', updatePasswordFields);
  updatePasswordFields();

  const exportButton = root.querySelector('#backup-export');
  const exportStatus = root.querySelector('#backup-export-status');
  exportButton?.addEventListener('click', async () => {
    const password = root.querySelector('#backup-password')?.value ?? '';
    const confirmation = root.querySelector('#backup-password-confirm')?.value ?? '';
    const encrypt = Boolean(encryptInput?.checked);
    if (encrypt && password.length < 8) {
      exportStatus.textContent = i18n.t('backup.passwordShort');
      exportStatus.classList.add('is-error');
      root.querySelector('#backup-password')?.focus();
      return;
    }
    if (encrypt && password !== confirmation) {
      exportStatus.textContent = i18n.t('backup.passwordMismatch');
      exportStatus.classList.add('is-error');
      root.querySelector('#backup-password-confirm')?.focus();
      return;
    }
    exportStatus.classList.remove('is-error');
    exportStatus.textContent = i18n.t('backup.exporting');
    exportButton.disabled = true;
    try {
      const { envelope, fileName } = await ctx.createLocalBackup({
        includeDecks: Boolean(root.querySelector('#backup-include-decks')?.checked),
        includePreferences: Boolean(root.querySelector('#backup-include-prefs')?.checked),
        password: encrypt ? password : '',
      });
      downloadFile(JSON.stringify(envelope), fileName);
      const passwordInput = root.querySelector('#backup-password');
      const confirmInput = root.querySelector('#backup-password-confirm');
      if (passwordInput) passwordInput.value = '';
      if (confirmInput) confirmInput.value = '';
      const now = new Date().toISOString();
      safeStorage.set(LAST_EXPORT_KEY, now);
      const last = root.querySelector('#backup-last');
      if (last) {
        last.hidden = false;
        last.textContent = i18n.t('backup.lastExport', { date: i18n.formatDate(now) });
      }
      exportStatus.textContent = i18n.t('backup.exportDone', { name: fileName });
    } catch {
      exportStatus.textContent = i18n.t('backup.exportError');
      exportStatus.classList.add('is-error');
    } finally {
      exportButton.disabled = false;
    }
  });

  const fileInput = root.querySelector('#backup-file');
  const fileBox = root.querySelector('#backup-file-box');
  const fileInfo = root.querySelector('#backup-file-info');
  const fileType = root.querySelector('#backup-file-type');
  const importPasswordWrap = root.querySelector('#backup-import-password-wrap');
  const importStatus = root.querySelector('#backup-import-status');
  const preview = root.querySelector('#backup-preview');

  root.querySelector('#backup-pick-file')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    importPayload = null;
    importMeta = null;
    importText = '';
    if (preview) preview.hidden = true;
    if (!file) return;
    importStatus.classList.remove('is-error');
    try {
      importText = await file.text();
      importMeta = inspectBackup(importText);
      if (!active) return;
      fileBox.hidden = false;
      fileInfo.textContent = i18n.t('backup.fileInfo', { name: file.name, size: formatBytes(file.size) });
      fileType.textContent = importMeta.encrypted ? i18n.t('backup.encryptedFile') : i18n.t('backup.plainFile');
      importPasswordWrap.hidden = !importMeta.encrypted;
      importStatus.textContent = '';
    } catch (error) {
      if (fileBox) fileBox.hidden = true;
      importStatus.textContent = backupErrorMessage(error, i18n);
      importStatus.classList.add('is-error');
    }
  });

  const readButton = root.querySelector('#backup-read');
  readButton?.addEventListener('click', async () => {
    const password = root.querySelector('#backup-import-password')?.value ?? '';
    importStatus.classList.remove('is-error');
    importStatus.textContent = i18n.t('backup.reading');
    readButton.disabled = true;
    try {
      importPayload = await ctx.readLocalBackup(importText, { password });
      if (!active) return;
      const summary = summarizePayload(importPayload);
      const previewDate = root.querySelector('#backup-preview-date');
      const previewSummary = root.querySelector('#backup-preview-summary');
      if (previewDate) {
        previewDate.textContent = i18n.t('backup.previewDate', {
          date: importPayload.exportedAt ? i18n.formatDate(importPayload.exportedAt) : '—',
        });
      }
      if (previewSummary) {
        previewSummary.textContent = i18n.t('backup.previewSummary', summary);
      }
      const prefsRow = root.querySelector('#backup-restore-prefs-row');
      if (prefsRow) prefsRow.hidden = !importPayload.preferences || importPayload.included?.preferences === false;
      if (preview) preview.hidden = false;
      importStatus.textContent = '';
    } catch (error) {
      importStatus.textContent = backupErrorMessage(error, i18n);
      importStatus.classList.add('is-error');
    } finally {
      readButton.disabled = false;
    }
  });

  const restoreButton = root.querySelector('#backup-restore');
  restoreButton?.addEventListener('click', async () => {
    if (!importPayload) return;
    const mode = root.querySelector('input[name="restore-mode"]:checked')?.value ?? 'merge';
    const restorePreferences = Boolean(root.querySelector('#backup-restore-prefs')?.checked);
    const run = async () => {
      restoreButton.disabled = true;
      importStatus.classList.remove('is-error');
      importStatus.textContent = i18n.t('backup.restoring');
      try {
        await ctx.applyLocalBackup(importPayload, { mode, restorePreferences });
        ctx.toast(i18n.t('backup.restoreDone'));
        ctx.navigate(origin);
      } catch {
        importStatus.textContent = i18n.t('backup.restoreError');
        importStatus.classList.add('is-error');
        restoreButton.disabled = false;
      }
    };
    if (mode === 'replace') {
      ctx.openModal({
        title: i18n.t('backup.replaceConfirmTitle'),
        iconName: 'warning',
        body: `<p class="modal-paragraph">${escapeHtml(i18n.t('backup.replaceConfirmText'))}</p>`,
        actions: [
          { label: i18n.t('common.cancel'), variant: 'secondary' },
          { label: i18n.t('backup.replaceConfirm'), variant: 'danger', iconName: 'trash', onClick: run },
        ],
      });
    } else {
      await run();
    }
  });

  return () => {
    active = false;
  };
}
