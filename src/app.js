import { createFeedback } from './styles/vendor/quiet-grid/quiet-grid-feedback.js';
import { BUILD_ID, BUILD_STAMPED } from './build.js';
import { BRAND, DS_VERSION, VERSION } from './engine/brand.js';
import { BALL_MARKS, COLOR_NAMES, PHASE, REASON } from './engine/constants.js';
import { createGame, move, reachable, undo } from './engine/game.js';
import { shortestPath } from './engine/board.js';
import { getLocale, initI18n, legalUrl, plural, t } from './i18n/index.js';
import { loadSettings, saveSettings } from './storage/settings.js';
import { clearGame, loadGame, saveGame } from './storage/save.js';
import {
  bestFor,
  loadStats,
  recordGame,
  recordStarted,
  resetStats,
} from './storage/stats.js';
import { createBoard } from './ui/board.js';
import { homeModel } from './ui/home.js';
import { pauseModel } from './ui/pause.js';
import { resultModel } from './ui/result.js';
import { renderStats } from './ui/stats.js';
import { createEffects } from './ui/effects.js';
import { formatNumber } from './ui/format.js';
import { CUE, quietLinesKit } from './audio/feedback-kit.js';

const $ = (id) => document.getElementById(id);

const root = document.documentElement;
const homeScreen = $('home-screen');
const gameScreen = $('game-screen');
const homeContinue = $('home-continue');
const homeContinueLabel = $('home-continue-label');
const homeContinueMeta = $('home-continue-meta');
const homePlayButtons = [...document.querySelectorAll('[data-colors]')];
const homeStats = $('home-stats');
const homeSettings = $('home-settings');
const homeHow = $('home-how');
const gameScore = $('game-score');
const gameBest = $('game-best');
const gamePause = $('game-pause');
const nextBalls = $('next-balls');
const gameUndo = $('game-undo');
const undoCount = $('undo-count');
const gameStatus = $('game-status');
const boardMount = $('board');

const pauseDialog = $('pause-dialog');
const pauseMeta = $('pause-meta');
const pauseBody = $('pause-body');
const pauseResume = $('pause-resume');
const pauseHome = $('pause-home');
const pauseRestart = $('pause-restart');
const pauseStats = $('pause-stats');
const pauseSettings = $('pause-settings');
const pauseHow = $('pause-how');

const settingsDialog = $('settings-dialog');
const settingsClose = $('settings-close');
const settingsDone = $('settings-done');
const settingsSound = $('settings-sound');
const settingsHaptics = $('settings-haptics');
const settingsVolume = $('settings-volume');
const settingsVolumeValue = $('settings-volume-value');
const settingsHapticsHint = $('settings-haptics-hint');
const settingsReset = $('settings-reset');
const settingsBuild = $('settings-build');
const themeButtons = [...settingsDialog.querySelectorAll('[data-setting="theme"]')];
const motionButtons = [...settingsDialog.querySelectorAll('[data-setting="reduceMotion"]')];
const languageButtons = [...settingsDialog.querySelectorAll('[data-lang]')];

const statsDialog = $('stats-dialog');
const statsBody = $('stats-body');
const statsClose = $('stats-close');
const statsDone = $('stats-done');

const infoDialog = $('info-dialog');
const infoTitle = $('info-title');
const infoBody = $('info-body');
const infoClose = $('info-close');
const infoDone = $('info-done');

const confirmDialog = $('confirm-dialog');
const confirmTitle = $('confirm-title');
const confirmText = $('confirm-text');
const confirmClose = $('confirm-close');
const confirmCancel = $('confirm-cancel');
const confirmOk = $('confirm-ok');

const resultDialog = $('result-dialog');
const resultKicker = $('result-kicker');
const resultTitle = $('result-title');
const resultText = $('result-text');
const resultScore = $('result-score');
const resultLines = $('result-lines');
const resultBalls = $('result-balls');
const resultBest = $('result-best');
const resultHome = $('result-home');
const resultNew = $('result-new');

const HOW_TO_PLAY = { titleKey: 'info.howTitle', bodyKey: 'info.howBody' };
const NEW_GAME_CONFIRM = {
  titleKey: 'confirm.newTitle',
  textKey: 'confirm.newText',
  okKey: 'confirm.ok',
};
const RESET_STATS_CONFIRM = {
  titleKey: 'confirm.resetTitle',
  textKey: 'confirm.resetText',
  okKey: 'confirm.resetOk',
  danger: true,
};

let prefs = loadSettings();
const langParam = new URLSearchParams(location.search).get('lang');
initI18n(langParam || prefs.lang);

let stats = loadStats();
let savedGame = loadGame();
let state = null;
let selected = null;
let reachableCells = new Set();
let transient = { dropped: new Set(), cleared: new Set(), lastMove: null };
let transientTimer = 0;
let resultTimer = 0;
let confirmCallback = null;
let confirmView = null;
let infoView = HOW_TO_PLAY;
let resultStats = null;
let resultNewPending = false;
let feedback = null;
let lastInput = 'keyboard';
let displayCells = null;
let displayNext = null;
let hiddenBall = null;
let lineHighlight = new Set();
let fxLock = false;
let statusView = { key: 'status.tap', params: null, tone: '', suffixKey: null };

const board = createBoard({ mount: boardMount, onActivate: handleActivate });
const effects = createEffects({ board });

/* --------------------------------------------------------------- theme --- */

function prefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function applyTheme() {
  const resolved = prefs.theme === 'system' ? (prefersDark() ? 'dark' : 'light') : prefs.theme;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
  root.dataset.dsTheme = resolved === 'dark' ? 'quiet-lines-dark' : 'quiet-lines';
  const reduced =
    prefs.reduceMotion === 'on' ||
    (prefs.reduceMotion === 'system' && prefersReducedMotion());
  root.dataset.motion = reduced ? 'reduced' : 'full';
}

/* --------------------------------------------------------------- sound --- */

feedback = createFeedback({
  cueKit: quietLinesKit,
  sound: prefs.sound,
  music: false,
  haptics: prefs.haptics,
  volume: prefs.volume,
  storage: {
    load: () => loadSettings(),
    save: (next) => {
      const merged = saveSettings(next);
      prefs = { ...prefs, ...next };
      return merged;
    },
  },
  onStatus: (status) => {
    prefs = { ...prefs, ...status.settings };
    syncSettings();
  },
  onChange: (next) => {
    prefs = { ...prefs, ...next };
    syncSettings();
  },
});

function play(cue, delay = 0) {
  if (feedback) feedback.play(cue, delay);
}

function vibrate(cue) {
  if (feedback) feedback.vibrate(cue);
}

function hapticsHint() {
  switch (feedback?.getState().haptics.reason) {
    case 'ios':
      return t('settings.hintIos');
    case 'android-firefox':
      return t('settings.hintAndroidFirefox');
    case 'no-api':
      return t('settings.hintNoApi');
    default:
      return t('settings.hintDefault');
  }
}

function syncSettings() {
  if (!feedback) return;
  const current = feedback.getSettings();
  prefs = { ...prefs, ...current };

  settingsSound.setAttribute('aria-checked', String(current.sound));
  settingsHaptics.setAttribute('aria-checked', String(current.haptics));

  const supported = Boolean(feedback.getState().haptics.supported);
  settingsHaptics.disabled = !supported;
  settingsHaptics.setAttribute('aria-disabled', String(!supported));
  settingsHapticsHint.hidden = supported;
  settingsHapticsHint.textContent = supported ? '' : hapticsHint();

  settingsVolume.value = String(current.volume);
  settingsVolumeValue.textContent = String(current.volume);
  settingsVolume.style.setProperty('--_fill', `${current.volume}%`);

  for (const button of themeButtons) {
    button.setAttribute('aria-pressed', String(prefs.theme === button.dataset.value));
  }
  for (const button of motionButtons) {
    button.setAttribute(
      'aria-pressed',
      String(prefs.reduceMotion === button.dataset.value),
    );
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(getLocale() === button.dataset.lang));
  }

  settingsBuild.textContent = `${BRAND} ${VERSION} · build ${
    BUILD_STAMPED ? BUILD_ID : 'dev'
  } · Quiet Grid ${DS_VERSION}`;
}

/* ---------------------------------------------------------------- view --- */

function localizeStatic(scope = document) {
  for (const node of scope.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of scope.querySelectorAll('[data-i18n-html]')) {
    node.innerHTML = t(node.dataset.i18nHtml, {
      creditsUrl: legalUrl('credits'),
      privacyUrl: legalUrl('privacy'),
    });
  }
  for (const node of scope.querySelectorAll('[data-i18n-aria-label]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
  }
}

function syncDocumentMeta() {
  document.title = BRAND;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', t('meta.description'));
}

function renderStatus() {
  let text = t(statusView.key, statusView.params || {});
  if (statusView.suffixKey) text += t(statusView.suffixKey);
  gameStatus.textContent = text;
  gameStatus.classList.remove(
    'ds-status--accent',
    'ds-status--warning',
    'ds-status--danger',
  );
  if (statusView.tone) gameStatus.classList.add(`ds-status--${statusView.tone}`);
}

function setStatus(key, params = null, tone = '', suffixKey = null) {
  statusView = { key, params, tone, suffixKey };
  renderStatus();
}

function renderNext(queue = null) {
  nextBalls.replaceChildren();
  const next = Array.isArray(queue) ? queue : state?.next;
  if (!next) {
    nextBalls.setAttribute('aria-label', t('game.nextColours'));
    return;
  }
  const labels = next.map((color) => t(`colours.${COLOR_NAMES[color]}`));
  nextBalls.setAttribute('aria-label', t('game.nextColoursList', { colours: labels.join(', ') }));
  for (const color of next) {
    const ball = document.createElement('span');
    ball.className = `lines-ball lines-ball--${color}`;
    ball.setAttribute('aria-hidden', 'true');
    const mark = document.createElement('span');
    mark.className = 'lines-ball__mark';
    mark.textContent = BALL_MARKS[color];
    ball.append(mark);
    nextBalls.append(ball);
  }
}

function renderGame() {
  if (!state) return;
  gameScore.textContent = formatNumber(state.score);
  gameBest.textContent = formatNumber(Math.max(bestFor(stats, state.colors), state.score));
  undoCount.textContent = String(state.undoLeft);
  const undoDisabled = state.phase !== PHASE.PLAYING || state.undoLeft <= 0;
  gameUndo.disabled = undoDisabled;
  gameUndo.setAttribute(
    'aria-label',
    undoDisabled
      ? t('game.undoUnavailable')
      : t('game.undoAria', {
          count: state.undoLeft,
          unit: plural(state.undoLeft, 'undoUnit'),
        }),
  );
  renderNext(displayNext || state.next);
  const boardState = displayCells ? { ...state, cells: displayCells } : state;
  board.render(boardState, {
    cells: displayCells,
    selected,
    reachable: reachableCells,
    dropped: transient.dropped,
    cleared: transient.cleared,
    highlight: lineHighlight,
    hiddenBall,
    lastMove: transient.lastMove,
  });
  if (fxLock) gameUndo.disabled = true;
}

function refreshHome() {
  const model = homeModel(savedGame);
  homeContinue.hidden = !model.continue;
  homeContinue.classList.toggle('ds-home__row--primary', Boolean(model.continue));

  if (model.continue) {
    homeContinueLabel.textContent = model.continue.label;
    homeContinueMeta.textContent = model.continue.meta;
  } else {
    homeContinueMeta.textContent = '';
  }

  for (const item of model.difficulties) {
    const button = homePlayButtons.find(
      (candidate) => candidate.dataset.colors === String(item.colors),
    );
    if (!button) continue;
    button.classList.toggle('ds-home__row--primary', item.primary);
    const label = button.querySelector('.ds-home__label');
    if (label) label.textContent = item.label;
  }
}

function focusHomePrimary() {
  const target =
    savedGame && !homeContinue.hidden
      ? homeContinue
      : homePlayButtons.find((button) => button.classList.contains('ds-home__row--primary')) ||
        homePlayButtons[0];
  target.focus({ preventScroll: true });
}

function showHome({ focus = true } = {}) {
  resetDisplay();
  gameScreen.hidden = true;
  homeScreen.hidden = false;
  refreshHome();
  if (focus) focusHomePrimary();
}

function firstBallIndex() {
  const index = state ? state.cells.findIndex((cell) => cell !== null) : -1;
  return index >= 0 ? index : 40;
}

function showGame({ focusBoard = true } = {}) {
  homeScreen.hidden = true;
  gameScreen.hidden = false;
  renderGame();
  if (focusBoard) {
    board.focus(Number.isInteger(selected) ? selected : firstBallIndex());
  } else {
    gameScreen.focus({ preventScroll: true });
  }
}

function clearTransient() {
  window.clearTimeout(transientTimer);
  transient = { dropped: new Set(), cleared: new Set(), lastMove: null };
}

function setTransient({ dropped = [], cleared = [], lastMove = null } = {}) {
  window.clearTimeout(transientTimer);
  transient = {
    dropped: new Set(dropped),
    cleared: new Set(cleared),
    lastMove,
  };
}

function scheduleTransientClear(ms = 280) {
  window.clearTimeout(transientTimer);
  transientTimer = window.setTimeout(() => {
    transient = { dropped: new Set(), cleared: new Set(), lastMove: null };
    if (!fxLock) renderGame();
  }, ms);
}

function resetDisplay() {
  window.clearTimeout(transientTimer);
  displayCells = null;
  displayNext = null;
  hiddenBall = null;
  lineHighlight = new Set();
  fxLock = false;
  effects.cancel();
  clearTransient();
}

function persist() {
  if (state && state.phase === PHASE.PLAYING) {
    saveGame(state);
    savedGame = state;
  } else {
    clearGame();
    savedGame = null;
  }
}

/* --------------------------------------------------------------- flow --- */

function newGame({ colors = 7, focusBoard = true } = {}) {
  window.clearTimeout(resultTimer);
  resetDisplay();
  state = createGame({ colors });
  selected = null;
  reachableCells = new Set();
  saveGame(state);
  savedGame = state;
  showGame({ focusBoard });
  setStatus('status.choose');
  play(CUE.start);
}

function continueGame({ focusBoard = true } = {}) {
  const loaded = loadGame();
  if (!loaded) {
    savedGame = null;
    refreshHome();
    return;
  }
  resetDisplay();
  state = loaded;
  savedGame = state;
  selected = null;
  reachableCells = new Set();
  showGame({ focusBoard });
  setStatus('status.resume');
  play(CUE.start);
}

function finishGame() {
  clearTransient();
  clearGame();
  savedGame = null;
  const previousStats = stats;
  stats = recordGame(state);
  renderGame();
  setStatus(state.reason === REASON.FULL ? 'status.boardFull' : 'status.blocked', null, 'warning');
  play(CUE.over, 0.45);
  vibrate(CUE.over);
  window.clearTimeout(resultTimer);
  resultTimer = window.setTimeout(() => openResult(previousStats), 520);
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function clearWord(event) {
  if ((event.runs || []).length > 1) return { key: 'float.cross', tier: 'cross' };
  const longest = Math.max(0, ...(event.runs || []).map((run) => run.length));
  const tier = Math.min(9, Math.max(5, longest));
  const key = {
    5: 'float.good',
    6: 'float.great',
    7: 'float.rare',
    8: 'float.brilliant',
    9: 'float.sublime',
  }[tier];
  return { key, tier };
}

function colorMapFor(event, cells) {
  const map = new Map();
  for (const item of event.spawned || []) map.set(item.index, item.color);
  for (const index of event.cleared || []) {
    if (!map.has(index)) map.set(index, cells[index]);
  }
  return map;
}

async function commitMove(from, to) {
  if (!state || fxLock) return;
  const firstMove = !state.started;
  const colors = state.colors;
  const beforeCells = state.cells.slice();
  const previousNext = state.next.slice();
  const path = shortestPath(state.cells, from, to) || [from, to];
  const ballColor = beforeCells[from];
  const result = move(state, from, to);
  if (!result.ok) {
    setStatus('status.moveClosed', null, 'warning');
    play(CUE.invalid);
    vibrate(CUE.invalid);
    return;
  }

  state = result.state;
  selected = null;
  reachableCells = new Set();
  if (firstMove) stats = recordStarted(colors);
  persist();

  const event = result.event;
  const movedCells = beforeCells.slice();
  movedCells[to] = ballColor;
  movedCells[from] = null;
  const label = event.type === 'clear' ? clearWord(event) : null;

  if (effects.reduced()) {
    displayCells = null;
    displayNext = null;
    hiddenBall = null;
    lineHighlight = new Set();
    setTransient({
      dropped: (event.spawned || []).map((item) => item.index),
      cleared: event.cleared || [],
      lastMove: { from, to },
    });
    renderGame();
    play(CUE.move);
    vibrate(CUE.move);
    if (event.type === 'spawn') {
      play(CUE.spawn, 0.02);
      setStatus('status.threeBalls');
    } else {
      play(CUE.clear, 0.02);
      vibrate(CUE.clear);
      setStatus(
        event.fromSpawn ? 'status.clearFromSpawn' : 'status.clearLine',
        { count: event.count, points: event.points },
        'accent',
        event.fromSpawn ? null : 'status.freeMove',
      );
    }
    if (state.phase === PHASE.OVER) finishGame();
    else board.focus(to);
    return;
  }

  fxLock = true;
  displayCells = movedCells;
  displayNext = (event.spawned || []).length > 0 ? previousNext : null;
  hiddenBall = to;
  lineHighlight = new Set();
  setTransient();
  renderGame();
  play(CUE.move);
  vibrate(CUE.move);

  const moved = await effects.moveAlong(path, ballColor);
  if (!moved) return;
  hiddenBall = null;

  if (event.type === 'spawn') {
    displayCells = null;
    displayNext = null;
    setTransient({
      dropped: event.spawned.map((item) => item.index),
      lastMove: { from, to },
    });
    renderGame();
    play(CUE.spawn, 0.02);
    vibrate(CUE.spawn);
    setStatus('status.threeBalls');
    effects.spawnBurst(
      event.spawned.map((item) => item.index),
      new Map(event.spawned.map((item) => [item.index, item.color])),
    );
    await wait(260);
    transient = { dropped: new Set(), cleared: new Set(), lastMove: null };
    fxLock = false;
    renderGame();
    if (state.phase === PHASE.OVER) finishGame();
    else if (!anyDialogOpen()) board.focus(to);
    return;
  }

  let lineCells = movedCells;
  if (event.fromSpawn) {
    lineCells = movedCells.slice();
    for (const item of event.spawned) lineCells[item.index] = item.color;
    displayCells = lineCells;
    setTransient({
      dropped: event.spawned.map((item) => item.index),
      lastMove: { from, to },
    });
    renderGame();
    play(CUE.spawn, 0.02);
    effects.spawnBurst(
      event.spawned.map((item) => item.index),
      new Map(event.spawned.map((item) => [item.index, item.color])),
    );
    await wait(170);
  } else {
    displayCells = movedCells;
    setTransient({ lastMove: { from, to } });
    renderGame();
  }

  lineHighlight = new Set(event.cleared);
  displayCells = lineCells;
  setTransient({ lastMove: { from, to } });
  renderGame();
  play(CUE.clear, 0.02);
  vibrate(CUE.clear);
  setStatus(
    event.fromSpawn ? 'status.clearFromSpawn' : 'status.clearLine',
    { count: event.count, points: event.points },
    'accent',
    event.fromSpawn ? null : 'status.freeMove',
  );
  effects.clearEffect(
    event.cleared,
    colorMapFor(event, lineCells),
    t(label.key),
    `+${formatNumber(event.points)}`,
    label.tier,
  );

  await wait(300);
  lineHighlight = new Set();
  displayCells = null;
  displayNext = null;
  setTransient({ cleared: event.cleared, lastMove: { from, to } });
  renderGame();
  await wait(260);
  transient = { dropped: new Set(), cleared: new Set(), lastMove: null };
  fxLock = false;
  renderGame();
  if (state.phase === PHASE.OVER) finishGame();
  else if (!anyDialogOpen()) board.focus(to);
}

function handleActivate(index) {
  if (fxLock || !state || state.phase !== PHASE.PLAYING) return;
  const occupied = state.cells[index] !== null;

  if (occupied) {
    if (selected === index) {
      deselect(index);
      return;
    }
    selected = index;
    reachableCells = new Set(reachable(state, index));
    renderGame();
    setStatus('status.lifted');
    play(CUE.select);
    vibrate(CUE.select);
    board.focus(index);
    return;
  }

  if (selected === null) {
    setStatus('status.chooseFirst');
    return;
  }

  if (!reachableCells.has(index)) {
    setStatus('status.noPath', null, 'warning');
    play(CUE.invalid);
    vibrate(CUE.invalid);
    return;
  }

  commitMove(selected, index);
}

function deselect(index = selected) {
  if (selected === null) return;
  selected = null;
  reachableCells = new Set();
  renderGame();
  setStatus('status.returned');
  if (Number.isInteger(index)) board.focus(index);
}

function undoMove() {
  if (!state || fxLock) return;
  const focusIndex = transient.lastMove?.from;
  const result = undo(state);
  if (!result.ok) {
    setStatus('status.noRewinds', null, 'warning');
    play(CUE.invalid);
    vibrate(CUE.invalid);
    return;
  }
  state = result.state;
  selected = null;
  reachableCells = new Set();
  clearTransient();
  persist();
  renderGame();
  setStatus('status.undone', {
    count: state.undoLeft,
    unit: plural(state.undoLeft, 'undoUnit'),
  });
  play(CUE.undo);
  vibrate(CUE.undo);
  if (Number.isInteger(focusIndex)) board.focus(focusIndex);
}

/* ------------------------------------------------------------- dialogs --- */

function openDialog(dialog, opener, focusTarget) {
  if (!dialog || dialog.open) return;
  dialog.__dsOpener = opener || document.activeElement;
  dialog.showModal();
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

function anyDialogOpen() {
  return Boolean(document.querySelector('dialog[open]'));
}

function renderPause() {
  if (!state) return;
  const model = pauseModel(state);
  pauseMeta.textContent = model.meta;
  pauseBody.textContent = model.description;
}

function openPause() {
  if (!state || state.phase !== PHASE.PLAYING) return;
  renderPause();
  openDialog(pauseDialog, gamePause, pauseResume);
}

function openSettings(opener) {
  syncSettings();
  openDialog(settingsDialog, opener, settingsClose);
}

function renderInfo() {
  infoTitle.textContent = t(infoView.titleKey);
  infoBody.innerHTML = t(infoView.bodyKey);
}

function openInfo(view, opener) {
  infoView = view;
  renderInfo();
  openDialog(infoDialog, opener, infoClose);
}

function renderConfirm() {
  if (!confirmView) return;
  confirmTitle.textContent = t(confirmView.titleKey);
  confirmText.textContent = t(confirmView.textKey);
  confirmOk.textContent = t(confirmView.okKey || 'confirm.ok');
}

function openConfirm(view, callback, opener) {
  confirmView = view;
  renderConfirm();
  confirmOk.classList.toggle('ds-button--danger', Boolean(view.danger));
  confirmOk.classList.toggle('ds-button--primary', !view.danger);
  confirmCallback = callback;
  openDialog(confirmDialog, opener, confirmCancel);
}

function renderResult() {
  if (!state) return;
  const model = resultModel(state, resultStats);
  resultKicker.textContent = model.kicker;
  resultTitle.textContent = model.title;
  resultText.textContent = model.text;
  resultScore.textContent = model.stats[0].value;
  resultLines.textContent = model.stats[1].value;
  resultBalls.textContent = model.stats[2].value;
  resultBest.textContent = model.best;
  resultBest.classList.toggle('is-best', model.isBest);
}

function openResult(previousStats) {
  if (!state) return;
  if (pauseDialog.open) pauseDialog.close();
  resultStats = previousStats;
  renderResult();
  resultNewPending = false;
  openDialog(resultDialog, gamePause, resultTitle);
}

function askNewGame(opener, colors = 7) {
  const start = () => newGame({ colors, focusBoard: lastInput !== 'pointer' });
  if (!savedGame) {
    start();
    return;
  }
  openConfirm(NEW_GAME_CONFIRM, start, opener);
}

function renderStatsDialog() {
  renderStats(statsBody, stats);
}

function openStats(opener) {
  renderStatsDialog();
  openDialog(statsDialog, opener, statsClose);
}

/* -------------------------------------------------------------- locale --- */

function applyLocale(locale) {
  const next = initI18n(locale);
  prefs = saveSettings({ lang: next });
  root.lang = next;
  if (langParam) {
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
  }
  syncDocumentMeta();
  localizeStatic();
  board.relabel();
  syncSettings();
  refreshHome();
  if (state) renderGame();
  renderStatus();
  if (pauseDialog.open) renderPause();
  if (infoDialog.open) renderInfo();
  if (confirmDialog.open) renderConfirm();
  if (resultDialog.open) renderResult();
  if (statsDialog.open) renderStatsDialog();
}

/* ------------------------------------------------------------ controls --- */

homeContinue.addEventListener('click', () => {
  continueGame({ focusBoard: lastInput !== 'pointer' });
});
for (const button of homePlayButtons) {
  button.addEventListener('click', () => {
    askNewGame(button, Number(button.dataset.colors));
  });
}
homeStats.addEventListener('click', () => openStats(homeStats));
homeSettings.addEventListener('click', () => openSettings(homeSettings));
homeHow.addEventListener('click', () => openInfo(HOW_TO_PLAY, homeHow));

gamePause.addEventListener('click', openPause);
gameUndo.addEventListener('click', undoMove);

pauseResume.addEventListener('click', () => {
  pauseDialog.close();
  window.setTimeout(() => board.focus(Number.isInteger(selected) ? selected : firstBallIndex()), 0);
});
pauseHome.addEventListener('click', () => {
  pauseDialog.close();
  showHome();
});
pauseRestart.addEventListener('click', () => {
  const colors = state?.colors || 7;
  pauseDialog.close();
  openConfirm(
    NEW_GAME_CONFIRM,
    () => newGame({ colors, focusBoard: lastInput !== 'pointer' }),
    gamePause,
  );
});
pauseStats.addEventListener('click', () => {
  pauseDialog.close();
  openStats(gamePause);
});
pauseSettings.addEventListener('click', () => {
  pauseDialog.close();
  openSettings(gamePause);
});
pauseHow.addEventListener('click', () => {
  pauseDialog.close();
  openInfo(HOW_TO_PLAY, gamePause);
});

settingsClose.addEventListener('click', () => settingsDialog.close());
settingsDone.addEventListener('click', () => settingsDialog.close());
settingsSound.addEventListener('ds:switchchange', (event) => {
  feedback.setEnabled('sound', event.detail.checked);
});
settingsHaptics.addEventListener('ds:switchchange', (event) => {
  if (!settingsHaptics.disabled) feedback.setEnabled('haptics', event.detail.checked);
});
settingsVolume.addEventListener('input', () => {
  const value = Number(settingsVolume.value);
  settingsVolumeValue.textContent = String(value);
  feedback.setVolume(value);
});
for (const button of themeButtons) {
  button.addEventListener('click', () => {
    prefs = saveSettings({ theme: button.dataset.value });
    applyTheme();
    syncSettings();
  });
}
for (const button of motionButtons) {
  button.addEventListener('click', () => {
    prefs = saveSettings({ reduceMotion: button.dataset.value });
    applyTheme();
    syncSettings();
  });
}
for (const button of languageButtons) {
  button.addEventListener('click', () => applyLocale(button.dataset.lang));
}

settingsReset.addEventListener('click', () => {
  openConfirm(
    RESET_STATS_CONFIRM,
    () => {
      stats = resetStats();
      renderGame();
      if (statsDialog.open) renderStatsDialog();
    },
    settingsReset,
  );
});

statsClose.addEventListener('click', () => statsDialog.close());
statsDone.addEventListener('click', () => statsDialog.close());

infoClose.addEventListener('click', () => infoDialog.close());
infoDone.addEventListener('click', () => infoDialog.close());

confirmClose.addEventListener('click', () => confirmDialog.close());
confirmCancel.addEventListener('click', () => confirmDialog.close());
confirmOk.addEventListener('click', () => {
  const callback = confirmCallback;
  confirmCallback = null;
  confirmDialog.close();
  if (callback) callback();
});
confirmDialog.addEventListener('close', () => {
  confirmCallback = null;
  confirmView = null;
});

resultHome.addEventListener('click', () => {
  resultNewPending = false;
  resultDialog.close();
  showHome();
});
resultNew.addEventListener('click', () => {
  const colors = state?.colors || 7;
  resultNewPending = true;
  resultDialog.close();
  newGame({ colors, focusBoard: lastInput !== 'pointer' });
});
resultDialog.addEventListener('close', () => {
  if (resultNewPending) {
    resultNewPending = false;
    return;
  }
  if (state?.phase === PHASE.OVER) showHome();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (document.querySelector('dialog[open]')) return;
  if (selected !== null) {
    event.preventDefault();
    deselect();
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (homeScreen.hidden && state?.phase === PHASE.PLAYING) {
    if (!document.querySelector('dialog[open]')) openPause();
  }
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (prefs.theme === 'system') {
    applyTheme();
    syncSettings();
  }
});
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
  if (prefs.reduceMotion === 'system') {
    applyTheme();
    syncSettings();
  }
});

window.addEventListener('pointerdown', () => {
  lastInput = 'pointer';
}, { capture: true, passive: true });
window.addEventListener('keydown', () => {
  lastInput = 'keyboard';
}, { capture: true });

const unlock = () => feedback.unlock();
window.addEventListener('pointerdown', unlock, { once: true });
window.addEventListener('keydown', unlock, { once: true });

/* ----------------------------------------------------------------- boot --- */

syncDocumentMeta();
root.lang = getLocale();
localizeStatic();
if (langParam) prefs = saveSettings({ lang: getLocale() });
applyTheme();
syncSettings();
refreshHome();
renderStatus();
const devEnv = document.querySelector('meta[name="app-env"]')?.content === 'dev';
if (devEnv && new URLSearchParams(location.search).get('play') === '1') newGame();
else showHome({ focus: false });
root.dataset.ready = 'true';
