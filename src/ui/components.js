import { icon, starIcon } from './icons.js';
import { escapeHtml } from '../core/utils.js';

export function languageSwitcher(i18n) {
  return `<div class="language-switch" role="group" aria-label="${escapeHtml(i18n.t('home.language'))}">
    <button type="button" class="language-option ${i18n.locale === 'es' ? 'is-active' : ''}" data-locale="es" aria-pressed="${i18n.locale === 'es'}">ES</button>
    <button type="button" class="language-option ${i18n.locale === 'en' ? 'is-active' : ''}" data-locale="en" aria-pressed="${i18n.locale === 'en'}">EN</button>
  </div>`;
}

export function soundButton(audio, i18n) {
  const label = audio.muted ? i18n.t('home.soundOff') : i18n.t('home.soundOn');
  return `<button type="button" class="icon-button" data-action="toggle-sound" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">
    ${icon(audio.muted ? 'mute' : 'volume')}
  </button>`;
}

export function fullscreenButton(orientation, i18n) {
  if (!orientation.canFullscreen()) return '';
  const label = orientation.isFullscreen() ? i18n.t('home.exitFullscreen') : i18n.t('home.fullscreen');
  return `<button type="button" class="icon-button" data-action="toggle-fullscreen" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">
    ${icon(orientation.isFullscreen() ? 'exitFullscreen' : 'fullscreen')}
  </button>`;
}

export function topBar({ back = true, title = '', subtitle = '', right = '', backLabel = 'Back' } = {}) {
  return `<header class="screen-topbar">
    ${back ? `<button type="button" class="icon-button back-button" data-action="back" aria-label="${escapeHtml(backLabel)}">${icon('back')}</button>` : '<span class="topbar-spacer"></span>'}
    <div class="topbar-title-wrap">
      ${title ? `<h1 class="topbar-title">${escapeHtml(title)}</h1>` : ''}
      ${subtitle ? `<p class="topbar-subtitle">${escapeHtml(subtitle)}</p>` : ''}
    </div>
    <div class="topbar-actions">${right}</div>
  </header>`;
}

export function starRow(count, { size = 22, className = '' } = {}) {
  return `<span class="star-row ${className}" aria-hidden="true">${[1, 2, 3]
    .map((index) => starIcon(index <= count, { size }))
    .join('')}</span>`;
}

export function categoryPreview(category, locale = 'es', { count = 3 } = {}) {
  const picks = category.items.slice(0, count);
  return `<span class="category-preview" style="--category-color:${category.color};--category-soft:${category.soft}">
    ${picks.map((item, index) => `<span class="category-preview-icon icon-${index}">${item.svg}</span>`).join('')}
  </span>`;
}

export function adArea(ads, id, label, { allowed = true } = {}) {
  if (!ads?.configured || !allowed) return '';
  return `<aside class="ad-area" aria-label="${escapeHtml(label)}">
    <span class="ad-label">${escapeHtml(label)}</span>
    <div class="ad-container" id="${escapeHtml(id)}"></div>
  </aside>`;
}

export function holdButton({ id, label, iconName = 'close', variant = 'danger', duration = 1200 }) {
  return `<button type="button" class="hold-button hold-${variant}" id="${escapeHtml(id)}" data-hold-duration="${duration}">
    <span class="hold-fill" aria-hidden="true"></span>
    <span class="hold-content">${icon(iconName)}<span>${escapeHtml(label)}</span></span>
  </button>`;
}

export function bindHoldButton(button, { duration = 1200, onComplete } = {}) {
  if (!button) return () => {};
  let timer = null;
  let completed = false;
  const fill = button.querySelector('.hold-fill');

  const cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    button.classList.remove('is-holding');
    button.setAttribute('aria-pressed', 'false');
    if (fill) {
      fill.style.transition = 'none';
      fill.style.transform = 'scaleX(0)';
      void fill.offsetWidth;
      fill.style.transition = '';
    }
  };

  const start = (event) => {
    if (timer || completed) return;
    if (event?.type === 'keydown' && event.repeat) return;
    if (event?.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    button.classList.add('is-holding');
    button.setAttribute('aria-pressed', 'true');
    if (fill) {
      fill.style.transition = 'none';
      fill.style.transform = 'scaleX(0)';
      void fill.offsetWidth;
      fill.style.transition = `transform ${duration}ms linear`;
      fill.style.transform = 'scaleX(1)';
    }
    timer = setTimeout(() => {
      timer = null;
      completed = true;
      cancel();
      onComplete?.();
    }, duration);
  };

  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    button.setPointerCapture?.(event.pointerId);
    start(event);
  };
  const onPointerEnd = () => cancel();
  const onKeyDown = (event) => start(event);
  const onKeyUp = (event) => {
    if (['Enter', ' '].includes(event.key)) cancel();
  };

  button.addEventListener('pointerdown', onPointerDown);
  button.addEventListener('pointerup', onPointerEnd);
  button.addEventListener('pointercancel', onPointerEnd);
  button.addEventListener('pointerleave', onPointerEnd);
  button.addEventListener('keydown', onKeyDown);
  button.addEventListener('keyup', onKeyUp);
  button.addEventListener('blur', onPointerEnd);

  return () => {
    cancel();
    button.removeEventListener('pointerdown', onPointerDown);
    button.removeEventListener('pointerup', onPointerEnd);
    button.removeEventListener('pointercancel', onPointerEnd);
    button.removeEventListener('pointerleave', onPointerEnd);
    button.removeEventListener('keydown', onKeyDown);
    button.removeEventListener('keyup', onKeyUp);
    button.removeEventListener('blur', onPointerEnd);
  };
}

export function deckCover(deck) {
  const images = deck.images?.slice(0, 4) ?? [];
  if (images.length === 0) {
    return `<span class="deck-cover deck-cover-empty">${icon('image', { size: 30 })}</span>`;
  }
  return `<span class="deck-cover">
    ${images
      .map(
        (image, index) =>
          `<img src="${escapeHtml(image.dataUrl)}" alt="" class="deck-cover-img deck-cover-${index}" loading="lazy" />`,
      )
      .join('')}
  </span>`;
}

export function emptyState({ iconName = 'sparkle', title, text, action = '' }) {
  return `<div class="empty-state">
    <span class="empty-icon">${icon(iconName, { size: 42 })}</span>
    <h2>${escapeHtml(title)}</h2>
    <p>${escapeHtml(text)}</p>
    ${action}
  </div>`;
}
