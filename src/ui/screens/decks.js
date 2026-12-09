import { BOARD_SIZES, getQuickParTime } from '../../core/levels.js';
import { escapeHtml, makeId } from '../../core/utils.js';
import { compressImage, ImageProcessingError } from '../../services/imageTools.js';
import { deckRepository, requestPersistentStorage } from '../../services/db.js';
import { deckCover, emptyState, topBar } from '../components.js';
import { icon } from '../icons.js';

const MAX_DECK_IMAGES = 36;

export function renderDecks(ctx, root) {
  const { i18n } = ctx;
  let active = true;

  root.innerHTML = `<section class="screen decks-screen" aria-label="${escapeHtml(i18n.t('decks.title'))}">
    ${topBar({
      title: i18n.t('decks.title'),
      subtitle: i18n.t('decks.subtitle'),
      backLabel: i18n.t('common.back'),
      right: `<button type="button" class="icon-button" data-open-backup aria-label="${escapeHtml(i18n.t('backup.title'))}">${icon('upload')}</button>
        <button type="button" class="icon-button icon-button-accent" data-add-deck aria-label="${escapeHtml(i18n.t('decks.add'))}">${icon('plus')}</button>`,
    })}
    <div class="decks-scroll" id="decks-content">
      <div class="deck-loading"><span class="spinner"></span><span>${escapeHtml(i18n.t('common.loading'))}</span></div>
    </div>
  </section>`;

  const content = root.querySelector('#decks-content');
  root.querySelector('[data-action="back"]')?.addEventListener('click', () => ctx.navigate('home'));
  root.querySelector('[data-open-backup]')?.addEventListener('click', () => ctx.navigate('backup', { origin: 'decks' }));

  const refresh = async () => {
    try {
      const decks = await deckRepository.list();
      if (!active) return;
      renderDeckList(ctx, content, decks, refresh);
    } catch {
      if (!active) return;
      content.innerHTML = emptyState({
        iconName: 'warning',
        title: i18n.t('decks.title'),
        text: i18n.t('decks.readError'),
      });
    }
  };

  root.querySelector('[data-add-deck]')?.addEventListener('click', () => openCreateDeck(ctx, refresh));
  refresh();

  return () => {
    active = false;
  };
}

function renderDeckList(ctx, content, decks, refresh) {
  const { i18n } = ctx;
  if (decks.length === 0) {
    content.innerHTML = emptyState({
      iconName: 'image',
      title: i18n.t('decks.emptyTitle'),
      text: i18n.t('decks.emptyText'),
      action: `<button type="button" class="button button-primary" id="empty-add-deck">${icon('plus')}<span>${escapeHtml(i18n.t('decks.create'))}</span></button>`,
    });
    content.querySelector('#empty-add-deck')?.addEventListener('click', () => openCreateDeck(ctx, refresh));
    return;
  }

  content.innerHTML = `<div class="deck-toolbar">
      <span>${escapeHtml(i18n.t('decks.subtitle'))}</span>
      <span class="deck-count-badge">${decks.length}</span>
    </div>
    <div class="deck-grid">
      ${decks
        .map(
          (deck) => `<article class="deck-card" data-deck-id="${escapeHtml(deck.id)}">
          <div class="deck-card-visual">${deckCover(deck)}</div>
          <div class="deck-card-body">
            <h2 class="deck-name" title="${escapeHtml(deck.name)}">${escapeHtml(deck.name)}</h2>
            <p class="deck-meta">${escapeHtml(i18n.t('decks.images', { count: deck.images?.length ?? 0 }))}</p>
            <div class="deck-card-actions">
              <button type="button" class="button button-primary button-small" data-deck-play>${icon('play', { size: 18 })}<span>${escapeHtml(i18n.t('decks.play'))}</span></button>
              <button type="button" class="icon-button icon-button-small" data-deck-rename aria-label="${escapeHtml(i18n.t('decks.rename'))}" title="${escapeHtml(i18n.t('decks.rename'))}">${icon('edit', { size: 19 })}</button>
              <button type="button" class="icon-button icon-button-small icon-button-danger" data-deck-delete aria-label="${escapeHtml(i18n.t('decks.delete'))}" title="${escapeHtml(i18n.t('decks.delete'))}">${icon('trash', { size: 19 })}</button>
            </div>
          </div>
        </article>`,
        )
        .join('')}
    </div>`;

  content.querySelectorAll('.deck-card').forEach((card) => {
    const deck = decks.find((entry) => entry.id === card.dataset.deckId);
    if (!deck) return;
    card.querySelector('[data-deck-play]')?.addEventListener('click', () => openDeckPlay(ctx, deck));
    card.querySelector('[data-deck-rename]')?.addEventListener('click', () => openRenameDeck(ctx, deck, refresh));
    card.querySelector('[data-deck-delete]')?.addEventListener('click', () => openDeleteDeck(ctx, deck, refresh));
  });
}

function openCreateDeck(ctx, onSaved) {
  const { i18n } = ctx;
  const images = [];
  let active = true;

  const body = document.createElement('div');
  body.className = 'deck-form';
  body.innerHTML = `<label class="field">
      <span class="field-label">${escapeHtml(i18n.t('decks.name'))}</span>
      <input class="text-input" id="deck-name-input" maxlength="40" autocomplete="off" placeholder="${escapeHtml(i18n.t('decks.namePlaceholder'))}" />
    </label>
    <div class="upload-zone">
      <input id="deck-file-input" type="file" accept="image/*" multiple hidden />
      <button type="button" class="button button-secondary" id="deck-pick-files">${icon('upload')}<span>${escapeHtml(i18n.t('decks.upload'))}</span></button>
      <p class="field-hint">${escapeHtml(i18n.t('decks.uploadHint'))}</p>
      <p class="compress-note">${icon('sparkle', { size: 15 })}${escapeHtml(i18n.t('decks.compressNote'))}</p>
    </div>
    <div class="processing-row" id="deck-processing" hidden><span class="spinner"></span><span id="deck-processing-text"></span></div>
    <div class="photo-preview" id="photo-preview"></div>
    <p class="field-error" id="deck-form-error" role="alert"></p>`;

  ctx.openModal({
    title: i18n.t('decks.createTitle'),
    iconName: 'image',
    body,
    className: 'deck-form-modal',
    actions: [
      { label: i18n.t('common.cancel'), variant: 'secondary' },
      {
        label: i18n.t('decks.save'),
        variant: 'primary',
        iconName: 'check',
        onClick: async () => {
          const nameInput = body.querySelector('#deck-name-input');
          const errorElement = body.querySelector('#deck-form-error');
          const name = nameInput?.value.trim() ?? '';
          if (!name) {
            errorElement.textContent = i18n.t('decks.name');
            nameInput?.focus();
            return false;
          }
          if (images.length === 0) {
            errorElement.textContent = i18n.t('decks.noImages');
            return false;
          }
          const now = new Date().toISOString();
          const deck = {
            id: makeId('deck'),
            name: name.slice(0, 40),
            createdAt: now,
            updatedAt: now,
            images: images.map(({ id, name: imageName, dataUrl, width, height, bytes }) => ({
              id,
              name: imageName,
              dataUrl,
              width,
              height,
              bytes,
            })),
          };
          try {
            await deckRepository.put(deck);
            await requestPersistentStorage();
            ctx.toast(i18n.t('decks.saved'));
            onSaved();
            return true;
          } catch {
            errorElement.textContent = i18n.t('decks.storageError');
            return false;
          }
        },
      },
    ],
    onMount: (dialog) => {
      const fileInput = dialog.querySelector('#deck-file-input');
      const pickButton = dialog.querySelector('#deck-pick-files');
      const processing = dialog.querySelector('#deck-processing');
      const processingText = dialog.querySelector('#deck-processing-text');
      const preview = dialog.querySelector('#photo-preview');
      const errorElement = dialog.querySelector('#deck-form-error');
      const saveButton = dialog.querySelector('.modal-actions .button-primary');

      const renderPreview = () => {
        preview.replaceChildren();
        images.forEach((image) => {
          const tile = document.createElement('div');
          tile.className = 'photo-tile';
          const img = document.createElement('img');
          img.src = image.dataUrl;
          img.alt = image.name;
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'photo-remove';
          remove.setAttribute('aria-label', i18n.t('common.delete'));
          remove.innerHTML = icon('close', { size: 15 });
          remove.addEventListener('click', () => {
            const index = images.findIndex((entry) => entry.id === image.id);
            if (index >= 0) images.splice(index, 1);
            renderPreview();
          });
          tile.append(img, remove);
          preview.append(tile);
        });
      };

      pickButton?.addEventListener('click', () => fileInput?.click());
      fileInput?.addEventListener('change', async () => {
        const allFiles = [...(fileInput.files ?? [])];
        fileInput.value = '';
        if (allFiles.length === 0 || !active) return;
        const remaining = MAX_DECK_IMAGES - images.length;
        if (allFiles.length > remaining) errorElement.textContent = i18n.t('decks.tooMany');
        const files = allFiles.slice(0, Math.max(0, remaining));
        if (files.length === 0) return;

        processing.hidden = false;
        if (saveButton) saveButton.disabled = true;
        errorElement.textContent = '';
        for (let index = 0; index < files.length; index += 1) {
          if (!active) break;
          processingText.textContent = i18n.t('decks.processing', { done: index, total: files.length });
          try {
            const compressed = await compressImage(files[index]);
            if (!active) break;
            images.push({
              id: makeId('photo'),
              name: files[index].name.replace(/\.[^.]+$/, '').slice(0, 40) || 'photo',
              ...compressed,
            });
          } catch (error) {
            if (error instanceof ImageProcessingError && error.code === 'too-large') {
              errorElement.textContent = i18n.t('decks.largeImage');
            } else {
              errorElement.textContent = i18n.t('decks.invalidImage');
            }
          }
          renderPreview();
        }
        processing.hidden = true;
        processingText.textContent = '';
        if (saveButton) saveButton.disabled = false;
        renderPreview();
      });

      return () => {
        active = false;
      };
    },
  });
}

function openRenameDeck(ctx, deck, refresh) {
  const { i18n } = ctx;
  const body = document.createElement('div');
  body.innerHTML = `<label class="field">
      <span class="field-label">${escapeHtml(i18n.t('decks.name'))}</span>
      <input class="text-input" id="rename-input" maxlength="40" autocomplete="off" value="${escapeHtml(deck.name)}" />
    </label>
    <p class="field-error" id="rename-error" role="alert"></p>`;

  ctx.openModal({
    title: i18n.t('decks.renameTitle'),
    iconName: 'edit',
    body,
    actions: [
      { label: i18n.t('common.cancel'), variant: 'secondary' },
      {
        label: i18n.t('common.save'),
        variant: 'primary',
        iconName: 'check',
        onClick: async () => {
          const input = body.querySelector('#rename-input');
          const name = input?.value.trim() ?? '';
          if (!name) {
            body.querySelector('#rename-error').textContent = i18n.t('decks.name');
            input?.focus();
            return false;
          }
          try {
            await deckRepository.put({ ...deck, name: name.slice(0, 40), updatedAt: new Date().toISOString() });
            ctx.toast(i18n.t('decks.renamed'));
            refresh();
            return true;
          } catch {
            body.querySelector('#rename-error').textContent = i18n.t('decks.storageError');
            return false;
          }
        },
      },
    ],
    onMount: (dialog) => {
      const input = dialog.querySelector('#rename-input');
      input?.focus();
      input?.select();
    },
  });
}

function openDeleteDeck(ctx, deck, refresh) {
  const { i18n } = ctx;
  const body = document.createElement('div');
  body.innerHTML = `<p class="modal-paragraph">${escapeHtml(i18n.t('decks.deleteText', { name: deck.name }))}</p>
    <p class="field-error" id="delete-error" role="alert"></p>`;
  ctx.openModal({
    title: i18n.t('decks.deleteTitle'),
    iconName: 'trash',
    body,
    actions: [
      { label: i18n.t('common.cancel'), variant: 'secondary' },
      {
        label: i18n.t('decks.delete'),
        variant: 'danger',
        iconName: 'trash',
        onClick: async () => {
          try {
            await deckRepository.delete(deck.id);
            ctx.toast(i18n.t('decks.deleted'));
            refresh();
            return true;
          } catch {
            body.querySelector('#delete-error').textContent = i18n.t('decks.storageError');
            return false;
          }
        },
      },
    ],
  });
}

function openDeckPlay(ctx, deck) {
  const { i18n } = ctx;
  let choice = { rows: 4, cols: 4 };
  const body = document.createElement('div');
  body.className = 'deck-play-modal';
  body.innerHTML = `<p class="modal-paragraph">${escapeHtml(i18n.t('decks.chooseSizeText', { name: deck.name }))}</p>
    <div class="board-size-grid board-size-grid-compact" id="deck-size-grid">
      ${BOARD_SIZES.map((size) => {
        const selected = size.rows === choice.rows && size.cols === choice.cols;
        return `<button type="button" class="size-option ${selected ? 'is-selected' : ''}" data-size="${size.rows}x${size.cols}" aria-pressed="${selected}">
          <span class="size-label">${size.rows} × ${size.cols}</span>
          <span class="size-pairs">${(size.rows * size.cols) / 2} ${escapeHtml(i18n.t('common.pairs'))}</span>
        </button>`;
      }).join('')}
    </div>
    <p class="deck-short-warning" id="deck-short-warning" hidden></p>`;

  const updateWarning = () => {
    const warning = body.querySelector('#deck-short-warning');
    const pairs = (choice.rows * choice.cols) / 2;
    if (!warning) return;
    if ((deck.images?.length ?? 0) < pairs) {
      warning.textContent = i18n.t('decks.shortDeck', { count: deck.images?.length ?? 0 });
      warning.hidden = false;
    } else {
      warning.hidden = true;
    }
  };

  ctx.openModal({
    title: i18n.t('decks.chooseSize'),
    iconName: 'play',
    body,
    actions: [
      { label: i18n.t('common.cancel'), variant: 'secondary' },
      {
        label: i18n.t('decks.play'),
        variant: 'primary',
        iconName: 'play',
        onClick: () => {
          const pairs = (choice.rows * choice.cols) / 2;
          ctx.startGame({
            mode: 'custom',
            deck,
            deckName: deck.name,
            rows: choice.rows,
            cols: choice.cols,
            parTime: getQuickParTime(pairs),
            origin: 'decks',
          });
          return true;
        },
      },
    ],
    onMount: (dialog) => {
      dialog.querySelectorAll('[data-size]').forEach((button) => {
        button.addEventListener('click', () => {
          const [rows, cols] = button.dataset.size.split('x').map(Number);
          choice = { rows, cols };
          dialog.querySelectorAll('[data-size]').forEach((other) => {
            const selected = other.dataset.size === `${rows}x${cols}`;
            other.classList.toggle('is-selected', selected);
            other.setAttribute('aria-pressed', String(selected));
          });
          updateWarning();
        });
      });
      updateWarning();
    },
  });
}
