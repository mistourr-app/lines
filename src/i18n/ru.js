/**
 * A Quiet Lines — русская копия.
 *
 * Тон спокойный, без восклицаний и эмодзи. Бренд «A Quiet Lines» / «LINES»
 * остаётся английским, как и технические подписи сборки.
 */

import { BRAND, KICKER, WORDMARK } from '../engine/brand.js';

const howToPlay = `
<p>За ход передвигается один шар. Соберите пять или больше шаров одного цвета в строке, столбце или по диагонали, чтобы снять их с поля.</p>
<ul>
  <li>Выберите шар, затем свободную клетку. Шар катится только по пустым клеткам: вверх, вниз, влево или вправо.</li>
  <li>Ход, который собирает линию, бесплатный: новые шары не появляются.</li>
  <li>Любой другой ход добавляет три шара, показанные рядом с надписью <strong>Далее</strong>. Они тоже могут собрать линию.</li>
  <li>Пять шаров дают 10 очков. Длинные линии дают больше; две линии, собранные одним ходом, считают свои шары один раз.</li>
  <li>Доступны три отмены хода. Поле сохраняется по ходу игры.</li>
</ul>
<p>Игра заканчивается, когда поле заполнено. <strong>Счёт</strong> и <strong>рекорд</strong> хранятся на этом устройстве.</p>
<p>Цвет — не единственная подсказка: у каждого шара есть небольшой знак. В настройках можно уменьшить движение и отключить звук или вибрацию.</p>
`;

const ru = {
  meta: {
    title: 'A Quiet Lines',
    description:
      'Тихая головоломка с цветными линиями: передвиньте один шар, соберите пять в ряд и держите поле открытым. Без сети, без аккаунтов, без часов.',
  },

  brand: {
    name: BRAND,
    kicker: KICKER,
    wordmark: WORDMARK,
    tagline: 'Five in a row, at your own pace.',
  },

  home: {
    navLabel: 'Главное меню',
    chooseDifficulty: 'Сложность',
    tagline: 'Пять в ряд, в вашем темпе.',
    continue: 'Продолжить',
    continueMeta: '{difficulty} · СЧЁТ {score} · {lines} {lineUnit}',
    newGame: 'Новая игра',
    statistics: 'Статистика',
    settings: 'Настройки',
    howToPlay: 'Как играть',
  },

  difficulties: {
    5: '5 цветов',
    6: '6 цветов',
    7: '7 цветов',
  },

  lineUnit: {
    one: 'ЛИНИЯ',
    few: 'ЛИНИИ',
    many: 'ЛИНИЙ',
    other: 'ЛИНИИ',
  },

  undoUnit: {
    one: 'отмена',
    few: 'отмены',
    many: 'отмен',
    other: 'отмены',
  },

  game: {
    screenLabel: 'Игра A Quiet Lines',
    scoreGroup: 'Счёт текущей игры',
    score: 'Счёт',
    best: 'Рекорд',
    pause: 'Пауза',
    next: 'Далее',
    nextColours: 'Следующие цвета',
    nextColoursList: 'Следующие цвета: {colours}',
    undo: 'Отменить',
    undoUnavailable: 'Отмена недоступна',
    undoAria: 'Отменить последний ход, осталось {count} {unit}',
  },

  colours: {
    blue: 'синий',
    green: 'зелёный',
    ochre: 'охристый',
    brick: 'кирпичный',
    plum: 'сливовый',
    teal: 'бирюзовый',
    stone: 'серый',
  },

  board: {
    label: 'Поле Lines, 9 на 9',
    row: 'Строка {row}, столбец {col}',
    ball: '{base}: {colour} шар',
    ballSelected: '{base}: {colour} шар, выбран',
    reachable: '{base}: свободная клетка, доступна',
    empty: '{base}: пусто',
  },

  status: {
    tap: 'Нажмите на шар, затем на свободную клетку.',
    choose: 'Выберите шар, затем свободную клетку.',
    resume: 'Продолжайте с того места, где остановились.',
    boardFull: 'Поле заполнено. Тихий финал.',
    blocked: 'Ни один шар не может двигаться. Тихий финал.',
    moveClosed: 'Этот ход недоступен.',
    threeBalls: 'Три новых шара. Держите поле открытым.',
    clearLine: 'Линия собрана. Снято шаров: {count}. +{points}.',
    clearFromSpawn: 'Новые шары собрали линию. Снято шаров: {count}. +{points}.',
    freeMove: ' Ход бесплатный.',
    lifted: 'Шар поднят. Выберите свободную клетку.',
    chooseFirst: 'Сначала выберите шар.',
    noPath: 'К этой клетке нет свободного пути.',
    returned: 'Шар возвращён.',
    undone: 'Ход отменён. Осталось {count} {unit}.',
    noRewinds: 'Отмены закончились.',
  },

  pause: {
    title: 'Пауза',
    meta: '{difficulty} · СЧЁТ {score} · {lines} {lineUnit}',
    description: 'Поле скрыто. Игра сохранена на этом устройстве.',
    resume: 'Продолжить',
    home: 'На главную',
    restart: 'Заново',
  },

  settings: {
    languageSection: 'Язык',
    language: 'Язык',
    languageHelper: 'Применяется сразу.',
    title: 'Настройки',
    close: 'Закрыть настройки',
    appearance: 'Внешний вид',
    theme: 'Тема',
    themeHelper: 'Системная тема следует настройкам устройства.',
    themeSystem: 'Системная',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    motion: 'Меньше движения',
    motionHelper: 'Отключить анимацию и затемнения.',
    motionSystem: 'Системная',
    motionOn: 'Вкл',
    motionOff: 'Выкл',
    soundSection: 'Звук',
    sound: 'Звук',
    soundHelper: 'Шорох бумаги и тихие ноты линий.',
    haptics: 'Вибрация',
    hapticsHelper: 'Короткий отклик на поддерживаемых телефонах.',
    volume: 'Громкость',
    hintIos: 'Вибрация недоступна в этом браузере на iPhone и iPad.',
    hintAndroidFirefox: 'Для вибрации на Android используйте Chrome.',
    hintNoApi: 'Этот браузер не поддерживает вибрацию.',
    hintDefault: 'Вибрация недоступна в этом браузере.',
    dataSection: 'Данные',
    dataLine: 'Игры и статистика хранятся на этом устройстве.',
    resetStatistics: 'Сбросить статистику',
    credits:
      'Шары пока нарисованы в CSS. <a href="./credits.html">Благодарности</a> · <a href="./privacy.html">Приватность</a>',
    done: 'Закрыть',
  },

  float: {
    good: 'хорошо',
    great: 'отлично',
    rare: 'редко',
    brilliant: 'блестяще',
    sublime: 'возвышенно',
    cross: 'крест',
  },

  stats: {
    title: 'Статистика',
    close: 'Закрыть',
    closeAria: 'Закрыть статистику',
    started: 'Начато',
    solved: 'Завершено',
    best: 'Рекорд',
    last: 'Последняя игра',
    emptyTitle: 'Пока нет завершённых игр.',
    emptyBody: 'Завершите поле — и здесь появится результат.',
    tableAria: 'Статистика по сложности',
    startedAria: '{difficulty}: начато игр — {count}',
    solvedAria: '{difficulty}: завершено игр — {count}',
    bestAria: '{difficulty}: рекорд {score}',
    noBestAria: '{difficulty}: рекорда пока нет',
    noBest: 'нет',
  },

  confirm: {
    close: 'Отмена',
    cancel: 'Отмена',
    ok: 'Начать заново',
    newTitle: 'Начать новую игру?',
    newText: 'Сохранённое поле будет заменено. Рекорд сохранится.',
    resetTitle: 'Сбросить статистику?',
    resetText: 'Это очистит всю статистику на этом устройстве. Отменить нельзя.',
    resetOk: 'Сбросить',
  },

  info: {
    close: 'Закрыть',
    done: 'Закрыть',
    howTitle: 'Как играть',
    howBody: howToPlay,
  },

  result: {
    kickerNew: 'НОВЫЙ РЕКОРД · {reason}',
    reasonFull: 'ПОЛЕ ЗАПОЛНЕНО',
    reasonBlocked: 'ХОДОВ НЕТ',
    title: 'Тихий финал.',
    textNewBest: 'Новый рекорд: {score}.',
    textBest: 'Рекорд: {best}.',
    endingFull: 'Поле заполнено.',
    endingBlocked: 'Ни один шар не может двигаться.',
    score: 'Счёт',
    lines: 'Линии',
    balls: 'Шары',
    best: 'Рекорд: {best}',
    home: 'На главную',
    newGame: 'Новая игра',
  },
};

export default ru;
