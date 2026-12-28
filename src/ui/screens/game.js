import { buildBoardCards } from '../../core/board.js';
import { MemoryGame } from '../../core/gameEngine.js';
import { getLevel, getNextLevel, TOTAL_LEVELS } from '../../core/levels.js';
import { computeBoardMetrics } from '../../core/layout.js';
import { escapeHtml } from '../../core/utils.js';
import { getCategory } from '../../data/categories.js';
import { formatClock } from '../../i18n/index.js';
import { adArea, bindHoldButton, holdButton } from '../components.js';
import { icon, starIcon } from '../icons.js';

export function renderGame(ctx, root, params = {}) {
  const { i18n, progress, audio, orientation, ads, confetti } = ctx;
  const mode = params.mode ?? 'level';
  const level = mode === 'level' ? getLevel(params.levelId) : null;
  if (mode === 'level' && !level) {
    renderGameError(ctx, root);
    return () => {};
  }

  const rows = level?.rows ?? params.rows ?? 4;
  const cols = level?.cols ?? params.cols ?? 4;
  const category = level ? getCategory(level.categoryId) : params.categoryId ? getCategory(params.categoryId) : null;
  const customDeck = mode === 'custom' ? params.deck : null;
  const deckName = params.deckName ?? customDeck?.name ?? i18n.t('game.custom');
  const themeName = category ? i18n.t(`categories.${category.id}`) : deckName;
  const parTime = level?.parTime ?? params.parTime ?? 60;
  const origin = params.origin ?? (mode === 'level' ? 'levels' : mode === 'custom' ? 'decks' : 'quickplay');

  let board;
  try {
    board = buildBoardCards({
      rows,
      cols,
      category,
      customDeck,
      locale: i18n.locale,
    });
  } catch {
    renderGameError(ctx, root);
    return () => {};
  }

  const modeLabel =
    mode === 'level'
      ? i18n.t('game.level', { n: level.id })
      : mode === 'custom'
        ? i18n.t('game.custom')
        : i18n.t('game.quick');

  const soundLabel = audio.muted ? i18n.t('home.soundOff') : i18n.t('home.soundOn');
  const fullscreenLabel = orientation.isFullscreen() ? i18n.t('home.exitFullscreen') : i18n.t('home.fullscreen');

  root.innerHTML = `<section class="screen game-screen" data-game-mode="${escapeHtml(mode)}">
    <header class="game-hud">
      <button type="button" class="icon-button game-pause-button" id="game-pause-button" aria-label="${escapeHtml(i18n.t('game.pause'))}">${icon('pause')}</button>
      <div class="game-heading">
        <span class="game-kicker">${escapeHtml(modeLabel)}</span>
        <strong>${escapeHtml(themeName)}</strong>
      </div>
      <div class="hud-stats" aria-live="off">
        <span class="hud-stat" title="${escapeHtml(i18n.t('game.time'))}">${icon('clock', { size: 18 })}<span data-hud="time">00:00</span></span>
        <span class="hud-stat" title="${escapeHtml(i18n.t('game.moves'))}">${icon('moves', { size: 18 })}<span data-hud="moves">0</span></span>
        <span class="hud-stat hud-score" title="${escapeHtml(i18n.t('game.score'))}">${icon('star', { size: 18 })}<span data-hud="score">0</span></span>
      </div>
    </header>
    <main class="game-stage" id="game-stage">
      <div class="board-wrap" id="board-wrap">
        <div class="memory-board" id="memory-board" role="group" aria-label="${escapeHtml(themeName)}"></div>
      </div>
    </main>
    <div class="combo-pop" id="combo-pop" hidden></div>
    <div class="game-toast" id="game-toast" role="status" aria-live="polite"></div>

    <div class="pause-overlay" id="pause-overlay" hidden>
      <div class="pause-card">
        <span class="pause-illustration">${icon('pause', { size: 38 })}</span>
        <h2>${escapeHtml(i18n.t('game.paused'))}</h2>
        <button type="button" class="button button-primary pause-resume" id="pause-resume">${icon('play')}<span>${escapeHtml(i18n.t('game.resume'))}</span></button>
        <div class="pause-icon-row">
          <button type="button" class="icon-button" data-action="toggle-sound" aria-label="${escapeHtml(soundLabel)}">${icon(audio.muted ? 'mute' : 'volume')}</button>
          ${orientation.canFullscreen() ? `<button type="button" class="icon-button" data-action="toggle-fullscreen" aria-label="${escapeHtml(fullscreenLabel)}">${icon(orientation.isFullscreen() ? 'exitFullscreen' : 'fullscreen')}</button>` : ''}
        </div>
        ${holdButton({ id: 'hold-restart', label: i18n.t('game.holdRestart'), iconName: 'refresh', variant: 'secondary' })}
        ${holdButton({ id: 'hold-exit', label: i18n.t('game.holdExit'), iconName: 'back', variant: 'danger' })}
      </div>
    </div>
  </section>`;

  const boardElement = root.querySelector('#memory-board');
  const boardWrap = root.querySelector('#board-wrap');
  const stage = root.querySelector('#game-stage');
  const pauseOverlay = root.querySelector('#pause-overlay');
  const pauseButton = root.querySelector('#game-pause-button');
  const comboPop = root.querySelector('#combo-pop');
  const gameToast = root.querySelector('#game-toast');
  const timeHud = root.querySelector('[data-hud="time"]');
  const movesHud = root.querySelector('[data-hud="moves"]');
  const scoreHud = root.querySelector('[data-hud="score"]');

  boardElement.style.setProperty('--rows', rows);
  boardElement.style.setProperty('--cols', cols);
  const backColors = category?.back ?? ['#8b6bff', '#ff6f91', '#ff9f43'];
  boardElement.style.setProperty('--back-a', backColors[0]);
  boardElement.style.setProperty('--back-b', backColors[1]);
  boardElement.style.setProperty('--back-c', backColors[2]);
  boardElement.innerHTML = board.cards
    .map((card, index) => {
      const front =
        card.kind === 'image'
          ? `<span class="memory-photo"><img src="${escapeHtml(card.dataUrl)}" alt="" draggable="false" /></span>`
          : card.svg;
      return `<button type="button" class="memory-card" data-index="${index}" aria-label="${escapeHtml(i18n.t('game.cardHidden', { n: index + 1 }))}" aria-pressed="false" style="--deal-index:${index}">
        <span class="memory-card-inner">
          <span class="memory-face memory-back" aria-hidden="true">
            <span class="card-back-logo">D!</span>
            <span class="card-back-spark card-back-spark-1">✦</span>
            <span class="card-back-spark card-back-spark-2">✦</span>
          </span>
          <span class="memory-face memory-front" aria-hidden="true">${front}</span>
        </span>
      </button>`;
    })
    .join('');
  const cardNodes = [...boardElement.querySelectorAll('.memory-card')];

  let mismatchTimer = null;
  let toastTimer = null;
  let comboPopTimer = null;
  let won = false;

  const updateHud = () => {
    if (timeHud) timeHud.textContent = formatClock(engine.getElapsedSeconds());
    if (movesHud) movesHud.textContent = String(engine.moves);
    if (scoreHud) scoreHud.textContent = i18n.formatNumber(engine.score);
  };

  const showToast = (text, tone = 'success') => {
    if (!gameToast) return;
    if (toastTimer) clearTimeout(toastTimer);
    gameToast.textContent = text;
    gameToast.className = `game-toast is-visible is-${tone}`;
    toastTimer = setTimeout(() => {
      gameToast.className = 'game-toast';
      toastTimer = null;
    }, 900);
  };

  const showCombo = (multiplier, streak) => {
    if (!comboPop || streak < 2) return;
    if (comboPopTimer) clearTimeout(comboPopTimer);
    const rounded = Number(multiplier.toFixed(2)).toString();
    comboPop.textContent = i18n.t('game.combo', { mult: rounded });
    comboPop.hidden = false;
    comboPop.classList.remove('is-visible');
    void comboPop.offsetWidth;
    comboPop.classList.add('is-visible');
    comboPopTimer = setTimeout(() => {
      comboPop.hidden = true;
      comboPop.classList.remove('is-visible');
      comboPopTimer = null;
    }, 800);
  };

  const handleEvent = (event) => {
    if (event.type === 'start') {
      updateHud();
      return;
    }
    if (event.type === 'tick') {
      if (timeHud) timeHud.textContent = formatClock(Math.ceil(event.elapsedMs / 1000));
      return;
    }
    if (event.type === 'flip') {
      const card = cardNodes[event.index];
      const data = board.cards[event.index];
      if (card) {
        card.classList.add('is-flipped');
        card.setAttribute('aria-pressed', 'true');
        card.setAttribute('aria-label', data.label ?? i18n.t('game.cardHidden', { n: event.index + 1 }));
      }
      audio.flip();
      return;
    }
    if (event.type === 'match') {
      audio.match(event.streak);
      for (const index of event.indices) {
        const card = cardNodes[index];
        if (!card) continue;
        card.classList.add('is-matched', 'is-flipped');
        card.disabled = true;
        card.setAttribute('aria-pressed', 'true');
      }
      updateHud();
      showCombo(event.multiplier, event.streak);
      showToast(i18n.t('game.match'), 'success');
      return;
    }
    if (event.type === 'mismatch') {
      audio.error();
      for (const index of event.indices) cardNodes[index]?.classList.add('is-wrong');
      updateHud();
      showToast(i18n.t('game.noMatch'), 'soft');
      if (mismatchTimer) clearTimeout(mismatchTimer);
      mismatchTimer = setTimeout(() => {
        mismatchTimer = null;
        engine.clearMismatch();
      }, 720);
      return;
    }
    if (event.type === 'unflip') {
      cardNodes.forEach((card, index) => {
        if (!card || card.classList.contains('is-matched')) return;
        if (card.classList.contains('is-wrong')) {
          card.classList.remove('is-flipped', 'is-wrong');
          card.setAttribute('aria-pressed', 'false');
          card.setAttribute('aria-label', i18n.t('game.cardHidden', { n: index + 1 }));
        }
      });
      return;
    }
    if (event.type === 'win') {
      handleWin(event);
    }
  };

  const engine = new MemoryGame({
    rows,
    cols,
    cards: board.cards,
    mode,
    levelId: level?.id ?? null,
    categoryId: category?.id ?? null,
    deckName,
    parTime,
    onEvent: handleEvent,
  });

  const handleWin = (result) => {
    if (won) return;
    won = true;
    audio.win();
    let record = null;
    if (mode === 'level' && level) {
      record = progress.recordLevelResult(level.id, {
        stars: result.stars,
        score: result.score,
        time: result.time,
        moves: result.moves,
        matches: result.matches,
      });
    }
    setTimeout(() => confetti.burst({ count: 150 }), 120);
    openCompleteModal(result, record);
  };

  const fitBoard = () => {
    const availableWidth = boardWrap.clientWidth;
    const availableHeight = boardWrap.clientHeight;
    if (!availableWidth || !availableHeight) return;
    const metrics = computeBoardMetrics({ availableWidth, availableHeight, rows, cols });
    boardElement.style.setProperty('--card-w', `${metrics.cardWidth}px`);
    boardElement.style.setProperty('--card-h', `${metrics.cardHeight}px`);
    boardElement.style.setProperty('--board-gap', `${metrics.gap}px`);
    boardElement.style.setProperty('--card-font', `${Math.max(7, metrics.cardWidth * 0.22).toFixed(1)}px`);
  };

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitBoard) : null;
  resizeObserver?.observe(boardWrap);
  window.addEventListener('resize', fitBoard);
  requestAnimationFrame(fitBoard);

  const onVisibility = () => {
    if (document.hidden) engine.pause('hidden');
    else engine.resume('hidden');
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onOrientation = (event) => {
    if (event.detail.portrait) engine.pause('orientation');
    else engine.resume('orientation');
  };
  orientation.addEventListener('orientationchange', onOrientation);

  const openPause = () => {
    if (engine.state !== 'playing') return;
    engine.pause('manual');
    pauseOverlay.hidden = false;
    stage.inert = true;
    pauseOverlay.querySelector('#pause-resume')?.focus();
  };
  const closePause = () => {
    pauseOverlay.hidden = true;
    stage.inert = false;
    engine.resume('manual');
    pauseButton?.focus();
  };

  pauseButton?.addEventListener('click', openPause);
  root.querySelector('#pause-resume')?.addEventListener('click', closePause);
  const cleanupRestartHold = bindHoldButton(root.querySelector('#hold-restart'), {
    onComplete: () => ctx.rerender(),
  });
  const cleanupExitHold = bindHoldButton(root.querySelector('#hold-exit'), {
    onComplete: () => ctx.navigate(origin),
  });

  boardElement.addEventListener('click', (event) => {
    const card = event.target.closest('.memory-card');
    if (!card || card.disabled) return;
    engine.flip(Number(card.dataset.index));
  });

  engine.start();
  if (orientation.checkPortrait()) engine.pause('orientation');

  function openCompleteModal(result, record) {
    const isAll = mode === 'level' && level?.id === TOTAL_LEVELS;
    const next = mode === 'level' ? getNextLevel(level.id) : null;
    const title = isAll ? i18n.t('complete.allTitle') : mode === 'level' ? i18n.t('complete.title') : i18n.t('complete.quickTitle');
    const actions = [];
    if (mode === 'level') {
      if (next && !isAll) {
        actions.push({
          label: i18n.t('complete.next'),
          variant: 'primary',
          iconName: 'arrow',
          onClick: () => ctx.startLevel(next.id),
        });
      } else {
        actions.push({
          label: i18n.t('complete.map'),
          variant: 'primary',
          iconName: 'levels',
          onClick: () => ctx.navigate('levels'),
        });
      }
      actions.push({
        label: i18n.t('complete.replay'),
        variant: 'secondary',
        iconName: 'refresh',
        onClick: () => ctx.rerender(),
      });
      if (next && !isAll) {
        actions.push({
          label: i18n.t('complete.map'),
          variant: 'ghost',
          iconName: 'levels',
          onClick: () => ctx.navigate('levels'),
        });
      }
    } else {
      actions.push({
        label: i18n.t('complete.replay'),
        variant: 'primary',
        iconName: 'refresh',
        onClick: () => ctx.rerender(),
      });
      actions.push({
        label: i18n.t('complete.change'),
        variant: 'secondary',
        iconName: 'grid',
        onClick: () => ctx.navigate(mode === 'custom' ? 'decks' : 'quickplay'),
      });
      actions.push({
        label: i18n.t('complete.menu'),
        variant: 'ghost',
        iconName: 'home',
        onClick: () => ctx.navigate('home'),
      });
    }

    const body = document.createElement('div');
    body.className = 'complete-panel';
    body.innerHTML = `<div class="complete-stars" aria-label="${escapeHtml(i18n.t('complete.stars', { count: result.stars }))}">
        ${[1, 2, 3].map((index) => `<span class="complete-star complete-star-${index} ${index <= result.stars ? 'is-earned' : ''}">${starIcon(index <= result.stars, { size: 54 })}</span>`).join('')}
      </div>
      <p class="complete-label">${escapeHtml(isAll ? i18n.t('complete.allText') : i18n.t('complete.stars', { count: result.stars }))}</p>
      <div class="complete-stats">
        <div class="complete-stat">${icon('clock', { size: 20 })}<span>${escapeHtml(i18n.t('complete.time'))}</span><strong>${formatClock(result.time)}</strong></div>
        <div class="complete-stat">${icon('moves', { size: 20 })}<span>${escapeHtml(i18n.t('complete.moves'))}</span><strong>${result.moves}</strong></div>
        <div class="complete-stat">${icon('star', { size: 20 })}<span>${escapeHtml(i18n.t('complete.score'))}</span><strong>${i18n.formatNumber(result.score)}</strong></div>
      </div>
      ${record?.isNewBest ? `<span class="record-badge">${icon('trophy', { size: 18 })}${escapeHtml(i18n.t('complete.best'))}</span>` : ''}
      ${adArea(ads, 'complete-ad', i18n.t('complete.ad'), { allowed: ctx.consent?.has('ads') })}`;

    ctx.openModal({
      title,
      iconName: isAll ? 'trophy' : 'star',
      body,
      actions,
      dismissible: false,
      className: 'complete-modal',
      onMount: (dialog) => {
        const adContainer = dialog.querySelector('#complete-ad');
        if (adContainer) ads.mount(adContainer, 'complete');
      },
    });
  }

  function renderGameError(context, target) {
    target.innerHTML = `<section class="screen game-screen game-screen-error">
      <div class="empty-state">
        <span class="empty-icon">${icon('warning', { size: 42 })}</span>
        <h1>${escapeHtml(context.i18n.t('errors.game'))}</h1>
        <button type="button" class="button button-primary" data-error-home>${icon('home')}<span>${escapeHtml(context.i18n.t('complete.menu'))}</span></button>
      </div>
    </section>`;
    target.querySelector('[data-error-home]')?.addEventListener('click', () => context.navigate('home'));
  }

  return () => {
    engine.destroy();
    resizeObserver?.disconnect();
    window.removeEventListener('resize', fitBoard);
    document.removeEventListener('visibilitychange', onVisibility);
    orientation.removeEventListener('orientationchange', onOrientation);
    if (mismatchTimer) clearTimeout(mismatchTimer);
    if (toastTimer) clearTimeout(toastTimer);
    if (comboPopTimer) clearTimeout(comboPopTimer);
    cleanupRestartHold();
    cleanupExitHold();
  };
}
