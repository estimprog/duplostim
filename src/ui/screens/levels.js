import { countCompleted, LEVELS, TOTAL_LEVELS } from '../../core/levels.js';
import { getCategory } from '../../data/categories.js';
import { escapeHtml } from '../../core/utils.js';
import { adArea, starRow, topBar } from '../components.js';
import { icon } from '../icons.js';

export function renderLevels(ctx, root) {
  const { i18n, progress, ads } = ctx;
  const data = progress.get();
  const completed = countCompleted(data);
  const percentage = Math.round((completed / TOTAL_LEVELS) * 100);

  root.innerHTML = `<section class="screen levels-screen" aria-label="${escapeHtml(i18n.t('levels.title'))}">
    ${topBar({
      title: i18n.t('levels.title'),
      subtitle: i18n.t('levels.subtitle'),
      backLabel: i18n.t('common.back'),
      right: `<span class="levels-count">${escapeHtml(i18n.t('levels.progress', { done: completed, total: TOTAL_LEVELS }))}</span>`,
    })}
    <div class="levels-progress-wrap">
      <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percentage}">
        <span class="progress-fill" style="width:${percentage}%"></span>
      </div>
      <span class="progress-label">${percentage}%</span>
    </div>
    ${adArea(ads, 'levels-ad', i18n.t('levels.ad'), { allowed: ctx.consent?.has('ads') })}
    <div class="levels-scroll">
      <div class="level-grid">
        ${LEVELS.map((level) => {
          const unlocked = progress.isUnlocked(level.id);
          const entry = progress.getLevel(level.id);
          const category = getCategory(level.categoryId);
          const categoryName = i18n.t(`categories.${category.id}`);
          const starCount = entry?.stars ?? 0;
          const label = unlocked
            ? `${i18n.t('common.level')} ${level.id} · ${categoryName} · ${i18n.t('levels.stars', { count: starCount })}`
            : `${i18n.t('common.level')} ${level.id} · ${i18n.t('levels.locked')}`;
          return `<button type="button" class="level-tile ${unlocked ? 'is-unlocked' : 'is-locked'} ${entry ? 'is-complete' : ''}"
              data-level="${level.id}" ${unlocked ? '' : 'disabled'} aria-label="${escapeHtml(label)}"
              style="--level-color:${category.color};--level-soft:${category.soft};--level-index:${level.id}">
            <span class="level-tile-top">
              <span class="level-number">${level.id}</span>
              ${unlocked ? `<span class="level-theme-mark" aria-hidden="true">${category.items[0]?.svg ?? ''}</span>` : `<span class="level-lock">${icon('lock', { size: 19 })}</span>`}
            </span>
            <span class="level-tile-bottom">
              ${unlocked ? starRow(starCount, { size: 16 }) : `<span class="level-locked-text">${escapeHtml(i18n.t('levels.locked'))}</span>`}
            </span>
            <span class="level-category-dot" aria-hidden="true"></span>
          </button>`;
        }).join('')}
      </div>
    </div>
  </section>`;

  root.querySelector('[data-action="back"]')?.addEventListener('click', () => ctx.navigate('home'));
  root.querySelectorAll('[data-level]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      ctx.startLevel(Number(button.dataset.level));
    });
  });
  requestAnimationFrame(() => {
    const adContainer = root.querySelector('#levels-ad');
    if (adContainer && root.isConnected) ads.mount(adContainer, 'levels');
  });
  return () => {};
}
