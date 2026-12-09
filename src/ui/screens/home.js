import { countCompleted, countStars, TOTAL_LEVELS } from '../../core/levels.js';
import { escapeHtml } from '../../core/utils.js';
import { fetchVisitCount } from '../../services/analytics.js';
import { fullscreenButton, languageSwitcher, soundButton } from '../components.js';
import { icon, starIcon } from '../icons.js';
import { openAboutPanel, openLegalPanel } from '../appModals.js';

export function renderHome(ctx, root) {
  const { i18n, progress, audio, orientation } = ctx;
  const data = progress.get();
  const completed = countCompleted(data);
  const stars = countStars(data);
  let active = true;

  root.innerHTML = `<section class="screen home-screen" aria-labelledby="home-title">
    <header class="home-topbar">
      <div class="home-brand-mini">
        <img src="./favicon.svg" alt="" width="30" height="30" />
        <span>DuploStim!</span>
      </div>
      <div class="home-top-actions">
        ${languageSwitcher(i18n)}
        ${soundButton(audio, i18n)}
        ${fullscreenButton(orientation, i18n)}
      </div>
    </header>

    <div class="home-main">
      <div class="home-hero">
        <div class="hero-logo-wrap" aria-hidden="true">
          <img class="hero-logo" src="./favicon.svg" alt="" />
          <span class="hero-spark hero-spark-1">✦</span>
          <span class="hero-spark hero-spark-2">✦</span>
        </div>
        <div class="hero-copy">
          <p class="eyebrow">${escapeHtml(i18n.t('app.madeFor'))}</p>
          <h1 id="home-title" class="hero-title">Duplo<span>Stim!</span></h1>
          <p class="hero-tagline">${escapeHtml(i18n.t('app.tagline'))}</p>
          <p class="hero-subtitle">${escapeHtml(i18n.t('app.subtitle'))}</p>
          <div class="hero-progress" aria-label="${escapeHtml(i18n.t('home.progress', { done: completed, total: TOTAL_LEVELS, stars }))}">
            <span class="hero-progress-stars">${starIcon(true, { size: 18 })}<strong>${stars}</strong></span>
            <span class="hero-progress-divider"></span>
            <span>${escapeHtml(i18n.t('home.progress', { done: completed, total: TOTAL_LEVELS, stars }))}</span>
          </div>
        </div>
      </div>

      <nav class="home-menu" aria-label="${escapeHtml(i18n.t('nav.home'))}">
        <button type="button" class="menu-card menu-card-levels" data-go="levels">
          <span class="menu-icon">${icon('levels', { size: 28 })}</span>
          <span class="menu-text">
            <strong>${escapeHtml(i18n.t('home.playLevels'))}</strong>
            <small>${escapeHtml(i18n.t('home.playLevelsDesc'))}</small>
          </span>
          <span class="menu-arrow">${icon('arrow')}</span>
        </button>
        <button type="button" class="menu-card menu-card-quick" data-go="quickplay">
          <span class="menu-icon">${icon('quick', { size: 28 })}</span>
          <span class="menu-text">
            <strong>${escapeHtml(i18n.t('home.quickPlay'))}</strong>
            <small>${escapeHtml(i18n.t('home.quickPlayDesc'))}</small>
          </span>
          <span class="menu-arrow">${icon('arrow')}</span>
        </button>
        <button type="button" class="menu-card menu-card-decks" data-go="decks">
          <span class="menu-icon">${icon('decks', { size: 28 })}</span>
          <span class="menu-text">
            <strong>${escapeHtml(i18n.t('home.myDecks'))}</strong>
            <small>${escapeHtml(i18n.t('home.myDecksDesc'))}</small>
          </span>
          <span class="menu-arrow">${icon('arrow')}</span>
        </button>
      </nav>
    </div>

    <footer class="home-footer">
      <span class="visit-pill" id="visit-counter" hidden></span>
      <button type="button" class="footer-link" data-go="backup">
        ${icon('upload', { size: 17 })}<span>${escapeHtml(i18n.t('backup.title'))}</span>
      </button>
      <button type="button" class="footer-link" data-open="about">
        ${icon('info', { size: 17 })}<span>${escapeHtml(i18n.t('home.about'))}</span>
      </button>
      <button type="button" class="footer-link" data-open="legal">
        ${icon('lock', { size: 17 })}<span>${escapeHtml(i18n.t('legal.title'))}</span>
      </button>
      <span class="footer-made">${escapeHtml(i18n.t('app.madeFor'))}</span>
    </footer>
  </section>`;

  root.querySelectorAll('[data-go]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate(button.dataset.go));
  });
  root.querySelector('[data-open="about"]')?.addEventListener('click', () => openAboutPanel(ctx));
  root.querySelector('[data-open="legal"]')?.addEventListener('click', () => openLegalPanel(ctx, 'privacy'));

  const visitElement = root.querySelector('#visit-counter');
  if (ctx.consent?.has('analytics')) {
    fetchVisitCount().then((count) => {
      if (!active || count == null || !visitElement) return;
      visitElement.textContent = i18n.t('home.visits', { count: i18n.formatNumber(count) });
      visitElement.hidden = false;
    });
  }

  return () => {
    active = false;
  };
}
