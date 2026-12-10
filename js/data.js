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

const ROOMS = [
  { id: 1, act: 1, difficulty: 'easy', icon: '🍬', title: 'Первый шаг', location: 'Главный зал', slot: 'Sweet Bonanza', action: 'bonus', cost: 50000, targetWin: 50000, task: 'Купи бонус в Sweet Bonanza за 50 000 ₽. Цель — окупить: выиграть хотя бы 50 000.', dialogueBefore: 'd_intro' },
  { id: 2, act: 1, difficulty: 'easy', icon: '🎤', title: 'Голос зала', location: 'Зал слотов', slot: 'выбирает зритель', action: 'bonus', cost: 50000, targetWin: 50000, task: 'Зритель называет слот. Бонус за 50 000 ₽. Цель — окупить: ≥ 50 000.', chatType: 'slot' },
  { id: 3, act: 1, difficulty: 'easy', icon: '⚡', title: 'Риск или расчёт', location: 'VIP-комната', slot: 'Gates of Olympus', action: 'bonus', cost: 60000, targetWin: 90000, task: 'Купи бонус в Gates of Olympus за 60 000 ₽. Цель — выиграть ≥ 90 000 (x1.5).', dialogueBefore: 'd_choice_risk' },
  { id: 4, act: 1, difficulty: 'easy', icon: '🍭', title: 'Проверка', location: 'Тихий уголок', slot: 'Sugar Rush', action: 'bonus', cost: 60000, targetWin: 60000, task: 'Купи бонус в Sugar Rush за 60 000 ₽. Цель — окупить: ≥ 60 000.', dialogueBefore: 'd_gift' },

  { id: 5, act: 2, difficulty: 'medium', icon: '🎩', title: 'Второй шанс', location: 'Комната ставок', slot: 'Le Bandit', action: 'spins', cost: 90000, targetWin: 90000, task: '60 спинов по 1 500 ₽ в Le Bandit (всего 90 000). Цель — окупить: ≥ 90 000.', dialogueBefore: 'd_second_chance', digit: '4' },
  { id: 6, act: 2, difficulty: 'medium', icon: '🎤', title: 'Голос зрителя', location: 'Зал для гостей', slot: 'выбирает зритель', action: 'bonus', cost: 120000, targetWin: 180000, task: 'Зритель называет слот. Бонус за 120 000 ₽. Цель — выиграть ≥ 180 000 (x1.5).', chatType: 'slot_and_bet' },
  { id: 7, act: 2, difficulty: 'medium', icon: '🔒', title: 'Сделка', location: 'Тёмный коридор', slot: 'San Quentin', action: 'spins', cost: 150000, targetWin: 150000, task: '25 спинов по 6 000 ₽ в San Quentin (всего 150 000). Цель — окупить: ≥ 150 000.', dialogueBefore: 'd_deal' },
  { id: 8, act: 2, difficulty: 'medium', icon: '📖', title: 'Правда или ложь', location: 'Библиотека', slot: 'Book of Dead', action: 'bonus', cost: 120000, targetWin: 180000, task: 'Купи бонус в Book of Dead за 120 000 ₽. Цель — выиграть ≥ 180 000 (x1.5).', dialogueBefore: 'd_truth' },

  { id: 9, act: 3, difficulty: 'hard', icon: '🚂', title: 'Глубина', location: 'Подвал', slot: 'Money Train 3', action: 'bonus', cost: 200000, targetWin: 400000, task: 'Купи бонус в Money Train 3 за 200 000 ₽. Цель — выиграть ≥ 400 000 (x2).', dialogueBefore: 'd_depth' },
  { id: 10, act: 3, difficulty: 'hard', icon: '🎣', title: 'Ставка на слово', location: 'Зал Маэстро', slot: 'Big Bass Bonanza', action: 'bonus', cost: 250000, targetWin: 500000, task: 'Маэстро выбирает Big Bass Bonanza. Бонус за 250 000 ₽. Цель — ≥ 500 000 (x2).', dialogueBefore: 'd_word', digit: '8' },
  { id: 11, act: 3, difficulty: 'hard', icon: '🎤', title: 'Двойной выбор', location: 'Зеркальный зал', slot: 'выбирает зритель', action: 'bonus', cost: 250000, targetWin: 500000, task: 'Зритель называет слот. Бонус за 250 000 ₽. Цель — выиграть ≥ 500 000 (x2).', chatType: 'two_slots' },
  { id: 12, act: 3, difficulty: 'hard', icon: '💀', title: 'Лестница', location: 'Винтовая лестница', slot: 'Wanted Dead or a Wild', action: 'spins', cost: 300000, targetWin: 300000, task: '40 спинов по 7 500 ₽ в Wanted Dead or a Wild (всего 300 000). Цель — окупить: ≥ 300 000.', dialogueBefore: 'd_stairs' },

  { id: 13, act: 4, difficulty: 'veryhard', icon: '👻', title: 'Призрак прошлого', location: 'Запечатанная комната', slot: 'The Dog House Megaways', action: 'bonus', cost: 350000, targetWin: 700000, task: 'Правда Маэстро. Задание изменится после твоего ответа.', dialogueBefore: 'd_ghost' },
  { id: 14, act: 4, difficulty: 'veryhard', icon: '🎯', title: 'Испытание веры', location: 'Пустой зал', slot: 'Dead or Alive 2', action: 'bonus', cost: 350000, targetWin: 700000, task: 'Купи бонус в Dead or Alive 2 за 350 000 ₽. Цель — выиграть ≥ 700 000 (x2).', dialogueBefore: 'd_faith' },
  { id: 15, act: 4, difficulty: 'veryhard', icon: '🎤', title: 'Комната зеркал', location: 'Зеркальный лабиринт', slot: 'выбирает зритель', action: 'bonus', cost: 400000, targetWin: 800000, task: 'Зритель называет слот. Бонус за 400 000 ₽. Цель — выиграть ≥ 800 000 (x2).', chatType: 'mirror', digit: '2' },
  { id: 16, act: 4, difficulty: 'veryhard', icon: '🎉', title: 'Прощальный танец', location: 'Бальный зал', slot: 'Fruit Party 2', action: 'bonus', cost: 450000, targetWin: 1350000, task: 'Бонус в Fruit Party 2 за 450 000 ₽. Цель — выиграть ≥ 1 350 000 (x3).', dialogueBefore: 'd_dance' },

  { id: 17, act: 5, difficulty: 'extreme', icon: '🔑', title: 'Последний ключ', location: 'Хранилище', slot: 'Sugar Supreme', action: 'bonus', cost: 450000, targetWin: 1350000, task: 'Бонус в Sugar Supreme за 450 000 ₽. Цель — выиграть ≥ 1 350 000 (x3).', dialogueBefore: 'd_key' },
  { id: 18, act: 5, difficulty: 'extreme', icon: '⚖️', title: 'Решение', location: 'Перед сейфом', slot: 'Gates of Olympus Super Scatter', action: 'bonus', cost: 400000, targetWin: 1200000, task: 'Выбор изменит задание.', dialogueBefore: 'd_decision' },
  { id: 19, act: 5, difficulty: 'extreme', icon: '🎰', title: 'Финальная партия', location: 'Сейф', slot: 'Sweet Bonanza 1000', action: 'bonus', cost: 500000, targetWin: 2000000, task: 'За себя или за Маэстро? Выбирай.', dialogueBefore: 'd_last_game', digit: '1' },
  { id: 20, act: 5, difficulty: 'extreme', icon: '🔐', title: 'Сейф', location: 'За сейфом', slot: '—', action: '—', cost: 0, targetWin: 0, task: 'Введи код.', isFinal: true }
];

const MAESTRO_IDLE = {
  1: ['Начнём с простого. Не расслабляйся.', 'Первые комнаты — самые обманчивые.', 'Не гонись за максимумом. Просто верни своё.'],
  2: ['Чувствуешь, как стены сжимаются?', 'Ты уже не тот, кто входил.', 'Первые трещины всегда незаметны.'],
  3: ['Здесь пахнет проигрышем. Не твоим. Пока.', 'Глубже. Ещё глубже.', 'Дно близко. Не смотри вниз.'],
  4: ['Правда всегда дороже. Готов платить?', 'Я видел, как ломаются сильные.', 'Почти. Осталось немного. Держись.'],
  5: ['Финал. Здесь либо всё, либо ничего.', 'Ты дошёл. Немногие доходят.', 'Сейф уже ждёт. Вопрос — с чем ты выйдешь.']
};

const ACHIEVEMENTS = {
  first_win:      { icon: '🏆', title: 'Первый шаг',        desc: 'Первая пройденная комната' },
  streak_3:       { icon: '🔥', title: 'Три подряд',         desc: 'Стрик из 3 побед' },
  streak_5:       { icon: '💥', title: 'На волне',           desc: 'Стрик из 5 побед' },
  big_win:        { icon: '💰', title: 'Крупная рыба',       desc: 'Выигрыш x4 и выше' },
  big_loss:       { icon: '💸', title: 'Дорогая ошибка',     desc: 'Потеря более 300 000 за раз' },
  first_digit:    { icon: '🔢', title: 'Первая цифра',       desc: 'Собрана первая цифра кода' },
  all_digits:     { icon: '🔐', title: 'Код собран',         desc: 'Собраны все 4 цифры' },
  high_favor:     { icon: '✦', title: 'Доверие Маэстро',     desc: 'Уважение ≥ 80' },
  low_favor:      { icon: '⚡', title: 'На грани',            desc: 'Уважение ≤ 20' },
  viewer_prize:   { icon: '🎁', title: 'Щедрый',              desc: 'Первый приз зрителю' },
  act_3:          { icon: '🌑', title: 'Глубина',             desc: 'Дошёл до Акта III' },
  act_5:          { icon: '👑', title: 'Финалист',            desc: 'Дошёл до Акта V' },
  vault_opened:   { icon: '🚪', title: 'Сейф открыт',         desc: 'Ввёл правильный код' }
};

const DIALOGUES = {
  d_intro: {
    text: 'Добро пожаловать в КАЗИНО НОЛЬ. Меня зовут Маэстро — так меня зовут здесь. Я работаю в этом заведении давно, очень давно. Каждая комната — реальное задание в казино. Играешь на свои, выигрываешь — забираешь. Проигрываешь — не моя проблема. Я просто показываю дорогу.',
    choices: [
      { text: 'Что это за место?', favor: 5, reply: 'Казино, которого нет на картах. Здесь проиграл не один десяток игроков. И каждый из них думал, что сможет выйти. Пойдём. У нас двадцать комнат.' },
      { text: 'Кто ты такой?', favor: 5, reply: 'Я тот, кто знает каждый уголок здесь. Каждый слот. Каждую ставку. Работаю здесь. Давно. Пойдём.' },
      { text: 'Что я получу в конце?', favor: 10, reply: 'Хороший вопрос. Прямой. Мне нравится. В конце — код от сейфа. Что в сейфе — увидишь сам. Если дойдёшь.' }
    ]
  },
  d_choice_risk: {
    text: 'Скажи честно: ты из тех, кто рискует — или из тех, кто считает? Я за свою жизнь видел и тех, и других. И тех, и других здесь. Иногда — на соседних стульях.',
    choices: [
      { text: 'Рискую. Иначе зачем всё это.', favor: 15, reply: 'Смело. И глупо. Но мне нравится. Дам тебе достойное испытание.', override: { cost: 100000, targetWin: 250000, task: 'Бонус в Gates of Olympus за 100 000 ₽. Цель — выиграть ≥ 250 000 (x2.5). Без страховки.' } },
      { text: 'Считаю. Играю умно.', favor: 5, reply: 'Мудро. Скучно, но мудро. Ты проживёшь дольше.', override: { cost: 50000, targetWin: 60000, task: 'Бонус в Gates of Olympus за 50 000 ₽. Цель — выиграть ≥ 60 000 (окупить +20%).' } },
      { text: 'Смотря когда. По настроению.', favor: 0, reply: 'Честно. Неопределённо, но честно. Что ж — сюрприз.', override: { cost: 60000, targetWin: 90000, task: 'Бонус в Gates of Olympus за 60 000 ₽. Цель — выиграть ≥ 90 000 (x1.5).' } }
    ]
  },
  d_gift: {
    text: 'Я проверяю каждого, кто сюда заходит. Не потому что злой — потому что мне нужно знать, с кем имею дело. Проверка простая: окупи бонус. Не больше, не меньше — просто верни своё. Многие не могут даже этого.',
    choices: null
  },
  d_second_chance: {
    text: 'Le Bandit. Шестьдесят спинов по полторы тысячи. Простая задача — выйти в ноль. Если сможешь — значит, ты умеешь чувствовать момент. Это важнее, чем кажется.',
    choices: null
  },
  d_deal: {
    text: 'San Quentin. Высокая волатильность. Двадцать пять спинов по шесть тысяч. Окупи — и я поверю, что ты не случайный человек. Остальное — на твой страх и риск.',
    choices: null
  },
  d_truth: {
    text: 'Скажи мне честно. Как думаешь, сколько я здесь работаю? Не бойся обидеть. Я давно не обижаюсь.',
    choices: [
      { text: 'Лет пятнадцать.', favor: 15, reply: 'Пятнадцать. Ты... угадал. Как? Впрочем, неважно. За прозорливость — награда. Лёгкое задание.', override: { cost: 100000, targetWin: 120000, task: 'Бонус в Book of Dead за 100 000 ₽. Цель — выиграть ≥ 120 000 (окупить +20%). Награда за честность.' } },
      { text: 'Всю жизнь, наверное.', favor: 5, reply: 'Всю жизнь... иногда мне кажется, что да. Спасибо. Стандартное задание.', override: { cost: 120000, targetWin: 180000, task: 'Бонус в Book of Dead за 120 000 ₽. Цель — выиграть ≥ 180 000 (x1.5).' } },
      { text: 'Не знаю. И знать не хочу.', favor: -10, reply: 'Честно. Больно, но честно. Я уважаю честность. Но задание будет сложнее.', override: { cost: 150000, targetWin: 300000, task: 'Бонус в Book of Dead за 150 000 ₽. Цель — выиграть ≥ 300 000 (x2). За дерзость.' } }
    ]
  },
  d_depth: {
    text: 'Money Train 3. Двести тысяч за бонус. Удвой их — и я покажу тебе то, что скрыто от остальных. Не сможешь — что ж. Здесь дно близко.',
    choices: null
  },
  d_word: {
    text: 'Big Bass Bonanza. Сегодня он мне нравится. Двести пятьдесят тысяч за бонус. Удвой — и я поверю в тебя. Доверься моему чутью.',
    choices: null
  },
  d_stairs: {
    text: 'Wanted Dead or a Wild. Сорок спинов по семь с половиной тысяч. Просто выйди в ноль. Не гонись за большим. Верни своё — и идём дальше.',
    choices: null
  },
  d_ghost: {
    text: 'Я расскажу тебе то, чего не рассказывал никому. Пятнадцать лет назад я пришёл сюда таким же, как ты. Молодым, самоуверенным. У меня была семья — жена и дочь. Я проиграл всё: квартиру, машину, бизнес. Когда стало нечего проигрывать — я остался здесь. Владелец предложил сделку: я работаю проводником для новых игроков. Пока не найду того, кто пройдёт все комнаты. Тогда — свобода. Не нашёл ни одного. Пятнадцать лет. Скажи честно — что бы ты сделал на моём месте?',
    choices: [
      { text: 'Помог бы тебе. Чем смогу.', favor: 20, reply: 'Спасибо. Я не ждал такого ответа. Значит, будет сложная комната — ты заслужил.', override: { cost: 350000, targetWin: 1400000, task: 'Бонус в The Dog House Megaways за 350 000 ₽. Цель — выиграть ≥ 1 400 000 (x4). Настоящая игра.' } },
      { text: 'Забрал бы деньги. Ты сам виноват.', favor: -20, reply: 'Честно. Жёстко, но честно. Я бы, наверное, ответил так же. Пятнадцать лет назад.', override: { cost: 350000, targetWin: 700000, task: 'Бонус в The Dog House Megaways за 350 000 ₽. Цель — выиграть ≥ 700 000 (x2). Лёгкая задача для чистых рук.' } },
      { text: 'Не знаю. Слишком сложный вопрос.', favor: 5, reply: 'Честно. Неопределённо, но честно. Я не обижаюсь.', override: { cost: 350000, targetWin: 875000, task: 'Бонус в The Dog House Megaways за 350 000 ₽. Цель — выиграть ≥ 875 000 (x2.5).' } }
    ]
  },
  d_faith: {
    text: 'Dead or Alive 2. Слот, который давно молчит. Слишком давно. Но у меня предчувствие. Поверь мне. Триста пятьдесят тысяч за бонус. Удвой — и я не забуду.',
    choices: null
  },
  d_dance: {
    text: 'Fruit Party 2. Максимальная ставка сессии. Четыреста пятьдесят тысяч за бонус. Утрой — и я пойму, что не ошибся в тебе. Это важно. Не для тебя. Для меня.',
    choices: null
  },
  d_key: {
    text: 'Sugar Supreme. Четыреста пятьдесят тысяч за бонус. Утрой. Это мой последний ключ. Он твой. Используй с умом.',
    choices: null
  },
  d_decision: {
    text: 'Осталось два шага. Скажи мне — чего ты хочешь на самом деле? Не то, что принято. То, что ты чувствуешь, когда остаёшься с собой наедине.',
    choices: [
      { text: 'Денег. Побольше.', favor: 0, reply: 'Деньги. Просто. Ясно. Я уважаю ясность. Пусть будет по-твоему.', override: { cost: 400000, targetWin: 1200000, task: 'Бонус в Gates of Olympus Super Scatter за 400 000 ₽. Цель — выиграть ≥ 1 200 000 (x3).' } },
      { text: 'Свободы. Твоей и моей.', favor: 20, reply: 'Свободу... Даже не для себя. Для меня. Ты... ты необычный человек.', override: { cost: 400000, targetWin: 1600000, task: 'Бонус в Gates of Olympus Super Scatter за 400 000 ₽. Цель — выиграть ≥ 1 600 000 (x4). Свобода требует усилий.' } },
      { text: 'Уважения. Твоего.', favor: 10, reply: 'Уважение — единственная валюта, которая не обесценивается. Хороший выбор. Ты его уже получил.', override: { cost: 400000, targetWin: 1200000, task: 'Бонус в Gates of Olympus Super Scatter за 400 000 ₽. Цель — выиграть ≥ 1 200 000 (x3).' } },
      { text: 'Всё сразу. Хочу всё.', favor: -10, reply: 'Всё сразу... Так говорят дети. И игроки. И те, и другие обычно проигрывают.', override: { cost: 500000, targetWin: 2500000, task: 'Бонус в Gates of Olympus Super Scatter за 500 000 ₽. Цель — выиграть ≥ 2 500 000 (x5). Всё — так всё.' } }
    ]
  },
  d_last_game: {
    text: 'Финальная партия. Ты можешь забрать всё, что накопил. Или — сыграть за меня. Одну игру. Последнюю. Если победишь — владелец отпустит меня. Если проиграешь — я останусь. Но ты уйдёшь с деньгами в любом случае. Так что решай: ты играешь за себя или за меня?',
    choices: [
      { text: 'За себя. Мне нужны деньги.', favor: 0, reply: 'Разумно. Я не в обиде. Правда. Иди и забери своё.', override: { cost: 500000, targetWin: 2000000, task: 'Бонус в Sweet Bonanza 1000 за 500 000 ₽. Цель — выиграть ≥ 2 000 000 (x4). Твой куш.' }, endingMod: 'self' },
      { text: 'За тебя. Ты заслужил.', favor: 25, reply: 'Ты... Ты правда это сделал. Я не забуду. Даже если проиграем.', override: { cost: 500000, targetWin: 3000000, task: 'Бонус в Sweet Bonanza 1000 за 500 000 ₽. Цель — выиграть ≥ 3 000 000 (x6). Настоящая игра.' }, endingMod: 'maestro' },
      { text: 'А что получу я?', favor: -20, reply: 'А... Ты торгуешься. Умно. Но я не могу предложить больше, чем есть. Что ж. Играй.', override: { cost: 500000, targetWin: 2500000, task: 'Бонус в Sweet Bonanza 1000 за 500 000 ₽. Цель — выиграть ≥ 2 500 000 (x5).' }, endingMod: 'greed' }
    ]
  }
};
