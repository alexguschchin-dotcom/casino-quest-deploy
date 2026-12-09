(function () {
  'use strict';

  const STATE = {
    started: false, finished: false,
    balance: STARTING_BALANCE, favor: 50,
    currentRoomId: 1,
    completedRooms: [], results: {},
    dialogueChoices: {}, chatViewers: [],
    endingMod: null, roomOverrides: {},
    creditsTaken: 0
  };

  const $ = (id) => document.getElementById(id);
  const SCREENS = ['intro', 'hub', 'rules', 'dialogue', 'room', 'chat-pick', 'finale'];
  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;

  function formatMoney(n) {
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(Math.round(n));
    return sign + abs.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';
  }

  function saveState() { try { localStorage.setItem('etazh_nol_v3', JSON.stringify(STATE)); } catch (e) {} }
  function loadState() {
    try {
      const raw = localStorage.getItem('etazh_nol_v3');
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
    }, 300);
  }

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

  function animateFloat(text, kind) {
    const el = document.createElement('div');
    el.className = 'floating-number ' + kind;
    el.textContent = text;
    el.style.right = '40px';
    el.style.top = kind.includes('loss') ? '180px' : '120px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2000);
  }

  function changeBalance(delta) {
    STATE.balance += delta;
    if (delta !== 0) animateFloat((delta > 0 ? '+' : '') + formatMoney(delta), delta > 0 ? 'gain' : 'loss');
    updateTopBars(); saveState();
  }

  function changeFavor(delta) {
    if (delta === 0) return;
    STATE.favor = Math.max(0, Math.min(100, STATE.favor + delta));
    animateFloat((delta > 0 ? '+' : '') + delta + ' ✦', delta > 0 ? 'favor-gain' : 'favor-loss');
    updateTopBars(); saveState();
  }

  function spawnGoldParticles() {
    for (let i = 0; i < 40; i++) {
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
    setMaestroSpeech('Двадцать комнат. Баланс — один миллион. Каждая комната — покупка бонуса. Окупи — победишь. Не окупи — я запомню.');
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

      if (isCurrent) tile.onclick = () => enterRoom(room);
      grid.appendChild(tile);
    });

    $('rulesOpenBtn').onclick = () => showScreen('rules');
    $('resetBtn').onclick = () => {
      if (confirm('Сбросить весь прогресс?')) { localStorage.removeItem('etazh_nol_v3'); location.reload(); }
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
    }, 20);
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
      btn.style.animationDelay = (idx * 0.12) + 's';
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
      task: o.task || room.task
    });
    return room;
  }

  function renderRoom(room) {
    const eff = getEffectiveRoom(room);
    showScreen('room');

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

      const mult = (eff.targetWin / eff.cost).toFixed(2).replace(/\.00$/, '');
      $('roomTarget').textContent = formatMoney(eff.targetWin) + ' (x' + mult + ')';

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

      $('btnConfirm').onclick = () => confirmRoom(eff);
    }, 400);
  }

  function confirmRoom(room) {
    const win = parseFloat($('winInput').value) || 0;
    if (win <= 0 && !confirm('Ты правда ничего не выиграл? Баланс уйдёт в минус на ' + formatMoney(room.cost) + '.')) return;

    const success = win >= room.targetWin;
    STATE.results[room.id] = {
      cost: room.cost, win: win, targetWin: room.targetWin,
      success, title: room.title
    };
    STATE.completedRooms.push(room.id);

    // Баланс: + выигрыш, - стоимость бонуса
    changeBalance(win - room.cost);

    // Уважение
    if (success) changeFavor(room.targetWin / room.cost >= 3 ? 8 : room.targetWin / room.cost >= 2 ? 5 : 3);
    else changeFavor(-4);

    STATE.currentRoomId = Math.min(20, room.id + 1);
    saveState();

    // Кредит если баланс ушёл в минус
    if (STATE.balance < 0 && STATE.currentRoomId <= 19) {
      setTimeout(() => {
        showResult(success, room);
        setTimeout(() => offerCredit(), 3500);
      }, 100);
      return;
    }

    showResult(success, room);
  }

  function offerCredit() {
    // Убираем предыдущий оверлей если есть
    const existing = document.querySelector('.result-overlay:not(.hidden)');
    if (existing) existing.classList.add('hidden');

    const overlay = $('resultOverlay');
    const inner = $('resultInner');
    inner.className = 'result-inner lose';

    inner.innerHTML = `
      <span class="result-icon">✦</span>
      <h2 class="result-title" style="font-size:1.8rem;">КРЕДИТ МАЭСТРО</h2>
      <div class="result-amount">+${formatMoney(CREDIT_AMOUNT)}</div>
      <div class="result-detail">
        Баланс ушёл в минус, друг мой. Я дам тебе ещё. Но запомню этот момент.<br>
        <span style="color:var(--red)">−${CREDIT_FAVOR_COST} уважения</span>
      </div>
      <button class="btn-gold" id="creditConfirm">ПРИНЯТЬ КРЕДИТ</button>
    `;

    overlay.classList.remove('hidden');

    $('creditConfirm').onclick = () => {
      STATE.creditsTaken++;
      STATE.balance += CREDIT_AMOUNT;
      STATE.favor = Math.max(0, STATE.favor - CREDIT_FAVOR_COST);
      saveState();
      updateTopBars();
      overlay.classList.add('hidden');
      showScreen('hub');
      setTimeout(renderHub, 400);
      setMaestroSpeech('Кредит выдан. Не подведи меня, друг мой.');
    };
  }

  function showResult(success, room) {
    const overlay = $('resultOverlay');
    const inner = $('resultInner');
    const res = STATE.results[room.id];

    inner.className = 'result-inner ' + (success ? 'win' : 'lose');
    if (success) spawnGoldParticles();
    else { document.body.classList.add('flash-red'); setTimeout(() => document.body.classList.remove('flash-red'), 600); }

    const profit = res.win - room.cost;
    const sign = profit >= 0 ? '+' : '';

    inner.innerHTML = `
      <span class="result-icon">${success ? '✦' : '✕'}</span>
      <h2 class="result-title">${success ? 'ПОБЕДА' : 'ПРОВАЛ'}</h2>
      <div class="result-amount">${sign}${formatMoney(profit)}</div>
      <div class="result-detail">
        ${success
          ? `Ты выиграл ${formatMoney(res.win)} — цель достигнута. Маэстро доволен.`
          : `Ты выиграл ${formatMoney(res.win)} из ${formatMoney(room.targetWin)}. Маэстро запомнит.`}
      </div>
      <div class="result-favor">УВАЖЕНИЕ: ${Math.round(STATE.favor)}/100 · БАЛАНС: ${formatMoney(STATE.balance)}</div>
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
    showScreen('chat-pick');

    const titles = { slot: 'СЛОТ НА ВЫБОР ЗАЛА', slot_and_bet: 'ЗРИТЕЛЬ РЕШАЕТ', two_slots: 'ДВА СЛОТА', mirror: 'ЗЕРКАЛА' };
    const descs = {
      slot: 'Маэстро приглашает зрителя. Назови ник — или доверься случаю. Слот выбирает он.',
      slot_and_bet: 'Случайный зритель выбирает и слот, и ставку. Это его право.',
      two_slots: 'Выбери зрителя. Пусть назовёт слот, в котором хочет увидеть x2.',
      mirror: 'Голос зрителя определит, какой слот играем первым.'
    };

    setTimeout(() => {
      $('chatPickTitle').textContent = titles[room.chatType] || 'ЗРИТЕЛЬ';
      $('chatPickDesc').textContent = descs[room.chatType] || '';
      $('chatPickResult').classList.add('hidden');
      $('chatPickExtra').innerHTML = '';
      $('chatPickContinue').classList.add('hidden');
      $('chatPickRandomWrap').classList.remove('hidden');
      $('chatPickManualWrap').classList.add('hidden');
      $('randomPickBtn').disabled = false;
      $('viewerNameInput').value = '';

      document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === 'random');
        btn.onclick = () => {
          document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const isRand = btn.dataset.mode === 'random';
          $('chatPickRandomWrap').classList.toggle('hidden', !isRand);
          $('chatPickManualWrap').classList.toggle('hidden', isRand);
        };
      });

      $('randomPickBtn').onclick = () => pickViewer('Зритель_' + Math.floor(Math.random() * 900 + 100), room);
      $('viewerNameInput').oninput = () => { $('randomPickBtn').disabled = $('viewerNameInput').value.trim().length < 2; };
      $('viewerNameInput').onkeydown = (e) => {
        if (e.key === 'Enter') {
          const v = $('viewerNameInput').value.trim();
          if (v.length >= 2) pickViewer(v, room);
        }
      };
      $('chatPickContinue').onclick = () => renderRoom(room);
    }, 400);
  }

  function pickViewer(name, room) {
    STATE.chatViewers.push(name);
    saveState();

    const result = $('chatPickResult');
    result.textContent = '✦ ' + name;
    result.classList.remove('hidden');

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
      label.textContent = 'Ставка, которую выбрал зритель (₽)';
      const input = document.createElement('input');
      input.type = 'number';
      input.placeholder = '100';
      extra.appendChild(label);
      extra.appendChild(input);
    }

    $('randomPickBtn').disabled = true;
    $('chatPickContinue').classList.remove('hidden');
  }

  // ═══════════ ФИНАЛ ═══════════

  function startFinale() {
    $('finaleCodeHint').textContent = 'КОД: ' + FINAL_CODE;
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

    // Лучшая концовка — уважение >= 80 или играл за Маэстро
    if (favor >= 80 || mod === 'maestro') {
      html = `
        <h2>МАЭСТРО СВОБОДЕН</h2>
        <p>Сейф открывается. За ним — не деньги. За ним — <span class="gold">свет</span>. Утренний свет, которого Маэстро не видел сто лет.</p>
        <p>Он делает шаг. И ещё один. И вдруг — смеётся. Впервые за всё время, что ты его знал.</p>
        <p class="gold">«Спасибо», — говорит он. И исчезает.</p>
        <p>Ты выходишь с джекпотом и легендой, которую будут рассказывать в каждом казино мира.</p>
      `;
    } else if (favor >= 40) {
      html = `
        <h2>ТЫ УШЁЛ С ДЕНЬГАМИ</h2>
        <p>Сейф открывается. Деньги. Много денег. Ты берёшь их.</p>
        <p>Маэстро стоит в стороне и улыбается — грустно, но искренне.</p>
        <p class="gold">«Хорошая игра», — говорит он. — «Иди. И не оглядывайся».</p>
        <p>Ты выходишь. За спиной закрывается дверь. Где-то в мире снова загорается вывеска «ЭТАЖ НОЛЬ». Но это уже не твоя история.</p>
      `;
    } else {
      html = `
        <h2>ТЫ ЗАБРАЛ ВСЁ</h2>
        <p>Сейф открывается. Ты берёшь всё — деньги, фишки, что-то ещё, что блестит.</p>
        <p>Маэстро не смотрит. Он отвернулся.</p>
        <p class="gold">«Я знал», — говорит он тихо. — «С самого начала знал».</p>
        <p>Ты выходишь. За спиной — тишина. Через минуту ты уже не помнишь его лица. Но где-то глубоко внутри — что-то ноет.</p>
      `;
    }

    html += `
      <div class="ending-stats">
        <strong>Уважение Маэстро:</strong> ${Math.round(favor)}/100<br>
        <strong>Итоговый баланс:</strong> ${formatMoney(STATE.balance)}<br>
        <strong>Пройдено комнат:</strong> ${STATE.completedRooms.length} из 20<br>
        <strong>Кредитов взято:</strong> ${STATE.creditsTaken}
        ${STATE.chatViewers.length > 0 ? '<br><strong>Зрители в игре:</strong> ' + STATE.chatViewers.join(', ') : ''}
      </div>
    `;

    return html;
  }

  // ═══════════ INIT ═══════════

  function init() {
    spawnBgFloaters();
    const started = loadState();
    if (started && STATE.currentRoomId > 1) {
      updateTopBars();
      showScreen('hub');
      setTimeout(renderHub, 400);
    } else {
      runIntro();
    }
    const closeRules = $('rulesCloseBtn');
    if (closeRules) closeRules.onclick = () => { showScreen('hub'); setTimeout(renderHub, 400); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
