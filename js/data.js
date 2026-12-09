const STARTING_BALANCE = 1000000;
const FINAL_CODE = '4821';

const ACTS = {
  1: { num: 'АКТ I', title: 'Приглашение' },
  2: { num: 'АКТ II', title: 'Первые трещины' },
  3: { num: 'АКТ III', title: 'Глубина' },
  4: { num: 'АКТ IV', title: 'Правда' },
  5: { num: 'АКТ V', title: 'Финальная партия' }
};

const DIFFICULTY = {
  easy:     { label: 'ЛЁГКОЕ',        class: 'easy' },
  medium:   { label: 'СРЕДНЕЕ',       class: 'medium' },
  hard:     { label: 'СЛОЖНОЕ',       class: 'hard' },
  veryhard: { label: 'ОЧЕНЬ СЛОЖНОЕ', class: 'veryhard' },
  extreme:  { label: 'ЭКСТРЕМАЛЬНОЕ', class: 'extreme' }
};

// ═══════════════════════════════════════════════════════════
// КОМНАТЫ
// digit — если задано, после прохождения показывается цифра кода
// ═══════════════════════════════════════════════════════════
const ROOMS = [
  // ── АКТ I ──
  {
    id: 1, act: 1, difficulty: 'easy',
    title: 'Первый шаг',
    location: 'Главный зал',
    cost: 50000, targetWin: 50000,
    task: 'Купи бонус за 50 000 ₽ в Sweet Bonanza. Нужно окупить — выиграть хотя бы 50 000.',
    dialogueBefore: 'd_intro'
  },
  {
    id: 2, act: 1, difficulty: 'easy',
    title: 'Голос зала',
    location: 'Зал слотов',
    cost: 50000, targetWin: 50000,
    task: 'Купи бонус за 50 000 ₽ в слоте, который назовёт зритель. Окупи его.',
    chatType: 'slot'
  },
  {
    id: 3, act: 1, difficulty: 'easy',
    title: 'Риск или расчёт',
    location: 'VIP-комната',
    cost: 60000, targetWin: 72000,
    task: 'Купи бонус за 60 000 ₽ в Gates of Olympus. Нужно 72 000 (окупить +20%).',
    dialogueBefore: 'd_choice_risk'
  },
  {
    id: 4, act: 1, difficulty: 'easy',
    title: 'Первый дар',
    location: 'Тихий уголок',
    cost: 60000, targetWin: 90000,
    task: 'Купи бонус за 60 000 ₽ в Sugar Rush. Нужно 90 000 (x1.5).',
    dialogueBefore: 'd_gift'
  },

  // ── АКТ II ──
  {
    id: 5, act: 2, difficulty: 'medium',
    title: 'Второй шанс',
    location: 'Комната ставок',
    cost: 100000, targetWin: 150000,
    task: 'Купи бонус за 100 000 ₽ в Money Train 3. Нужно 150 000 (x1.5).',
    dialogueBefore: 'd_second_chance',
    digit: '4'
  },
  {
    id: 6, act: 2, difficulty: 'medium',
    title: 'Голос зрителя',
    location: 'Зал для гостей',
    cost: 120000, targetWin: 180000,
    task: 'Зритель выбирает слот. Бонус за 120 000 ₽. Нужно 180 000 (x1.5).',
    chatType: 'slot_and_bet'
  },
  {
    id: 7, act: 2, difficulty: 'medium',
    title: 'Сделка',
    location: 'Тёмный коридор',
    cost: 150000, targetWin: 300000,
    task: 'Сделай 25 спинов по 6 000 ₽ в San Quentin. Поймай бонус или выигрыш ≥ 300 000.',
    dialogueBefore: 'd_deal'
  },
  {
    id: 8, act: 2, difficulty: 'medium',
    title: 'Правда или ложь',
    location: 'Библиотека',
    cost: 120000, targetWin: 180000,
    task: 'Отвечай на вопрос Маэстро — и получишь задание по заслугам.',
    dialogueBefore: 'd_truth'
  },

  // ── АКТ III ──
  {
    id: 9, act: 3, difficulty: 'hard',
    title: 'Глубина',
    location: 'Подвал',
    cost: 200000, targetWin: 400000,
    task: 'Купи бонус за 200 000 ₽ в Dead or Alive 2. Поймай x30 в бонусе (выигрыш ≥ 6 000 000 или указать фактический).',
    targetHint: 'Поймай x30 в бонусе',
    isMultTarget: true, targetMult: 30
  },
  {
    id: 10, act: 3, difficulty: 'hard',
    title: 'Ставка на слово',
    location: 'Зал Маэстро',
    cost: 250000, targetWin: 500000,
    task: 'Маэстро называет слот — Big Bass Bonanza. Купи бонус за 250 000 ₽. Нужно 500 000 (x2).',
    dialogueBefore: 'd_word',
    digit: '8'
  },
  {
    id: 11, act: 3, difficulty: 'hard',
    title: 'Двойной выбор',
    location: 'Зеркальный зал',
    cost: 250000, targetWin: 500000,
    task: 'Чат выбирает слот. Бонус за 250 000 ₽. Нужно 500 000 (x2).',
    chatType: 'two_slots'
  },
  {
    id: 12, act: 3, difficulty: 'hard',
    title: 'Лестница',
    location: 'Винтовая лестница',
    cost: 300000, targetWin: 750000,
    task: '5 спинов по 10 000, 5 по 20 000, 5 по 40 000, 5 по 80 000 в Wanted. Нужен бонус на последней ступени.',
    dialogueBefore: 'd_stairs'
  },

  // ── АКТ IV ──
  {
    id: 13, act: 4, difficulty: 'veryhard',
    title: 'Призрак прошлого',
    location: 'Запечатанная комната',
    cost: 350000, targetWin: 700000,
    task: 'История Маэстро. Твой ответ изменит задание.',
    dialogueBefore: 'd_ghost'
  },
  {
    id: 14, act: 4, difficulty: 'veryhard',
    title: 'Испытание веры',
    location: 'Пустой зал',
    cost: 350000, targetWin: 700000,
    task: 'Купи бонус за 350 000 ₽ в Book of Dead. Нужно 700 000 (x2).',
    dialogueBefore: 'd_faith'
  },
  {
    id: 15, act: 4, difficulty: 'veryhard',
    title: 'Комната зеркал',
    location: 'Зеркальный лабиринт',
    cost: 400000, targetWin: 800000,
    task: 'Чат выбирает слот. Бонус за 400 000 ₽. Нужно 800 000 (x2).',
    chatType: 'mirror',
    digit: '2'
  },
  {
    id: 16, act: 4, difficulty: 'veryhard',
    title: 'Прощальный танец',
    location: 'Бальный зал',
    cost: 450000, targetWin: 1350000,
    task: 'Максимальная ставка сессии. Бонус за 450 000 ₽ в Gates of Olympus. Нужно 1 350 000 (x3).',
    dialogueBefore: 'd_dance'
  },

  // ── АКТ V ──
  {
    id: 17, act: 5, difficulty: 'extreme',
    title: 'Последний ключ',
    location: 'Хранилище',
    cost: 450000, targetWin: 1800000,
    task: 'Бонус за 450 000 ₽ в Sweet Bonanza. Нужно 1 800 000 (x4). Это последний ключ.',
    dialogueBefore: 'd_key'
  },
  {
    id: 18, act: 5, difficulty: 'extreme',
    title: 'Решение',
    location: 'Перед сейфом',
    cost: 400000, targetWin: 1200000,
    task: 'Скажи Маэстро, чего ты хочешь на самом деле.',
    dialogueBefore: 'd_decision'
  },
  {
    id: 19, act: 5, difficulty: 'extreme',
    title: 'Финальная партия',
    location: 'Сейф',
    cost: 500000, targetWin: 2000000,
    task: 'За себя или за Маэстро? Выбирай.',
    dialogueBefore: 'd_last_game',
    digit: '1'
  },
  {
    id: 20, act: 5, difficulty: 'extreme',
    title: 'Сейф',
    location: 'За сейфом',
    cost: 0, targetWin: 0,
    task: 'Введи код.',
    isFinal: true
  }
];

// ═══════════════════════════════════════════════════════════
// ДИАЛОГИ
// ═══════════════════════════════════════════════════════════
const DIALOGUES = {
  d_intro: {
    text: 'Добро пожаловать в КАЗИНО НОЛЬ. Меня зовут Маэстро — так меня зовут здесь. Я работаю в этом заведении... уже давно. Не спрашивай, сколько. Каждая комната — реальное задание в казино. Играешь на свои, выигрываешь — забираешь. Проигрываешь — не моя проблема. Я просто показываю дорогу.',
    choices: [
      { text: 'Что это за место?', favor: 5, reply: 'Казино, которого нет на картах. Здесь проиграл не один десяток игроков. И каждый из них думал, что сможет выйти. Пойдём. У нас двадцать комнат.' },
      { text: 'Кто ты такой?', favor: 5, reply: 'Я тот, кто знает каждый уголок здесь. Каждый слот. Каждую ставку. Работаю здесь. Давно. Пойдём.' },
      { text: 'Что я получу в конце?', favor: 10, reply: 'Хороший вопрос. Прямой. Мне нравится. В конце — код от сейфа. Что в сейфе — увидишь сам. Если дойдёшь.' }
    ]
  },

  d_choice_risk: {
    text: 'Скажи честно: ты из тех, кто рискует — или из тех, кто считает? Я за свою жизнь видел и тех, и других. И тех, и других здесь. Иногда — на соседних стульях.',
    choices: [
      { text: 'Рискую. Иначе зачем всё это.', favor: 15, reply: 'Смело. И глупо. Но мне нравится. Дам тебе достойное испытание.', override: { cost: 100000, targetWin: 250000, task: 'Бонус за 100 000 ₽ в Money Train 3. Нужно 250 000 (x2.5). Без страховки.' } },
      { text: 'Считаю. Играю умно.', favor: 5, reply: 'Мудро. Скучно, но мудро. Ты проживёшь дольше.', override: { cost: 50000, targetWin: 60000, task: 'Бонус за 50 000 ₽ в Gates of Olympus. Нужно 60 000 (окупить +20%).' } },
      { text: 'Смотря когда. По настроению.', favor: 0, reply: 'Честно. Неопределённо, но честно. Что ж — сюрприз.', override: { cost: 60000, targetWin: 90000, task: 'Бонус за 60 000 ₽ в Sugar Rush. Нужно 90 000 (x1.5).' } }
    ]
  },

  d_gift: {
    text: 'Первый дар. В моём заведении принято давать гостю что-то на память. Не думай, что это щедрость — это проверка. Многие не проходят. Купи бонус в Sugar Rush за 60 000. Н
