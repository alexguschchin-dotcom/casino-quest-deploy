/* ═══════════════════════════════════════════════════════
   ЭТАЖ НОЛЬ — Логика игры
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ═══════════ СОСТОЯНИЕ ═══════════
  const STATE = {
    favor: 50,
    currentRoomId: 1,
    completedRooms: [],
    results: {},              // roomId -> { cost, win, mult, success }
    dialogueChoices: {},      // dialogueId -> choiceIndex
    chatViewers: [],          // имена зрителей
    endingMod: null,          // 'self' | 'maestro'
    roomOverrides: {},        // roomId -> кастомный task (от диалога)
    started: false,
    finished: false
  };

  // ═══════════ DOM ═══════════
  const $ = (id) => document.getElementById(id);
  const screens = {
    intro: $('screen-intro'),
    hub: $('screen-hub'),
    dialogue: $('screen-dialogue'),
    room: $('screen-room'),
    chat: $('screen-chat-pick'),
    finale: $('screen-finale')
  };

  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;

  // ═══════════ СОХРАНЕНИЕ ═══════════
  function saveState() {
    try {
      localStorage.setItem('etazh_nol_save', JSON.stringify(STATE));
    } catch (e) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem('etazh_nol_save');
      if (!raw) return false;
      const data = JSON.parse(raw);
      Object.assign(STATE, data);
      return STATE.started;
    } catch (e) {
      return false;
    }
  }

  // ═══════════ УТИЛИТЫ ═══════════
  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo(0, 0);
  }

  function updateFavorBar() {
    const bar = $('favorBar');
    const fill = $('favorFill');
    const val = $('favorValue');
    if (!bar) return;

    if (STATE.started) bar.classList.remove('hidden');
    else bar.classList.add('hidden');

    fill.style.width = Math.max(0, Math.min(100, STATE.favor)) + '%';
    val.textContent = Math.round(STATE.favor);

    // Цвет по уровню
    if (STATE.favor >= 70) {
      fill.style.background = 'linear-gradient(90deg, #f5c542, #ffdb6b)';
    } else if (STATE.favor >= 40) {
      fill.style.background = 'linear-gradient(90deg, #a8872e, #f5c542)';
    } else {
      fill.style.background = 'linear-gradient(90deg, #8a2be2, #a8872e)';
    }
  }

  function changeFavor(delta) {
    STATE.favor = Math.max(0, Math.min(100, STATE.favor + delta));
    updateFavorBar();
    saveState();

    if (delta !== 0) {
      const flash = document.createElement('div');
      flash.textContent = (delta > 0 ? '+' : '') + delta + ' ✦';
      flash.style.cssText = `
        position: fixed; top: 80px; right: 40px; z-index: 4000;
        font-family: 'Cinzel', serif; font-size: 1.6rem; font-weight: 700;
        color: ${delta > 0 ? '#f5c542' : '#ff4d4d'};
        text-shadow: 0 0 20px currentColor;
        pointer-events: none;
        animation: fadeInUp 0.6s ease, fadeInUp 1.5s ease 0.6s reverse forwards;
      `;
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 2200);
    }
  }

  function playSound(type) {
    // Опционально: подключай Web Audio API здесь
  }

  function spawnGoldParticles() {
    for (let i = 0; i < 25; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'gold-particle';
        p.style.left = Math.random() * 100 + 'vw';
        p.style.top = '-20px';
        p.style.animationDelay = Math.random() * 0.5 + 's';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 2500);
      }, i * 40);
    }
  }

  // ═══════════ ИНТРО ═══════════
  function runIntro() {
    showScreen('intro');

    document.querySelectorAll('.intro-line').forEach(line => {
      const delay = parseInt(line.dataset.delay);
      setTimeout(() => {
        line.style.animationDelay = '0s';
        line.style.opacity = '1';
        line.style.transform = 'translateY(0)';
      }, delay);
    });

    setTimeout(() => {
      const btn = $('introContinue');
      btn.classList.remove('hidden');
      btn.addEventListener('click', startGame);
    }, 8000);
  }

  function startGame() {
    STATE.started = true;
    saveState();
    showScreen('hub');
    updateFavorBar();
    renderHub();
    setMaestroSpeech('Двадцать комнат. Девяносто минут. Пройдёшь — получишь всё, что захочешь. Не пройдёшь — останешься здесь. Со мной.');
  }

  // ═══════════ HUB ═══════════
  function renderHub() {
    mountMaestro('#maestroContainer');

    const actHeader = $('actHeader');
    const grid = $('roomsGrid');
    grid.innerHTML = '';

    // Определяем акт по текущей комнате
    const current = ROOMS.find(r => r.id === STATE.currentRoomId);
    const currentAct = current ? current.act : 1;
    actHeader.textContent = ACTS[currentAct] || ACTS[1];

    ROOMS.forEach(room => {
      const tile = document.createElement('div');
      tile.className = 'room-tile';
      tile.dataset.id = room.id;

      const isDone = STATE.completedRooms.includes(room.id);
      const isCurrent = room.id === STATE.currentRoomId;
      const isLocked = room.id > STATE.currentRoomId;

      if (isDone) tile.classList.add('done');
      else if (isLocked) tile.classList.add('locked');
      else if (room.chatType) tile.classList.add('chat-room');
      else if (room.isFinal) tile.classList.add('final-room');

      if (room.isFinal) tile.classList.add('final-room');

      const num = document.createElement('div');
      num.className = 'room-num';
      num.textContent = isDone ? '✓' : room.id;

      const name = document.createElement('div');
      name.className = 'room-name';
      name.textContent = room.title;

      tile.appendChild(num);
      tile.appendChild(name);

      if (isCurrent && !isDone) {
        tile.addEventListener('click', () => enterRoom(room));
      }

      grid.appendChild(tile);
    });

    // Кнопка сброса
    $('resetBtn').onclick = () => {
      if (confirm('Сбросить весь прогресс?')) {
        localStorage.removeItem('etazh_nol_save');
        location.reload();
      }
    };
  }

  function setMaestroSpeech(text) {
    const el = $('maestroSpeech');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent = text;
      el.style.opacity = '1';
    }, 300);
  }

  // ═══════════ ВХОД В КОМНАТУ ═══════════
  function enterRoom(room) {
    // Сначала диалог, если есть
    if (room.dialogueBefore) {
      const dialogue = DIALOGUES[room.dialogueBefore];
      if (dialogue) {
        startDialogue(room.dialogueBefore, room);
        return;
      }
    }

    // Чат-выбор, если нужен
    if (room.chatType) {
      startChatPick(room);
      return;
    }

    // Финальная комната
    if (room.isFinal) {
      startFinale();
      return;
    }

    // Обычная комната
    renderRoom(room);
  }

  // ═══════════ ДИАЛОГ ═══════════
  function startDialogue(dialogueId, room) {
    currentDialogueId = dialogueId;
    pendingRoomAfterDialogue = room;
    const dialogue = DIALOGUES[dialogueId];
    if (!dialogue) {
      finishDialogue();
      return;
    }

    showScreen('dialogue');
    mountMaestro('#dialogueMaestro');
    setDialogueText(dialogue.text);
    renderChoices(dialogue);
  }

  function setDialogueText(text) {
    const el = $('dialogueText');
    el.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      el.textContent = text.slice(0, i);
      i++;
      if (i > text.length) clearInterval(interval);
    }, 18);
  }

  function renderChoices(dialogue) {
    const container = $('dialogueChoices');
    container.innerHTML = '';
    $('dialogueContinue').classList.add('hidden');

    if (!dialogue.choices) {
      $('dialogueContinue').classList.remove('hidden');
      $('dialogueContinue').onclick = finishDialogue;
      return;
    }

    dialogue.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dialogue-choice';
      btn.textContent = choice.text;
      btn.onclick = () => selectChoice(dialogue, idx, choice);
      container.appendChild(btn);
    });
  }

  function selectChoice(dialogue, idx, choice) {
    STATE.dialogueChoices[currentDialogueId] = idx;
    changeFavor(choice.favor || 0);

    // Сохраняем override задания
    if (choice.task && pendingRoomAfterDialogue) {
      STATE.roomOverrides[pendingRoomAfterDialogue.id] = choice.task;
    }
    if (choice.endingMod) {
      STATE.endingMod = choice.endingMod;
    }

    saveState();

    // Показываем ответ
    const container = $('dialogueChoices');
    container.innerHTML = '';
    setDialogueText(choice.reply || '...');
    $('dialogueContinue').classList.remove('hidden');
    $('dialogueContinue').onclick = finishDialogue;
  }

  function finishDialogue() {
    const room = pendingRoomAfterDialogue;
    pendingRoomAfterDialogue = null;
    currentDialogueId = null;

    if (!room) {
      showScreen('hub');
      return;
    }

    // Если это чат-комната, запускаем выбор
    if (room.chatType) {
      startChatPick(room);
      return;
    }

    renderRoom(room);
  }

  // ═══════════ КОМНАТА ═══════════
  function renderRoom(room) {
    showScreen('room');

    $('roomAct').textContent = ACTS[room.act] || '';
    $('roomTitle').textContent = room.title;
    $('roomLocation').textContent = room.location;

    // Task — либо override от диалога, либо обычный
    const override = STATE.roomOverrides[room.id];
    $('roomTask').textContent = override || room.task;
    $('roomHint').textContent = room.hint || '';

    // Очищаем поля
    $('costInput').value = '';
    $('winInput').value = '';
    $('multInput').value = '';

    // Обработчики
    $('costInput').oninput = updateMultiplier;
    $('winInput').oninput = updateMultiplier;

    $('btnSuccess').onclick = () => completeRoom(true);
    $('btnFail').onclick = () => completeRoom(false);
  }

  function updateMultiplier() {
    const cost = parseFloat($('costInput').value) || 0;
    const win = parseFloat($('winInput').value) || 0;
    if (cost > 0) {
      $('multInput').value = (win / cost).toFixed(2);
    } else {
      $('multInput').value = '';
    }
  }

  function completeRoom(success) {
    const room = ROOMS.find(r => r.id === STATE.currentRoomId);
    if (!room) return;

    const cost = parseFloat($('costInput').value) || 0;
    const win = parseFloat($('winInput').value) || 0;
    const mult = cost > 0 ? win / cost : 0;

    if (!cost || !win) {
      alert('Заполни стоимость и выигрыш.');
      return;
    }

    STATE.results[room.id] = {
      cost, win, mult, success, title: room.title
    };
    STATE.completedRooms.push(room.id);

    // Влияние на уважение (небольшое, за игру)
    if (success) {
      // Победы повышают уважение, если игрок ставил много
      if (mult >= 20) changeFavor(3);
      else if (mult >= 50) changeFavor(5);
    } else {
      // Провал — небольшой минус, но не критичный
      changeFavor(-2);
    }

    // Переход к следующей комнате
    STATE.currentRoomId = Math.min(20, room.id + 1);

    saveState();
    showResult(success, room);
  }

  function showResult(success, room) {
    const overlay = $('resultOverlay');
    const content = $('resultContent');
    const result = STATE.results[room.id];

    content.className = 'result-content ' + (success ? 'win' : 'lose');

    let icon, title, subtitle;
    if (success) {
      icon = '✦';
      title = 'ПОБЕДА';
      subtitle = `Иксовка x${result.mult.toFixed(2)}`;
      spawnGoldParticles();
    } else {
      icon = '✕';
      title = 'ПРОВАЛ';
      subtitle = 'Маэстро запомнит.';
      document.body.classList.add('flash-red');
      setTimeout(() => document.body.classList.remove('flash-red'), 500);
    }

    content.innerHTML = `
      <span class="result-icon">${icon}</span>
      <h2 class="result-title">${title}</h2>
      <p class="result-subtitle">${subtitle}</p>
      <p class="result-favor">Уважение: ${Math.round(STATE.favor)} / 100</p>
      <button class="btn-gold result-continue">ПРОДОЛЖИТЬ</button>
    `;

    overlay.classList.remove('hidden');

    content.querySelector('.result-continue').onclick = () => {
      overlay.classList.add('hidden');
      if (STATE.currentRoomId > 20) {
        // Всё пройдено
        showScreen('hub');
        renderHub();
      } else {
        showScreen('hub');
        renderHub();
      }
    };
  }

  // ═══════════ ЧАТ-ВЫБОР ═══════════
  function startChatPick(room) {
    showScreen('chat');

    const titles = {
      slot: 'СЛОТ НА ВЫБОР ЗАЛА',
      slot_and_bet: 'ЗРИТЕЛЬ РЕШАЕТ',
      two_slots: 'ДВА СЛОТА',
      mirror: 'ЗЕРКАЛА'
    };
    const descs = {
      slot: 'Маэстро приглашает зрителя. Назови ник — или доверься случаю. Слот выбирает он.',
      slot_and_bet: 'Случайный зритель выбирает и слот, и ставку. Это его право.',
      two_slots: 'Выбери зрителя. Пусть назовёт слот, в котором хочет увидеть х30.',
      mirror: 'Голосование зрителя определит порядок: какой слот играем первым.'
    };

    $('chatPickTitle').textContent = titles[room.chatType] || 'ЗРИТЕЛЬ ИЗ ЗАЛА';
    $('chatPickDesc').textContent = descs[room.chatType] || '';

    $('chatPickRandom').classList.remove('hidden');
    $('chatPickManual').classList.add('hidden');
    $('randomResult').classList.add('hidden');
    $('chatPickContinue').classList.add('hidden');
    $('chatPickExtra').innerHTML = '';
    $('viewerName').value = '';

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === 'random');
      btn.onclick = () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.dataset.mode === 'random') {
          $('chatPickRandom').classList.remove('hidden');
          $('chatPickManual').classList.add('hidden');
        } else {
          $('chatPickRandom').classList.add('hidden');
          $('chatPickManual').classList.remove('hidden');
        }
      };
    });

    $('randomPickBtn').onclick = () => {
      const nickname = 'Зритель_' + Math.floor(Math.random() * 900 + 100);
      showViewerPicked(nickname, room);
    };

    $('chatPickContinue').onclick = () => {
      renderRoom(room);
    };
  }

  function showViewerPicked(nickname, room) {
    STATE.chatViewers.push(nickname);
    saveState();

    const result = $('randomResult');
    result.textContent = '✦ ' + nickname;
    result.classList.remove('hidden');

    // Дополнительные поля — слот и/или ставка
    const extra = $('chatPickExtra');
    extra.innerHTML = '';

    if (room.chatType === 'slot' || room.chatType === 'slot_and_bet' || room.chatType === 'two_slots') {
      const label = document.createElement('label');
      label.textContent = 'Слот, который выбрал зритель';
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Sweet Bonanza / Gates of Olympus / ...';
      input.id = 'chatSlotInput';
      extra.appendChild(label);
      extra.appendChild(input);
    }

    if (room.chatType === 'slot_and_bet') {
      const label = document.createElement('label');
      label.textContent = 'Ставка, которую выбрал зритель (₽)';
      const input = document.createElement('input');
      input.type = 'number';
      input.placeholder = '200';
      input.id = 'chatBetInput';
      extra.appendChild(label);
      extra.appendChild(input);
    }

    if (room.chatType === 'mirror') {
      const label = document.createElement('label');
      label.textContent = 'Какой слот играем первым?';
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Название слота';
      input.id = 'chatSlotInput';
      extra.appendChild(label);
      extra.appendChild(input);
    }

    $('chatPickContinue').classList.remove('hidden');
    $('randomPickBtn').disabled = true;
  }

  // ═══════════ ФИНАЛ ═══════════
  function startFinale() {
    showScreen('finale');
    $('finaleCodeHint').textContent = 'КОД: ' + FINAL_CODE;
    $('finaleEnding').classList.add('hidden');
    $('codeInputWrap').classList.remove('hidden');
    $('finaleText').classList.remove('hidden');
    $('codeInput').value = '';

    $('codeSubmit').onclick = () => {
      const entered = $('codeInput').value.trim();
      if (entered === FINAL_CODE) {
        openVault();
      } else {
        $('codeInput').classList.add('shake');
        setTimeout(() => $('codeInput').classList.remove('shake'), 400);
        $('codeInput').value = '';
      }
    };
  }

  function openVault() {
    $('vault').classList.add('open');
    $('codeInputWrap').classList.add('hidden');
    $('finaleText').classList.add('hidden');
    spawnGoldParticles();
    setTimeout(showEnding, 1200);
  }

  function showEnding() {
    const ending = determineEnding();
    const endingEl = $('finaleEnding');
    endingEl.classList.remove('hidden');
    endingEl.innerHTML = ending;

    // Отмечаем игру как завершённую
    STATE.finished = true;
    saveState();
  }

  function determineEnding() {
    const favor = STATE.favor;
    const mod = STATE.endingMod;

    let endingHTML = '';

    if (favor >= 80 || mod === 'maestro') {
      endingHTML = `
        <h2>МАЭСТРО СВОБОДЕН</h2>
        <p>Сейф открывается. За ним — не деньги. За ним — <span class="gold">свет</span>. Утренний свет, которого Маэстро не видел сто лет.</p>
        <p>Он делает шаг. И ещё один. И вдруг — смеётся. Впервые за всё время, что ты его знал.</p>
        <p>Ты выходишь вместе с ним. На улице — рассвет. Маэстро смотрит на небо, как ребёнок.</p>
        <p class="gold">«Спасибо», — говорит он. И исчезает.</p>
        <p>Ты остаёшься с джекпотом и легендой, которую будут рассказывать в каждом казино мира.</p>
      `;
    } else if (favor >= 40) {
      endingHTML = `
        <h2>ТЫ УШЁЛ С ДЕНЬГАМИ</h2>
        <p>Сейф открывается. Деньги. Много денег. Ты берёшь их.</p>
        <p>Маэстро стоит в стороне и улыбается — грустно, но искренне.</p>
        <p class="gold">«Хорошая игра», — говорит он. — «Иди. И не оглядывайся».</p>
        <p>Ты выходишь. За спиной закрывается дверь. Где-то в мире снова загорается вывеска «ЭТАЖ НОЛЬ». Но это уже не твоя история.</p>
      `;
    } else {
      endingHTML = `
        <h2>ТЫ ЗАБРАЛ ВСЁ</h2>
        <p>Сейф открывается. Ты берёшь всё — деньги, фишки, что-то ещё, что блестит.</p>
        <p>Маэстро не смотрит. Он отвернулся.</p>
        <p class="gold">«Я знал», — говорит он тихо. — «С самого начала знал».</p>
        <p>Ты выходишь. За спиной — тишина. Через минуту ты уже не помнишь его лица. Но где-то глубоко внутри — что-то ноет. Может, совесть. Может, что-то другое.</p>
      `;
    }

    // Зрители
    if (STATE.chatViewers.length > 0) {
      endingHTML += `
        <div class="viewers">
          <strong>Зрители, участвовавшие в игре:</strong><br>
          ${STATE.chatViewers.map(v => '✦ ' + v).join('<br>')}
        </div>
      `;
    }

    // Статистика
    const totalRooms = STATE.completedRooms.length;
    endingHTML += `
      <div class="viewers">
        <strong>Итог:</strong> пройдено ${totalRooms} из 20 комнат · Уважение: ${Math.round(STATE.favor)}/100
      </div>
    `;

    return endingHTML;
  }

  // ═══════════ ИНИЦИАЛИЗАЦИЯ ═══════════
  function init() {
    const wasStarted = loadState();

    if (wasStarted && STATE.currentRoomId > 1) {
      showScreen('hub');
      updateFavorBar();
      renderHub();
      setMaestroSpeech('Ты вернулся. Я знал.');
    } else {
      runIntro();
    }

    updateFavorBar();
  }

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
})();
