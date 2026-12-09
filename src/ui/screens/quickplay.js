import { BOARD_SIZES, getQuickParTime } from '../../core/levels.js';
import { CATEGORIES } from '../../data/categories.js';
import { escapeHtml } from '../../core/utils.js';
import { safeStorage } from '../../services/storage.js';
import { categoryPreview, topBar } from '../components.js';
import { icon } from '../icons.js';

const QUICK_KEY = 'duplostim.quick.v1';

function loadQuickChoice() {
  const stored = safeStorage.getJSON(QUICK_KEY, null);
  const category = CATEGORIES.find((entry) => entry.id === stored?.categoryId) ? stored.categoryId : 'animals';
  const size = BOARD_SIZES.find((entry) => entry.rows === stored?.rows && entry.cols === stored?.cols) ?? {
    rows: 4,
    cols: 4,
  };
  return { categoryId: category, rows: size.rows, cols: size.cols };
}

export function renderQuickPlay(ctx, root) {
  const { i18n } = ctx;
  let choice = loadQuickChoice();

  const pairCount = (choice.rows * choice.cols) / 2;
  const summary = `${i18n.t('quick.cards', { count: choice.rows * choice.cols })} · ${i18n.t('quick.pairs', { count: pairCount })}`;

  root.innerHTML = `<section class="screen quick-screen" aria-label="${escapeHtml(i18n.t('quick.title'))}">
    ${topBar({ title: i18n.t('quick.title'), subtitle: i18n.t('quick.subtitle'), backLabel: i18n.t('common.back') })}
    <div class="quick-layout">
      <section class="quick-panel quick-themes-panel" aria-labelledby="quick-theme-title">
        <h2 class="panel-title" id="quick-theme-title">${icon('sparkle', { size: 19 })}${escapeHtml(i18n.t('quick.theme'))}</h2>
        <div class="theme-grid">
          ${CATEGORIES.map((category) => {
            const selected = category.id === choice.categoryId;
            return `<button type="button" class="theme-option ${selected ? 'is-selected' : ''}" data-theme="${category.id}" aria-pressed="${selected}">
              ${categoryPreview(category, i18n.locale, { count: 3 })}
              <span class="theme-name">${escapeHtml(i18n.t(`categories.${category.id}`))}</span>
            </button>`;
          }).join('')}
        </div>
      </section>

      <section class="quick-panel quick-options-panel" aria-labelledby="quick-size-title">
        <h2 class="panel-title" id="quick-size-title">${icon('grid', { size: 19 })}${escapeHtml(i18n.t('quick.size'))}</h2>
        <div class="board-size-grid">
          ${BOARD_SIZES.map((size) => {
            const selected = size.rows === choice.rows && size.cols === choice.cols;
            const pairs = (size.rows * size.cols) / 2;
            return `<button type="button" class="size-option ${selected ? 'is-selected' : ''}" data-size="${size.rows}x${size.cols}" aria-pressed="${selected}">
              <span class="size-shape" style="--r:${size.rows};--c:${size.cols}" aria-hidden="true">${Array.from({ length: Math.min(12, size.rows * size.cols) }, () => '<i></i>').join('')}</span>
              <span class="size-label">${size.rows} × ${size.cols}</span>
              <span class="size-pairs">${pairs} ${escapeHtml(i18n.t('common.pairs'))}</span>
            </button>`;
          }).join('')}
        </div>
        <p class="quick-summary" id="quick-summary">${escapeHtml(summary)}</p>
        <button type="button" class="button button-primary quick-start" id="quick-start">
          ${icon('play')}<span>${escapeHtml(i18n.t('quick.start'))}</span>
        </button>
        <button type="button" class="quick-custom-link" id="quick-custom">
          ${icon('image', { size: 18 })}<span>${escapeHtml(i18n.t('quick.customHint'))}</span><strong>${escapeHtml(i18n.t('quick.customAction'))}</strong>
        </button>
      </section>
    </div>
  </section>`;

  const update = () => {
    const pairs = (choice.rows * choice.cols) / 2;
    root.querySelectorAll('[data-theme]').forEach((button) => {
      const selected = button.dataset.theme === choice.categoryId;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    root.querySelectorAll('[data-size]').forEach((button) => {
      const selected = button.dataset.size === `${choice.rows}x${choice.cols}`;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const summaryElement = root.querySelector('#quick-summary');
    if (summaryElement) {
      summaryElement.textContent = `${i18n.t('quick.cards', { count: choice.rows * choice.cols })} · ${i18n.t('quick.pairs', { count: pairs })}`;
    }
    safeStorage.setJSON(QUICK_KEY, choice);
  };

  root.querySelectorAll('[data-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      choice = { ...choice, categoryId: button.dataset.theme };
      update();
    });
  });
  root.querySelectorAll('[data-size]').forEach((button) => {
    button.addEventListener('click', () => {
      const [rows, cols] = button.dataset.size.split('x').map(Number);
      choice = { ...choice, rows, cols };
      update();
    });
  });
  root.querySelector('[data-action="back"]')?.addEventListener('click', () => ctx.navigate('home'));
  root.querySelector('#quick-custom')?.addEventListener('click', () => ctx.navigate('decks'));
  root.querySelector('#quick-start')?.addEventListener('click', () => {
    const pairCount = (choice.rows * choice.cols) / 2;
    ctx.startGame({
      mode: 'quick',
      categoryId: choice.categoryId,
      rows: choice.rows,
      cols: choice.cols,
      parTime: getQuickParTime(pairCount),
      origin: 'quickplay',
    });
  });

  return () => {};
}
