/**
 * A Quiet Lines — English copy.
 *
 * Every visible string and accessible name lives here. Brand marks stay as they
 * are in every locale; the rest is translated in ru.js.
 */

import { BRAND, DESCRIPTION, KICKER, TAGLINE, WORDMARK } from '../engine/brand.js';

const howToPlay = `
<p>Move one ball each turn. Line up five or more of the same colour in a row, a column or a diagonal to clear them.</p>
<ul>
  <li>Choose a ball, then an open square. It rolls only through empty squares, up, down, left or right.</li>
  <li>A clearing move is free: no new balls arrive.</li>
  <li>Any other move drops the three balls shown under <strong>Next</strong>. They may complete a line themselves.</li>
  <li>Five balls score 10. Longer lines score more; two lines made by one move count their balls once.</li>
  <li>Three rewinds are available. The board is saved as you play.</li>
</ul>
<p>The game ends when the board is full. <strong>Score</strong> and <strong>best</strong> stay on this device.</p>
<p>Colour is not the only cue: every ball carries a small mark. Settings can reduce motion and turn sound or haptics off.</p>
`;

const en = {
  meta: {
    title: 'A Quiet Lines',
    description: DESCRIPTION,
  },

  brand: {
    name: BRAND,
    kicker: KICKER,
    wordmark: WORDMARK,
    tagline: TAGLINE,
  },

  home: {
    navLabel: 'Main',
    chooseDifficulty: 'Difficulty',
    tagline: TAGLINE,
    continue: 'Continue',
    continueMeta: '{difficulty} · SCORE {score} · {lines} {lineUnit}',
    newGame: 'New game',
    statistics: 'Statistics',
    settings: 'Settings',
    howToPlay: 'How to play',
  },

  difficulties: {
    5: '5 colours',
    6: '6 colours',
    7: '7 colours',
  },

  lineUnit: {
    one: 'LINE',
    other: 'LINES',
  },

  undoUnit: {
    one: 'rewind',
    other: 'rewinds',
  },

  game: {
    screenLabel: 'A Quiet Lines game',
    scoreGroup: 'Run score',
    score: 'Score',
    best: 'Best',
    pause: 'Pause',
    next: 'Next',
    nextColours: 'Next colours',
    nextColoursList: 'Next colours: {colours}',
    undo: 'Undo',
    undoUnavailable: 'Undo unavailable',
    undoAria: 'Undo last move, {count} {unit} left',
  },

  colours: {
    blue: 'Blue',
    green: 'Green',
    ochre: 'Ochre',
    brick: 'Brick',
    plum: 'Plum',
    teal: 'Teal',
    stone: 'Stone',
  },

  board: {
    label: 'Lines board, 9 by 9',
    row: 'Row {row}, column {col}',
    ball: '{base}: {colour} ball',
    ballSelected: '{base}: {colour} ball, selected',
    reachable: '{base}: open square, reachable',
    empty: '{base}: empty',
  },

  status: {
    tap: 'Tap a ball, then an open square.',
    choose: 'Choose a ball, then an open square.',
    resume: 'Pick up where you left off.',
    boardFull: 'The board is full. A quiet end.',
    blocked: 'No ball can move. A quiet end.',
    moveClosed: 'That move is not open.',
    threeBalls: 'Three new balls. Keep the board open.',
    clearLine: 'Line clear. {count} cleared. +{points}.',
    clearFromSpawn: 'The new balls made a line. {count} cleared. +{points}.',
    freeMove: ' Free move.',
    lifted: 'Ball lifted. Choose an open square.',
    chooseFirst: 'Choose a ball first.',
    noPath: 'No open path to that square.',
    returned: 'Ball returned.',
    undone: 'Move undone. {count} {unit} left.',
    noRewinds: 'No rewinds left.',
  },

  pause: {
    title: 'Paused',
    meta: '{difficulty} · SCORE {score} · {lines} {lineUnit}',
    description: 'The board is hidden. Your game is saved on this device.',
    resume: 'Resume',
    home: 'Home',
    restart: 'Restart',
  },

  settings: {
    languageSection: 'Language',
    language: 'Language',
    languageHelper: 'Applies immediately.',
    title: 'Settings',
    close: 'Close settings',
    appearance: 'Appearance',
    theme: 'Theme',
    themeHelper: 'System follows your device.',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    motion: 'Reduce motion',
    motionHelper: 'Turn off movement and fades.',
    motionSystem: 'System',
    motionOn: 'On',
    motionOff: 'Off',
    soundSection: 'Sound',
    sound: 'Sound',
    soundHelper: 'Paper taps and quiet line notes.',
    haptics: 'Haptics',
    hapticsHelper: 'A short pulse on supported phones.',
    volume: 'Volume',
    hintIos: 'Haptics are not available on iPhone or iPad in this browser.',
    hintAndroidFirefox: 'Use Chrome for haptics on Android.',
    hintNoApi: 'This browser does not support haptics.',
    hintDefault: 'Haptics are not available in this browser.',
    dataSection: 'Data',
    dataLine: 'Your games and statistics are stored on this device.',
    resetStatistics: 'Reset statistics',
    credits:
      'Ball art is a placeholder, drawn in CSS. <a href="./credits.html">Credits</a> · <a href="./privacy.html">Privacy</a>',
    done: 'Close',
  },

  float: {
    good: 'good',
    great: 'great',
    rare: 'rare',
    brilliant: 'brilliant',
    sublime: 'sublime',
    cross: 'cross',
  },

  stats: {
    title: 'Statistics',
    close: 'Close',
    closeAria: 'Close statistics',
    started: 'Started',
    solved: 'Solved',
    best: 'Best',
    last: 'Last solved',
    emptyTitle: 'No solves yet.',
    emptyBody: 'Finish a board and your score will appear here.',
    tableAria: 'Statistics by difficulty',
    startedAria: '{difficulty}: {count} started',
    solvedAria: '{difficulty}: {count} solved',
    bestAria: '{difficulty}: best score {score}',
    noBestAria: '{difficulty}: no best score yet',
    noBest: '—',
  },

  confirm: {
    close: 'Cancel',
    cancel: 'Cancel',
    ok: 'Start new',
    newTitle: 'Start a new game?',
    newText: 'The saved board will be replaced. Your best score stays.',
    resetTitle: 'Reset statistics?',
    resetText: "This clears all statistics on this device. It can't be undone.",
    resetOk: 'Reset statistics',
  },

  info: {
    close: 'Close',
    done: 'Close',
    howTitle: 'How to play',
    howBody: howToPlay,
  },

  result: {
    kickerNew: 'NEW BEST · {reason}',
    reasonFull: 'BOARD FULL',
    reasonBlocked: 'NO MOVES',
    title: 'A quiet end.',
    textNewBest: 'A new best of {score}.',
    textBest: 'Best {best}.',
    endingFull: 'The board is full.',
    endingBlocked: 'No ball can move.',
    score: 'Score',
    lines: 'Lines',
    balls: 'Balls',
    best: 'Best {best}',
    home: 'Home',
    newGame: 'New game',
  },
};

export default en;
export { BRAND };
