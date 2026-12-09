(function () {
  'use strict';

  const STATE = {
    started: false, finished: false,
    balance: STARTING_BALANCE, favor: 50,
    currentRoomId: 1,
    completedRooms: [], results: {},
    dialogueChoices: {}, chatViewers: [],
    endingMod: null, roomOverrides: {},
    collectedDigits: [],
    viewerRewards: {},
    secondChanceUsed: false
  };

  const $ = (id) => document.getElementById(id);
  const SCREENS = ['intro', 'hub', 'dialogue', 'finale'];
  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;
  let currentChatRoom = null;
  let currentRoomTemp = null;

  function formatMoney(n) {
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(Math.round(n));
    return sign + abs.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';
  }

  function saveState() { try { localStorage.setItem('kazino_nol_v1', JSON.stringify(STATE)); } catch (e) {} }
  function loadState() {
    try {
      const raw = localStorage.getItem('kazino_nol_v1');
      if (!raw) return false;
      Object.assign(STATE, JSON.parse(raw));
      return STATE.started;
    } catch (e) { return false; }
  }

  function showScreen(name) {
    const curtain = $('transitionCurtain');
    curtain.classList.add('active');
    setTimeout(() => {
      SCREENS.forEach(s => { const el = $('screen-' + s); if (el) el.classList.toggle('active', s === name); });
      window.scrollTo(0, 0);
      setTimeout(() => curtain.classList.remove('active'), 150);
    }, 250);
  }

  function openModal(id) { $(id).classList.remove('hidden'); }
  function closeModal(id) { $(id).classList.add('hidden'); }

  function updateTopBars() {
    const bb = $('balanceBar'), fb = $('favorBar');
    if (!bb || !fb) return;
    if (STATE.started) { bb.classList.remove('hidden'); fb.classList.remove('hidden'); }
    else { bb.classList.add('hidden'); fb.classList.add('hidden'); }

    const bv = $('balanceValue');
    bv.textContent = formatMoney(STATE.balance);
    bv.classList.toggle('negative', STATE.balance < 0);

    const pct = Math.max(0, Math.min(100, (STATE.balance / STARTING_BALANCE) * 100));
    const fill = $('balanceFill');
    fill.style.width = pct + '%';
    fill.classList.remove('warn', 'danger');
    if (STATE.balance < 0) fill.classList.add('danger');
    else if (pct < 20) fill.classList.add('warn');

    $('favorValue').textContent = Math.round(STATE.favor);
    $('favorFill').style.width = STATE.favor + '%';
  }

  function changeBalance(delta) {
    STATE.balance += delta;
    if (delta !== 0) {
      const el = document.createElement('div');
      el.className = 'floating-number ' + (delta > 0 ? 'gain' : 'loss');
      el.textContent = (delta > 0 ? '+' : '') + formatMoney(delta);
      el.style.right = '40px';
      el.style.top = delta > 0 ? '120px' : '180px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2000);
    }
    updateTopBars(); saveState();
  }

  function changeFavor(delta) {
    if (delta === 0) return;
    STATE.favor = Math.max(0, Math.min(100, STATE.favor + delta));
    const el = document.createElement('div');
    el.className = 'floating-number ' + (delta > 0 ? 'favor-gain' : 'favor-loss');
    el.textContent = (delta > 0 ? '+' : '') + delta + ' ✦';
    el.style.right = '40px';
    el.style.top = '240px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2000);
    updateTopBars(); saveState();
  }

  function spawnGoldParticles() {
    for (let i = 0; i < 35; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'gold-particle' + (Math.random() > 0.5 ? ' diamond' : '');
        p.style.left = Math.random() * 100 + 'vw';
        p.style.top = '-20px';
        p.style.animationDelay = Math.random() * 0.6 + 's';
        p.style.animationDuration = (2 + Math.random() * 1.5) + 's';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 4000);
      }, i * 30);
    }
  }

  // ═══════════ ИНТРО ═══════════
  function runIntro() {
    showScreen('intro');
    document.querySelectorAll('.intro-line').forEach(line => {
      setTimeout(() => { line.style.opacity = '1'; }, parseInt(line.dataset.delay));
    });
    setTimeout(() => {
      const btn = $('introContinue');
      btn.classList.remove('hidden');
      btn.onclick = startGame;
    }, 11000);
  }

  function startGame() {
    STATE.started = true;
    saveState();
    updateTopBars();
    showScreen('hub');
    setTimeout(renderHub, 400);
    setMaestroSpeech('Двадцать комнат. Баланс — миллион. Каждая комната — реальное задание. Не подведи.');
  }

  // ═══════════ HUB ═══════════
  function renderHub() {
    mountMaestro('#maestroContainer');
    const grid = $('roomsGrid');
    grid.innerHTML = '';

    const current = ROOMS.find(r => r.id === STATE.currentRoomId);
    const act = current ? current.act : 1;
    $('actTitle').textContent = ACTS[act].num;
    $('actSubtitle').textContent = ACTS[act].title;

    ROOMS.forEach(room => {
      const tile = document.createElement('div');
      tile.className = 'room-tile';
      const isDone = STATE.completedRooms.includes(room.id);
      const isLocked = room.id > STATE.currentRoomId;
      const isCurrent = room.id === STATE.currentRoomId && !isDone;

      if (isDone) tile.classList.add('done');
      else if (isLocked) tile.classList.add('locked');
      else if (isCurrent) tile.classList.add('current');

      if (room.chatType) tile.classList.add('chat-room');
      if (room.isFinal) tile.classList.add('final-room');

      const num = document.createElement('div');
      num.className = 'room-num';
      num.textContent = isDone ? '✓' : String(room.id).padStart(2, '0');

      const name = document.createElement('div');
      name.className = 'room-name';
      name.textContent = room.title;

      tile.appendChild(num);
      tile.appendChild(name);

      if (!isDone && !room.isFinal) {
        const diff = DIFFICULTY[room.difficulty];
        const badge = document.createElement('div');
        badge.className = 'room-difficulty ' + diff.class;
        badge.textContent = diff.label;
        tile.appendChild(badge);
      }

      if (room.chatType && !isDone) {
        const hint = document.createElement('div');
        hint.className = 'room-reward-hint';
        hint.textContent = '🎁 приз зрителю';
        tile.appendChild(hint);
      }

      if (isCurrent) tile.onclick = () => enterRoom(room);
      grid.appendChild(tile);
    });

    // Прогресс кода
    const codeProgress = $('codeProgress');
    codeProgress.innerHTML = `
      <div class="lbl">ЦИФРЫ КОДА (${STATE.collectedDigits.length}/4)</div>
      <div class="digits">
        ${[0,1,2,3].map(i => {
          const d = STATE.collectedDigits[i] || '·';
          return `<div class="digit ${STATE.collectedDigits[i] ? 'filled' : ''}">${d}</div>`;
        }).join('')}
      </div>
    `;

    $('rulesOpenBtn').onclick = () => openModal('modalRules');
    $('resetBtn').onclick = () => {
      if (confirm('Сбросить весь прогресс?')) { localStorage.removeItem('kazino_nol_v1'); location.reload(); }
    };
  }

  function setMaestroSpeech(text) {
    const el = $('maestroSpeech');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = text; el.style.opacity = '1'; }, 300);
  }

  // ═══════════ ВХОД В КОМНАТУ ═══════════
  function enterRoom(room) {
    if (room.isFinal) { showScreen('finale'); setTimeout(startFinale, 400); return; }
    if (room.dialogueBefore && DIALOGUES[room.dialogueBefore]) { startDialogue(room.dialogueBefore, room); return; }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ═══════════ ДИАЛОГ ═══════════
  function startDialogue(dialogueId, room) {
    currentDialogueId = dialogueId;
    pendingRoomAfterDialogue = room;
    const d = DIALOGUES[dialogueId];
    if (!d) { finishDialogue(); return; }

    showScreen('dialogue');
    setTimeout(() => {
      mountMaestro('#dialogueMaestro');
      typeText(d.text, () => renderChoices(d));
    }, 400);
  }

  function typeText(text, onDone) {
    const el = $('dialogueText');
    if (!el) return;
    el.textContent = '';
    el.classList.remove('typed-done');
    let i = 0;
    const interval = setInterval(() => {
      el.textContent = text.slice(0, i);
      i++;
      if (i > text.length) { clearInterval(interval); el.classList.add('typed-done'); if (onDone) onDone(); }
    }, 18);
  }

  function renderChoices(dialogue) {
    const wrap = $('dialogueChoices');
    wrap.innerHTML = '';
    const cont = $('dialogueContinue');
    cont.classList.add('hidden');
    if (!dialogue.choices) { cont.classList.remove('hidden'); cont.onclick = finishDialogue; return; }
    dialogue.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dialogue-choice';
      btn.textContent = choice.text;
      btn.style.animationDelay = (idx * 0.1) + 's';
      btn.onclick = () => selectChoice(dialogue, idx, choice);
      wrap.appendChild(btn);
    });
  }

  function selectChoice(dialogue, idx, choice) {
    STATE.dialogueChoices[currentDialogueId] = idx;
    if (choice.favor) changeFavor(choice.favor);
    if (choice.override && pendingRoomAfterDialogue) STATE.roomOverrides[pendingRoomAfterDialogue.id] = choice.override;
    if (choice.endingMod) STATE.endingMod = choice.endingMod;
    saveState();
    $('dialogueChoices').innerHTML = '';
    typeText(choice.reply || '...', () => {
      const cont = $('dialogueContinue');
      cont.classList.remove('hidden');
      cont.onclick = finishDialogue;
    });
  }

  function finishDialogue() {
    const room = pendingRoomAfterDialogue;
    pendingRoomAfterDialogue = null;
    currentDialogueId = null;
    if (!room) { showScreen('hub'); setTimeout(renderHub, 400); return; }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ═══════════ КОМНАТА ═══════════
  function getEffectiveRoom(room) {
    const o = STATE.roomOverrides[room.id];
    if (o) return Object.assign({}, room, {
      cost: o.cost !== undefined ? o.cost : room.cost,
      targetWin: o.targetWin !== undefined ? o.targetWin : room.targetWin,
      task: o.task || room.task,
      targetHint: o.targetHint || room.targetHint,
      isMultTarget: o.isMultTarget || room.isMultTarget,
      targetMult: o.targetMult || room.targetMult
    });
    return room;
  }

  function renderRoom(room) {
    const eff = getEffectiveRoom(room);
    currentRoomTemp = eff;
    showScreen('hub');

    setTimeout(() => {
      $('roomNumBig').textContent = String(eff.id).padStart(2, '0');
      const diff = DIFFICULTY[eff.difficulty];
      const diffEl = $('roomDiff');
      diffEl.textContent = diff.label;
      diffEl.className = 'room-diff ' + diff.class;

      $('roomTitle').textContent = eff.title;
      $('roomLocation').textContent = eff.location;
      $('roomCost').textContent = formatMoney(eff.cost);
      $('roomTask').textContent = eff.task;

      const mult = (eff.targetWin / eff.cost).toFixed(2).replace(/\.00$/, '').replace(/\.0$/, '');
      if (eff.isMultTarget && eff.targetMult) {
        $('roomTarget').textContent = 'x' + eff.targetMult + ' в бонусе';
      } else {
        $('roomTarget').textContent = formatMoney(eff.targetWin) + ' (x' + mult + ')';
      }

      // Подсказка от уважения
      const hint = $('roomHint');
      if (STATE.favor >= 50 && eff.targetMult) {
        hint.textContent = '✦ Маэстро шепчет: этот слот часто даёт x' + eff.targetMult + ' при удачной сессии.';
        hint.style.display = 'block';
      } else if (STATE.favor >= 50 && eff.cost) {
        hint.textContent = '✦ Маэстро шепчет: играй спокойно, не гонись за максимумом.';
        hint.style.display = 'block';
      } else {
        hint.style.display = 'none';
      }

      const winInput = $('winInput');
      winInput.value = '';
      $('roomPreview').textContent = '';
      $('roomPreview').className = 'room-preview';

      winInput.oninput = () => {
        const win = parseFloat(winInput.value) || 0;
        const preview = $('roomPreview');
        if (win === 0) { preview.textContent = ''; preview.className = 'room-preview'; return; }
        const profit = win - eff.cost;
        if (win >= eff.targetWin) {
          preview.textContent = '✓ ЦЕЛЬ ДОСТИГНУТА · прибыль ' + formatMoney(profit);
          preview.className = 'room-preview success';
        } else {
          preview.textContent = '✕ ЦЕЛЬ НЕ ДОСТИГНУТА · убыток ' + formatMoney(profit);
          preview.className = 'room-preview fail';
        }
      };

      $('btnConfirm').onclick = () => confirmRoom(eff, true);
      $('btnFail').onclick = () => {
        if (confirm('Отметить как провал?')) confirmRoom(eff, false);
      };

      openModal('modalRoom');
    }, 300);
  }

  function confirmRoom(room, success) {
    let win = parseFloat($('winInput').value) || 0;

    if (success && win < room.targetWin) {
      if (!confirm('Ты ввёл ' + formatMoney(win) + ', а цель — ' + formatMoney(room.targetWin) + '. Всё равно отметить как победу?')) return;
    }
    if (!success) win = win || 0;

    // Второй шанс от уважения (при провале)
    if (!success && STATE.favor >= 70 && !STATE.secondChanceUsed) {
      if (confirm('✦ Маэстро вмешивается: «Я дам тебе второй шанс. Один раз. Сыграй ещё». Использовать?')) {
        STATE.secondChanceUsed = true;
        saveState();
        closeModal('modalRoom');
        setMaestroSpeech('Второй шанс использован. Не подведи.');
        return;
      }
    }

    closeModal('modalRoom');

    // Результат
    const profit = win - room.cost;
    STATE.results[room.id] = { cost: room.cost, win, targetWin: room.targetWin, profit, success, title: room.title };
    if (!STATE.completedRooms.includes(room.id)) STATE.completedRooms.push(room.id);

    changeBalance(profit);

    if (success) {
      const ratio = room.targetWin / room.cost;
      changeFavor(ratio >= 3 ? 8 : ratio >= 2 ? 5 : 3);
    } else {
      changeFavor(-4);
    }

    // Награда зрителю
    let viewerReward = 0;
    if (room.chatType && STATE.chatViewers.length > 0) {
      const lastViewer = STATE.chatViewers[STATE.chatViewers.length - 1];
      if (success) {
        if (STATE.favor >= 50) viewerReward = 5000;
        else if (STATE.favor >= 30) viewerReward = 3000;
        else viewerReward = 2000;
        STATE.viewerRewards[lastViewer] = (STATE.viewerRewards[lastViewer] || 0) + viewerReward;
      }
    }

    // Цифра кода
    let digit = null;
    if (room.digit && !STATE.collectedDigits.includes(room.digit)) {
      // сохраняем в правильном порядке (по комнатам 5,10,15,19)
      const expectedOrder = [4, 8, 2, 1];
      const idx = expectedOrder.indexOf(room.digit);
      if (idx >= 0 && !STATE.collectedDigits[idx]) {
        STATE.collectedDigits[idx] = room.digit;
        digit = room.digit;
      }
    }

    STATE.currentRoomId = Math.min(20, room.id + 1);
    saveState();

    showResult(success, room, profit, viewerReward, digit);
  }

  function showResult(success, room, profit, viewerReward, digit) {
    const overlay = $('resultOverlay');
    const inner = $('resultInner');
    inner.className = 'result-inner ' + (success ? 'win' : 'lose');
    if (success) spawnGoldParticles();
    else { document.body.classList.add('flash-red'); setTimeout(() => document.body.classList.remove('flash-red'), 600); }

    const sign = profit >= 0 ? '+' : '';
    let extraHTML = '';
    if (viewerReward > 0) {
      extraHTML += `<div class="result-reward">🎁 Зритель получает ${formatMoney(viewerReward)}</div>`;
    }
    if (digit) {
      extraHTML += `<div class="result-digit">✦ Маэстро шепчет цифру: ${digit}</div>`;
    }

    inner.innerHTML = `
      <span class="result-icon">${success ? '✦' : '✕'}</span>
      <h2 class="result-title">${success ? 'ПОБЕДА' : 'ПРОВАЛ'}</h2>
      <div class="result-amount">${sign}${formatMoney(profit)}</div>
      <div class="result-detail">${success ? 'Хорошо. Маэстро доволен.' : 'Бывает. Маэстро запомнит.'}</div>
      ${extraHTML}
      <div class="result-stats">УВАЖЕНИЕ ${Math.round(STATE.favor)}/100 · БАЛАНС ${formatMoney(STATE.balance)}</div>
      <button class="btn-gold" id="resultContinue">ПРОДОЛЖИТЬ</button>
    `;
    overlay.classList.remove('hidden');
    $('resultContinue').onclick = () => {
      overlay.classList.add('hidden');
      showScreen('hub');
      setTimeout(renderHub, 400);
    };
  }

  // ═══════════ ЧАТ ═══════════
  function startChatPick(room) {
    currentChatRoom = room;
    showScreen('hub');
    setTimeout(() => {
      const titles = { slot: 'СЛОТ НА ВЫБОР ЗАЛА', slot_and_bet: 'ЗРИТЕЛЬ РЕШАЕТ', two_slots: 'ДВА СЛОТА', mirror: 'ЗЕРКАЛА' };
      const descs = {
        slot: 'Маэстро приглашает зрителя. Введи ник — или выбери случайного. Слот и ставку определит он.',
        slot_and_bet: 'Зритель выбирает слот и ставку. Его выбор — закон.',
        two_slots: 'Выбери зрителя. Пусть назовёт слот, в котором хочет увидеть x2.',
        mirror: 'Зритель выбирает, какой слот играем первым.'
      };
      $('chatTitle').textContent = titles[room.chatType] || 'ЗРИТЕЛЬ';
      $('chatDesc').textContent = descs[room.chatType] || '';
      $('chatPickResult').classList.add('hidden');
      $('chatPickExtra').innerHTML = '';
      $('chatPickContinue').classList.add('hidden');
      $('viewerNameInput').value = '';
      $('viewerSubmit').disabled = true;
      $('viewerRandom').disabled = false;
      $('viewerNameInput').disabled = false;
      $('viewerSubmit').disabled = false;

      $('viewerNameInput').oninput = () => {
        $('viewerSubmit').disabled = $('viewerNameInput').value.trim().length < 2;
      };
      $('viewerSubmit').onclick = () => {
        const v = $('viewerNameInput').value.trim();
        if (v.length >= 2) pickViewer(v, room);
      };
      $('viewerNameInput').onkeydown = (e) => {
        if (e.key === 'Enter') {
          const v = $('viewerNameInput').value.trim();
          if (v.length >= 2) pickViewer(v, room);
        }
      };
      $('viewerRandom').onclick = () => {
        pickViewer('Зритель_' + Math.floor(Math.random() * 900 + 100), room);
      };
      $('chatPickContinue').onclick = () => {
        closeModal('modalChat');
        renderRoom(room);
      };

      openModal('modalChat');
    }, 300);
  }

  function pickViewer(name, room) {
    STATE.chatViewers.push(name);
    saveState();

    $('chatPickResult').textContent = '✦ ' + name;
    $('chatPickResult').classList.remove('hidden');

    const extra = $('chatPickExtra');
    extra.innerHTML = '';

    const needsSlot = ['slot', 'slot_and_bet', 'two_slots', 'mirror'].includes(room.chatType);
    if (needsSlot) {
      const label = document.createElement('label');
      label.textContent = 'Слот, который выбрал зритель';
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Sweet Bonanza / Gates of Olympus / ...';
      extra.appendChild(label);
      extra.appendChild(input);
    }
    if (room.chatType === 'slot_and_bet') {
      const label = document.createElement('label');
      label.textContent = 'Ставка зрителя (₽)';
      const input = document.createElement('input');
      input.type = 'number';
      input.placeholder = '100';
      extra.appendChild(label);
      extra.appendChild(input);
    }

    $('viewerNameInput').disabled = true;
    $('viewerSubmit').disabled = true;
    $('viewerRandom').disabled = true;
    $('chatPickContinue').classList.remove('hidden');
  }

  // ═══════════ ФИНАЛ ═══════════
  function startFinale() {
    const hint = STATE.collectedDigits.length === 4
      ? 'КОД: ' + STATE.collectedDigits.join('')
      : 'Не все цифры собраны. Попробуй угадать.';
    $('finaleCodeHint').textContent = hint;
    $('finaleEnding').classList.add('hidden');
    $('codeWrap').classList.remove('hidden');
    $('finaleText').classList.remove('hidden');
    $('vault').classList.remove('open');
    $('codeInput').value = '';

    $('codeSubmit').onclick = () => {
      if ($('codeInput').value.trim() === FINAL_CODE) openVault();
      else {
        $('codeInput').classList.add('shake');
        setTimeout(() => $('codeInput').classList.remove('shake'), 500);
        $('codeInput').value = '';
      }
    };
  }

  function openVault() {
    $('vault').classList.add('open');
    $('codeWrap').classList.add('hidden');
    $('finaleText').classList.add('hidden');
    spawnGoldParticles();
    setTimeout(() => {
      const el = $('finaleEnding');
      el.innerHTML = determineEnding();
      el.classList.remove('hidden');
      STATE.finished = true;
      saveState();
    }, 1400);
  }

  function determineEnding() {
    const favor = STATE.favor;
    const mod = STATE.endingMod;
    let html = '';

    if (favor >= 80 || mod === 'maestro') {
      html = `
        <h2>МАЭСТРО СВОБОДЕН</h2>
        <p>Сейф открывается. Внутри — не деньги. Внутри — <span class="gold">ключ</span>. Обычный ключ от двери на улицу.</p>
        <p>Маэстро смотрит на него долго. Потом — на тебя. И улыбается. Впервые за пятнадцать лет.</p>
        <p class="gold">«Спасибо», — говорит он. — «Я не забуду».</p>
        <p>Он выходит. За дверью — утро. Настоящее, не казинное. Он идёт к семье.</p>
        <p>Ты остаёшься с джекпотом и историей, которую будут рассказывать в каждом казино мира.</p>
      `;
    } else if (favor >= 40) {
      html = `
        <h2>ТЫ УШЁЛ С ДЕНЬГАМИ</h2>
        <p>Сейф открывается. Деньги. Много денег. Ты берёшь их.</p>
        <p>Маэстро стоит в стороне. Улыбается — грустно, но искренне.</p>
        <p class="gold">«Хорошая игра», — говорит он. — «Иди. Не оглядывайся».</p>
        <p>Ты выходишь. За спиной закрывается дверь. Где-то в мире снова загорается вывеска «КАЗИНО НОЛЬ». Но это уже не твоя история.</p>
        <p>Маэстро остаётся. Ещё на несколько лет. Может быть, ты вернёшься. Может быть, нет.</p>
      `;
    } else {
      html = `
        <h2>ТЫ ЗАБРАЛ ВСЁ</h2>
        <p>Сейф открывается. Ты берёшь всё — деньги, фишки, что-то ещё, что блестит.</p>
        <p>Маэстро не смотрит. Он отвернулся.</p>
        <p class="gold">«Я знал», — говорит он тихо. — «С самого начала знал».</p>
        <p>Ты выходишь. За спиной — тишина. Через минуту ты уже не помнишь его лица. Но где-то глубоко внутри — что-то ноет.</p>
        <p>Возможно, это совесть. Возможно, что-то другое.</p>
      `;
    }

    const totalViewerRewards = Object.values(STATE.viewerRewards).reduce((a, b) => a + b, 0);
    const viewerList = Object.entries(STATE.viewerRewards).map(([name, sum]) => `${name} — ${formatMoney(sum)}`).join('<br>');

    html += `
      <div class="ending-stats">
        <strong>Уважение Маэстро:</strong> ${Math.round(favor)}/100<br>
        <strong>Итоговый баланс:</strong> ${formatMoney(STATE.balance)}<br>
        <strong>Прибыль/убыток:</strong> ${formatMoney(STATE.balance - STARTING_BALANCE)}<br>
        <strong>Пройдено комнат:</strong> ${STATE.completedRooms.length} из 20<br>
        <strong>Цифры кода:</strong> ${STATE.collectedDigits.length}/4 (${STATE.collectedDigits.join('') || '—'})
        ${totalViewerRewards > 0 ? '<br><br><strong>Награды зрителям:</strong><br>' + viewerList : ''}
      </div>
    `;
    return html;
  }

  // ═══════════ INIT ═══════════
  function init() {
    spawnBgFloaters();
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.onclick = () => closeModal(btn.dataset.close);
    });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.add('hidden'); };
    });

    const started = loadState();
    if (started && STATE.currentRoomId > 1) {
      updateTopBars();
      showScreen('hub');
      setTimeout(renderHub, 400);
    } else {
      runIntro();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
