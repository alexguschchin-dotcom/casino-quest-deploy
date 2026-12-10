(function () {
  'use strict';

  // ═══════════════════════════════════════════════════════════
  // STATE
  // ═══════════════════════════════════════════════════════════
  const STATE = {
    started: false, finished: false,
    balance: STARTING_BALANCE, favor: 50,
    currentRoomId: 1,
    completedRooms: [], results: {},
    dialogueChoices: {}, chatViewers: [],
    endingMod: null, roomOverrides: {},
    collectedDigits: [], viewerRewards: {},
    secondChanceUsed: false,
    streak: 0, maxStreak: 0,
    achievements: {},
    playCount: 0,
    soundEnabled: true
  };

  const OBS_MODE = new URLSearchParams(location.search).get('obs') === '1';
  const SAVE_KEY = 'kazino_nol_v3';
  const SCREENS = ['intro', 'hub', 'dialogue', 'finale'];

  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;
  let currentRoom = null;
  let typingTimer = null;
  let votingTimer = null;
  let votingActive = false;
  let saveTimer = null;

  const $ = (id) => document.getElementById(id);

  // ═══════════════════════════════════════════════════════════
  // SOUND
  // ═══════════════════════════════════════════════════════════
  const Sound = {
    ctx: null,
    init() {
      if (!this.ctx) {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      }
    },
    play(freq, dur, type = 'sine', vol = 0.06) {
      if (!STATE.soundEnabled || !this.ctx) return;
      try {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(); o.stop(this.ctx.currentTime + dur);
      } catch (e) {}
    },
    click()  { this.play(880, 0.05, 'square', 0.03); },
    hover()  { this.play(1200, 0.03, 'sine', 0.015); },
    win()    { this.play(523, 0.12); setTimeout(() => this.play(659, 0.12), 100); setTimeout(() => this.play(784, 0.3), 200); },
    lose()   { this.play(220, 0.18, 'sawtooth', 0.05); setTimeout(() => this.play(160, 0.35, 'sawtooth', 0.05), 150); },
    type()   { this.play(1500, 0.015, 'square', 0.012); },
    coin()   { this.play(1600, 0.08, 'triangle', 0.05); },
    digit()  { this.play(1047, 0.1); setTimeout(() => this.play(1568, 0.2), 100); },
    ach()    { this.play(659, 0.1); setTimeout(() => this.play(880, 0.1), 100); setTimeout(() => this.play(1319, 0.25), 200); },
    vault()  { this.play(131, 1.2, 'sawtooth', 0.05); setTimeout(() => this.play(196, 1.5), 300); }
  };

  // ═══════════════════════════════════════════════════════════
  // UTILS
  // ═══════════════════════════════════════════════════════════
  function formatMoney(n) {
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(Math.round(n));
    return sign + abs.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';
  }

  function debouncedSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(STATE)); } catch (e) {}
    }, 300);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      Object.assign(STATE, JSON.parse(raw));
      return STATE.started;
    } catch (e) { return false; }
  }

  function showScreen(name) {
    const curtain = $('transitionCurtain');
    curtain.classList.add('active');
    setTimeout(() => {
      SCREENS.forEach(s => {
        const el = $('screen-' + s);
        if (el) el.classList.toggle('active', s === name);
      });
      window.scrollTo(0, 0);
      setTimeout(() => curtain.classList.remove('active'), 150);
    }, 250);
  }

  function openModal(id) { $(id).classList.remove('hidden'); }
  function closeModal(id) { $(id).classList.add('hidden'); }

  // ✅ ИСПРАВЛЕНО: добавлен onNo
  function customConfirm(message, onYes, onNo) {
    $('confirmMessage').textContent = message;
    openModal('modalConfirm');
    $('confirmYes').onclick = () => {
      closeModal('modalConfirm');
      Sound.click();
      if (onYes) onYes();
    };
    $('confirmNo').onclick = () => {
      closeModal('modalConfirm');
      Sound.click();
      if (onNo) onNo();
    };
  }

  function setActTheme(act) {
    document.body.dataset.act = String(act);
  }

  // ═══════════════════════════════════════════════════════════
  // BALANCE / FAVOR
  // ═══════════════════════════════════════════════════════════
  function animateNumber(el, from, to, duration = 800) {
    const start = performance.now();
    function step(t) {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatMoney(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = formatMoney(to);
    }
    requestAnimationFrame(step);
  }

  function updateTopBars(animate = false) {
    const bb = $('balanceBar'), fb = $('favorBar');
    if (!bb || !fb) return;
    if (STATE.started && !OBS_MODE) {
      bb.classList.remove('hidden'); fb.classList.remove('hidden');
    } else {
      bb.classList.add('hidden'); fb.classList.add('hidden');
    }

    const bv = $('balanceValue');
    if (animate) {
      const old = parseFloat(bv.dataset.value || STATE.balance);
      animateNumber(bv, old, STATE.balance);
    } else {
      bv.textContent = formatMoney(STATE.balance);
    }
    bv.dataset.value = STATE.balance;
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

  function changeBalance(delta, animate = true) {
    STATE.balance += delta;
    if (delta !== 0) {
      const el = document.createElement('div');
      el.className = 'floating-number ' + (delta > 0 ? 'gain' : 'loss');
      el.textContent = (delta > 0 ? '+' : '') + formatMoney(delta);
      el.style.right = '40px';
      el.style.top = delta > 0 ? '120px' : '180px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2000);

      const bv = $('balanceValue');
      bv.classList.remove('bump');
      void bv.offsetWidth;
      bv.classList.add('bump');
      setTimeout(() => bv.classList.remove('bump'), 500);
    }
    updateTopBars(animate);
    debouncedSave();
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

    const fv = $('favorValue');
    fv.classList.remove('bump');
    void fv.offsetWidth;
    fv.classList.add('bump');
    setTimeout(() => fv.classList.remove('bump'), 500);

    if (STATE.favor >= 80) unlockAchievement('high_favor');
    if (STATE.favor <= 20) unlockAchievement('low_favor');

    updateTopBars();
    debouncedSave();
  }

  function spawnGoldParticles(count = 35) {
    for (let i = 0; i < count; i++) {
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

  function flashScreen(type) {
    const body = document.body;
    body.classList.remove('flash-red', 'flash-gold');
    void body.offsetWidth;
    body.classList.add(type === 'gold' ? 'flash-gold' : 'flash-red');
    setTimeout(() => body.classList.remove('flash-gold', 'flash-red'), 900);
  }

  function shakeScreen() {
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 500);
  }

  // ═══════════════════════════════════════════════════════════
  // ACHIEVEMENTS
  // ═══════════════════════════════════════════════════════════
  function unlockAchievement(id) {
    if (STATE.achievements[id]) return;
    const a = ACHIEVEMENTS[id];
    if (!a) return;
    STATE.achievements[id] = true;
    debouncedSave();
    Sound.ach();
    showAchievementToast(a);
  }

  function showAchievementToast(a) {
    const container = $('achievementsToast');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `<div class="icon">${a.icon}</div><div class="text"><div class="title">${a.title}</div><div class="desc">${a.desc}</div></div>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  // ═══════════════════════════════════════════════════════════
  // MAESTRO SVG
  // ═══════════════════════════════════════════════════════════
  function mountMaestro(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.innerHTML = '';
    el.insertAdjacentHTML('beforeend', `
      <svg viewBox="0 0 400 400" class="maestro-svg" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="auraGrad">
            <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#8a2be2" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a0f2e"/>
            <stop offset="100%" stop-color="#05020a"/>
          </linearGradient>
          <radialGradient id="faceGlow">
            <stop offset="0%" stop-color="#3a2050" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#0a0510" stop-opacity="1"/>
          </radialGradient>
        </defs>

        <circle class="aura" cx="200" cy="210" r="150" fill="url(#auraGrad)"/>
        <path d="M90 380 Q110 210 200 190 Q290 210 310 380 Z" fill="url(#bodyGrad)" stroke="#f5c542" stroke-width="0.6" stroke-opacity="0.3"/>
        <ellipse cx="200" cy="210" rx="110" ry="28" fill="#0a0510"/>
        <rect x="182" y="160" width="36" height="60" fill="#0a0510"/>
        <ellipse cx="200" cy="128" rx="58" ry="68" fill="url(#faceGlow)" stroke="#f5c542" stroke-width="0.6" stroke-opacity="0.25"/>
        <rect x="155" y="30" width="90" height="65" rx="3" fill="#0a0510" stroke="#f5c542" stroke-width="1.2"/>
        <rect x="140" y="88" width="120" height="12" rx="2" fill="#0a0510" stroke="#f5c542" stroke-width="1.2"/>
        <rect x="155" y="55" width="90" height="7" fill="#f5c542" opacity="0.5"/>
        <g class="eye-group">
          <ellipse cx="175" cy="135" rx="9" ry="5.5" fill="#f5c542"/>
          <ellipse cx="225" cy="135" rx="9" ry="5.5" fill="#f5c542"/>
        </g>
        <path d="M178 165 Q200 180 222 165" stroke="#f5c542" stroke-width="1.8" fill="none" stroke-opacity="0.7" stroke-linecap="round"/>
        <rect class="floating-card" x="72" y="175" width="32" height="46" rx="3" fill="#f5c542" opacity="0.9"/>
        <rect class="floating-card delay-1" x="290" y="195" width="32" height="46" rx="3" fill="#8a2be2" opacity="0.9"/>
        <rect class="floating-card delay-2" x="85" y="260" width="26" height="38" rx="3" fill="#ff3b3b" opacity="0.7"/>
        <line class="cane" x1="118" y1="222" x2="88" y2="378" stroke="#f5c542" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="118" cy="220" r="7" fill="#f5c542"/>
        <circle class="spark" cx="200" cy="10" r="2" fill="#f5c542"/>
        <circle class="spark" cx="165" cy="18" r="1.5" fill="#ffe08a"/>
        <circle class="spark" cx="240" cy="15" r="2" fill="#f5c542"/>
        <circle class="spark" cx="215" cy="25" r="1.5" fill="#ffe08a"/>
        <circle class="spark" cx="178" cy="5" r="2" fill="#f5c542"/>
        <ellipse class="smoke" cx="140" cy="200" rx="45" ry="22" fill="#8a2be2" opacity="0.18"/>
        <ellipse class="smoke" cx="260" cy="210" rx="48" ry="24" fill="#8a2be2" opacity="0.18"/>
        <ellipse class="smoke" cx="200" cy="195" rx="55" ry="26" fill="#8a2be2" opacity="0.12"/>
      </svg>
    `);
  }

  function maestroReact(type) {
    const svg = document.querySelector('.maestro-svg');
    if (!svg) return;
    svg.classList.add('reacting-' + type);
    setTimeout(() => svg.classList.remove('reacting-' + type), 1500);
  }

  // ═══════════════════════════════════════════════════════════
  // INTRO
  // ✅ ИСПРАВЛЕНО: используем animationDelay вместо inline opacity
  // ═══════════════════════════════════════════════════════════
  function runIntro() {
    showScreen('intro');
    document.querySelectorAll('.intro-line').forEach(line => {
      const delay = parseInt(line.dataset.delay) || 0;
      line.style.animationDelay = delay + 'ms';
    });
    setTimeout(() => {
      const btn = $('introContinue');
      btn.classList.remove('hidden');
      btn.onclick = startGame;
    }, 11000);
  }

  function startGame() {
    Sound.init();
    Sound.click();
    STATE.started = true;
    STATE.playCount = (STATE.playCount || 0) + 1;
    debouncedSave();
    updateTopBars();
    showScreen('hub');
    setTimeout(renderHub, 400);
  }

  // ═══════════════════════════════════════════════════════════
  // HUB
  // ═══════════════════════════════════════════════════════════
  function renderHub() {
    mountMaestro('#maestroContainer');
    const grid = $('roomsGrid');
    grid.innerHTML = '';

    const current = ROOMS.find(r => r.id === STATE.currentRoomId);
    const act = current ? current.act : 5;
    setActTheme(act);
    $('actTitle').textContent = ACTS[act].num;
    $('actSubtitle').textContent = ACTS[act].title;

    const idle = MAESTRO_IDLE[act] || MAESTRO_IDLE[1];
    setMaestroSpeech(idle[Math.floor(Math.random() * idle.length)]);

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
      num.textContent = isDone ? '✓' : (room.icon || String(room.id).padStart(2, '0'));

      const name = document.createElement('div');
      name.className = 'room-name';
      name.textContent = room.title;

      tile.appendChild(num);
      tile.appendChild(name);

      if (!isDone && !room.isFinal && room.cost > 0) {
        const diff = DIFFICULTY[room.difficulty];
        const badge = document.createElement('div');
        badge.className = 'room-difficulty ' + diff.class;
        badge.textContent = diff.label;
        tile.appendChild(badge);

        const mult = document.createElement('div');
        mult.className = 'room-mult';
        const m = (room.targetWin / room.cost);
        mult.textContent = 'x' + (m % 1 === 0 ? m : m.toFixed(1));
        tile.appendChild(mult);
      }

      if (room.chatType && !isDone) {
        const hint = document.createElement('div');
        hint.className = 'room-reward-hint';
        hint.textContent = '🎁 приз зрителю';
        tile.appendChild(hint);
      }

      if (isCurrent) {
        tile.onclick = () => { Sound.click(); enterRoom(room); };
        tile.onmouseenter = () => Sound.hover();
      }
      grid.appendChild(tile);
    });

    const codeProgress = $('codeProgress');
    codeProgress.innerHTML = `
      <div class="lbl">ЦИФРЫ КОДА (${STATE.collectedDigits.filter(Boolean).length}/4)</div>
      <div class="digits">
        ${[0,1,2,3].map(i => {
          const d = STATE.collectedDigits[i] || '·';
          return `<div class="digit ${STATE.collectedDigits[i] ? 'filled' : ''}">${d}</div>`;
        }).join('')}
      </div>
    `;

    $('rulesOpenBtn').onclick = () => { Sound.click(); openModal('modalRules'); };
    $('rulesClose').onclick = () => { Sound.click(); closeModal('modalRules'); };
    $('resetBtn').onclick = () => {
      Sound.click();
      customConfirm('Сбросить весь прогресс и достижения?', () => {
        localStorage.removeItem(SAVE_KEY);
        location.reload();
      });
    };
    const st = $('soundToggleBtn');
    if (st) {
      st.textContent = '🔊 Звук: ' + (STATE.soundEnabled ? 'ВКЛ' : 'ВЫКЛ');
      st.onclick = () => {
        STATE.soundEnabled = !STATE.soundEnabled;
        st.textContent = '🔊 Звук: ' + (STATE.soundEnabled ? 'ВКЛ' : 'ВЫКЛ');
        if (STATE.soundEnabled) Sound.click();
        debouncedSave();
      };
    }
  }

  function setMaestroSpeech(text) {
    const el = $('maestroSpeech');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = text; el.style.opacity = '1'; }, 300);
  }

  function enterRoom(room) {
    if (room.isFinal) { showScreen('finale'); setTimeout(startFinale, 400); return; }
    if (room.dialogueBefore && DIALOGUES[room.dialogueBefore]) { startDialogue(room.dialogueBefore, room); return; }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ═══════════════════════════════════════════════════════════
  // DIALOGUE
  // ═══════════════════════════════════════════════════════════
  function startDialogue(dialogueId, room) {
    currentDialogueId = dialogueId;
    pendingRoomAfterDialogue = room;
    const d = DIALOGUES[dialogueId];
    if (!d) { finishDialogue(); return; }

    showScreen('dialogue');
    setTimeout(() => {
      mountMaestro('#dialogueMaestro');
      typeText(d.text, () => renderChoices(d));
    }, 700);
  }

  function typeText(text, onDone) {
    if (typingTimer) clearTimeout(typingTimer);
    const el = $('dialogueText');
    if (!el) return;
    el.textContent = '';
    el.classList.remove('typed-done');
    let i = 0;
    function tick() {
      if (i >= text.length) { el.classList.add('typed-done'); if (onDone) onDone(); return; }
      const ch = text[i];
      el.textContent += ch;
      if (i % 3 === 0) Sound.type();
      let delay = 18;
      if ('.!?…'.includes(ch)) delay = 55;
      else if (',;:—'.includes(ch)) delay = 32;
      i++;
      typingTimer = setTimeout(tick, delay);
    }
    tick();
  }

  // ✅ ИСПРАВЛЕНО: сбрасываем vote state между диалогами
  function renderChoices(dialogue) {
    const wrap = $('dialogueChoices');
    wrap.innerHTML = '';
    const cont = $('dialogueContinue');
    cont.classList.add('hidden');

    // Сброс голосования
    if (votingTimer) { clearInterval(votingTimer); votingTimer = null; }
    votingActive = false;
    const voteBtn = $('voteBtn');
    voteBtn.disabled = false;
    voteBtn.textContent = '🎮 Голосование чата (20с)';
    $('voteTimer').classList.add('hidden');
    $('voteTimerBar').style.width = '100%';
    $('voteTimerText').textContent = '20';

    const voteWrap = $('dialogueVote');
    if (dialogue.choices && dialogue.choices.length > 1) {
      voteWrap.classList.remove('hidden');
      voteBtn.onclick = () => startVoting();
    } else {
      voteWrap.classList.add('hidden');
    }

    if (!dialogue.choices) {
      cont.classList.remove('hidden');
      cont.onclick = finishDialogue;
      return;
    }
    dialogue.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dialogue-choice';
      btn.textContent = (idx + 1) + '. ' + choice.text;
      btn.style.animationDelay = (idx * 0.1) + 's';
      btn.onclick = () => selectChoice(dialogue, idx, choice);
      wrap.appendChild(btn);
    });
  }

  function startVoting() {
    if (votingActive) return;
    votingActive = true;
    Sound.click();
    const timer = $('voteTimer');
    const bar = $('voteTimerBar');
    const txt = $('voteTimerText');
    timer.classList.remove('hidden');
    $('voteBtn').disabled = true;
    let left = 20;
    txt.textContent = left;
    bar.style.width = '100%';
    votingTimer = setInterval(() => {
      left--;
      txt.textContent = left;
      bar.style.width = (left / 20 * 100) + '%';
      if (left <= 0) {
        clearInterval(votingTimer);
        votingTimer = null;
        timer.classList.add('hidden');
        votingActive = false;
        $('voteBtn').disabled = false;
        $('voteBtn').textContent = '🎮 Голосование завершено';
      }
    }, 1000);
  }

  function selectChoice(dialogue, idx, choice) {
    Sound.click();
    if (votingTimer) { clearInterval(votingTimer); votingTimer = null; votingActive = false; }
    STATE.dialogueChoices[currentDialogueId] = idx;
    if (choice.favor) changeFavor(choice.favor);
    if (choice.override && pendingRoomAfterDialogue) STATE.roomOverrides[pendingRoomAfterDialogue.id] = choice.override;
    if (choice.endingMod) STATE.endingMod = choice.endingMod;
    debouncedSave();
    $('dialogueChoices').innerHTML = '';
    $('dialogueVote').classList.add('hidden');
    typeText(choice.reply || '...', () => {
      const cont = $('dialogueContinue');
      cont.classList.remove('hidden');
      cont.onclick = finishDialogue;
    });
  }

  function finishDialogue() {
    Sound.click();
    const room = pendingRoomAfterDialogue;
    pendingRoomAfterDialogue = null;
    currentDialogueId = null;
    if (!room) { showScreen('hub'); setTimeout(renderHub, 400); return; }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ═══════════════════════════════════════════════════════════
  // ROOM
  // ═══════════════════════════════════════════════════════════
  function getEffectiveRoom(room) {
    const o = STATE.roomOverrides[room.id];
    if (o) return Object.assign({}, room, {
      cost: o.cost !== undefined ? o.cost : room.cost,
      targetWin: o.targetWin !== undefined ? o.targetWin : room.targetWin,
      task: o.task || room.task
    });
    return Object.assign({}, room); // ✅ всегда копия — не мутируем ROOMS
  }

  function renderRoom(room) {
    const eff = getEffectiveRoom(room);
    currentRoom = eff;
    showScreen('hub');

    setTimeout(() => {
      $('roomNumBig').textContent = String(eff.id).padStart(2, '0');
      const diff = DIFFICULTY[eff.difficulty];
      const diffEl = $('roomDiff');
      diffEl.textContent = diff.label;
      diffEl.className = 'room-diff ' + diff.class;

      $('roomTitle').textContent = eff.title;
      $('roomLocation').textContent = eff.location;
      $('roomSlot').textContent = eff.slot;
      $('roomCost').textContent = formatMoney(eff.cost);
      $('roomTask').textContent = eff.task;

      let actionText = 'Бонус';
      if (eff.action === 'spins') actionText = 'Спины';
      else if (eff.action === 'table') actionText = 'Стол';
      else if (eff.action === 'live') actionText = 'Live';
      $('roomAction').textContent = actionText;

      const mult = (eff.targetWin / eff.cost).toFixed(2).replace(/\.00$/, '').replace(/\.0$/, '');
      $('roomTarget').textContent = formatMoney(eff.targetWin) + ' (x' + mult + ')';

      const hint = $('roomHint');
      if (STATE.favor >= 50) {
        hint.textContent = '✦ Маэстро: «Не гонись за максимумом. Просто верни своё — это уже победа».';
        hint.style.display = 'block';
      } else {
        hint.style.display = 'none';
      }

      const winInput = $('winInput');
      winInput.value = '';
      $('roomPreview').textContent = '';
      $('roomPreview').className = 'room-preview';
      $('btnCheck').disabled = true;

      winInput.oninput = () => {
        const win = parseFloat(winInput.value) || 0;
        const preview = $('roomPreview');
        const btn = $('btnCheck');
        if (winInput.value === '') {
          preview.textContent = '';
          preview.className = 'room-preview';
          btn.disabled = true;
          return;
        }
        const diff2 = win - eff.targetWin;
        if (win >= eff.targetWin) {
          preview.textContent = '✓ ЦЕЛЬ ДОСТИГНУТА · +' + formatMoney(diff2) + ' сверх цели';
          preview.className = 'room-preview positive';
        } else {
          preview.textContent = '✕ ЦЕЛИ НЕ ХВАТАЕТ · ' + formatMoney(diff2) + ' до цели';
          preview.className = 'room-preview negative';
        }
        btn.disabled = false;
      };

      $('btnCheck').onclick = () => checkResult(eff);
      $('btnSkip').onclick = () => {
        Sound.click();
        customConfirm('Пропустить задание и засчитать провал?', () => {
          winInput.value = '0';
          checkResult(eff);
        });
      };
      $('roomClose').onclick = () => { Sound.click(); closeModal('modalRoom'); };

      openModal('modalRoom');
    }, 300);
  }

  // ✅ ИСПРАВЛЕНО: разделён на 2 функции, чтобы отказ от второго шанса обрабатывался
  function checkResult(room) {
    const win = parseFloat($('winInput').value) || 0;
    const success = win >= room.targetWin;
    const profit = win - room.cost;

    closeModal('modalRoom');

    if (!success && STATE.favor >= 70 && !STATE.secondChanceUsed) {
      customConfirm(
        '✦ Маэстро вмешивается: «Я дам тебе второй шанс. Один раз. Сыграй ещё». Использовать?',
        () => {
          STATE.secondChanceUsed = true;
          debouncedSave();
          setMaestroSpeech('Второй шанс использован. Не подведи.');
          renderRoom(room);
        },
        () => {
          // Отказ — просто продолжаем с текущим результатом
          processRoomResult(room, win, success, profit);
        }
      );
      return;
    }

    processRoomResult(room, win, success, profit);
  }

  function processRoomResult(room, win, success, profit) {
    STATE.results[room.id] = { cost: room.cost, win, targetWin: room.targetWin, profit, success, title: room.title };
    if (!STATE.completedRooms.includes(room.id)) STATE.completedRooms.push(room.id);

    changeBalance(profit);

    if (success) {
      STATE.streak = (STATE.streak || 0) + 1;
      if (STATE.streak > (STATE.maxStreak || 0)) STATE.maxStreak = STATE.streak;
      const ratio = room.targetWin / room.cost;
      const favorDelta = ratio >= 3 ? 8 : ratio >= 2 ? 5 : 3;
      changeFavor(favorDelta);
      if (ratio >= 4) unlockAchievement('big_win');
      unlockAchievement('first_win');
      if (STATE.streak === 3) {
        unlockAchievement('streak_3');
        changeFavor(10);
        const bonus = Math.round(STATE.balance * 0.02);
        changeBalance(bonus);
        setMaestroSpeech('Три подряд. Ты чувствуешь стол. Продолжай.');
      }
      if (STATE.streak === 5) unlockAchievement('streak_5');
    } else {
      STATE.streak = 0;
      changeFavor(-4);
      if (profit < -300000) unlockAchievement('big_loss');
    }

    let viewerReward = 0;
    if (room.chatType && STATE.chatViewers.length > 0) {
      const lastViewer = STATE.chatViewers[STATE.chatViewers.length - 1];
      if (success) {
        if (STATE.favor >= 50) viewerReward = 5000;
        else if (STATE.favor >= 30) viewerReward = 3000;
        else viewerReward = 2000;
        STATE.viewerRewards[lastViewer] = (STATE.viewerRewards[lastViewer] || 0) + viewerReward;
        unlockAchievement('viewer_prize');
      }
    }

    if (room.digit) {
      const expectedOrder = ['4', '8', '2', '1'];
      const idx = expectedOrder.indexOf(room.digit);
      if (idx >= 0 && !STATE.collectedDigits[idx]) {
        STATE.collectedDigits[idx] = room.digit;
        unlockAchievement('first_digit');
        if (STATE.collectedDigits.filter(Boolean).length === 4) unlockAchievement('all_digits');
        setTimeout(() => Sound.digit(), 600);
      }
    }

    maestroReact(success ? 'win' : 'lose');

    if (success) {
      if (room.targetWin / room.cost >= 3) { spawnGoldParticles(50); flashScreen('gold'); }
      Sound.win();
    } else {
      Sound.lose();
      if (profit < -200000) shakeScreen();
      flashScreen('red');
    }

    if (room.act >= 3) unlockAchievement('act_3');
    if (room.act >= 5) unlockAchievement('act_5');

    STATE.currentRoomId = room.id + 1;
    if (STATE.currentRoomId > 20) STATE.currentRoomId = 20;
    debouncedSave();

    showResultOverlay(room, { profit, success, viewerReward });
  }

  function showResultOverlay(room, { profit, success, viewerReward }) {
    const overlay = document.createElement('div');
    overlay.className = 'result-overlay';
    const viewerLine = viewerReward ? `<div class="result-reward">🎁 Зритель получает ${formatMoney(viewerReward)}</div>` : '';
    overlay.innerHTML = `
      <div class="result-inner ${success ? 'win' : 'lose'}">
        <div class="result-icon">${success ? '★' : '✕'}</div>
        <div class="result-title">${success ? 'ПОБЕДА' : 'ПРОВАЛ'}</div>
        <div class="result-amount">${(profit >= 0 ? '+' : '') + formatMoney(profit)}</div>
        <div class="result-detail">${room.title}</div>
        ${viewerLine}
        <button class="btn-gold" id="resultContinue">Дальше →</button>
      </div>
    `;
    document.body.appendChild(overlay);
    $('resultContinue').onclick = () => {
      Sound.click();
      overlay.remove();
      showScreen('hub');
      setTimeout(renderHub, 400);
    };
  }

  // ═══════════════════════════════════════════════════════════
  // CHAT PICK
  // ═══════════════════════════════════════════════════════════
  function startChatPick(room) {
    openModal('modalChat');
    $('chatStep1').classList.remove('hidden');
    $('chatStep2').classList.add('hidden');
    $('viewerNameInput').value = '';
    $('chatPickExtra').innerHTML = '';
    $('chatPickResult').textContent = '';
    $('chatTitle').textContent = room.title;
    $('chatDesc').textContent = 'Назови зрителя, чей слот мы сыграем. Он получит награду при победе.';

    const onViewerSubmit = () => {
      const name = $('viewerNameInput').value.trim();
      if (!name) { $('viewerNameInput').focus(); return; }
      Sound.click();
      STATE.chatViewers.push(name);
      debouncedSave();
      $('chatStep1').classList.add('hidden');
      $('chatStep2').classList.remove('hidden');
      $('chatPickResult').textContent = '🎯 ' + name;

      const extra = $('chatPickExtra');
      extra.innerHTML = '';
      if (room.chatType === 'slot_and_bet') {
        extra.innerHTML = `
          <label>СЛОТ</label>
          <input type="text" id="slotInput" placeholder="Название слота">
          <label>СТАВКА (₽)</label>
          <input type="number" id="betInput" placeholder="0">
        `;
      } else if (room.chatType === 'two_slots') {
        extra.innerHTML = `
          <label>СЛОТ №1</label>
          <input type="text" id="slotInput" placeholder="Первый слот">
          <label>СЛОТ №2 (альтернатива)</label>
          <input type="text" id="slotInput2" placeholder="Второй слот">
        `;
      } else if (room.chatType === 'mirror') {
        extra.innerHTML = `
          <label>СЛОТ</label>
          <input type="text" id="slotInput" placeholder="Название слота">
        `;
      }
    };

    $('viewerSubmit').onclick = onViewerSubmit;
    $('viewerNameInput').onkeydown = (e) => { if (e.key === 'Enter') onViewerSubmit(); };

    // ✅ ИСПРАВЛЕНО: читаем оба слота (для two_slots) + клонируем room
    $('chatPickContinue').onclick = () => {
      Sound.click();
      closeModal('modalChat');
      const eff = getEffectiveRoom(room);
      const slot1 = ($('slotInput')?.value || '').trim();
      const slot2 = ($('slotInput2')?.value || '').trim();
      if (slot1 && slot2) eff.slot = slot1 + ' / ' + slot2;
      else if (slot1) eff.slot = slot1;
      else if (slot2) eff.slot = slot2;
      renderRoom(eff);
    };
    $('chatClose').onclick = () => {
      Sound.click();
      customConfirm('Закрыть? Прогресс комнаты не сохранится.', () => {
        closeModal('modalChat');
        showScreen('hub');
        setTimeout(renderHub, 400);
      });
    };
  }

  // ═══════════════════════════════════════════════════════════
  // FINALE
  // ═══════════════════════════════════════════════════════════
  function startFinale() {
    const vault = $('vault');
    vault.classList.remove('open');
    $('codeWrap').classList.remove('hidden');
    $('finaleEnding').classList.add('hidden');
    $('finaleText').classList.remove('hidden');
    $('codeInput').value = '';

    STATE.collectedDigits.forEach((d, i) => {
      if (d) setTimeout(() => {
        $('codeInput').value += d;
        Sound.digit();
      }, i * 350);
    });

    $('codeSubmit').onclick = () => {
      const val = $('codeInput').value.trim();
      if (val === FINAL_CODE) {
        Sound.vault();
        vault.classList.add('open');
        unlockAchievement('vault_opened');
        setTimeout(() => showEnding(), 1500);
      } else {
        Sound.lose();
        shakeScreen();
        flashScreen('red');
        $('codeInput').value = '';
        $('codeInput').placeholder = 'неверно';
        setTimeout(() => $('codeInput').placeholder = '0000', 1500);
      }
    };
  }

  function showEnding() {
    const mod = STATE.endingMod || 'self';
    const endings = {
      self: {
        title: 'СВОБОДА',
        color: 'linear-gradient(135deg, #1a2040, #05020a)',
        border: '2px solid #4a7aff',
        text: `Ты выходишь. За спиной закрывается дверь. В руках — сумма, которую ты заработал. Но когда ты оборачиваешься, заведения уже нет. Только пустая улица. И где-то там, в темноте, Маэстро остаётся ждать следующего игрока. Ты свободен. Он — нет.`
      },
      maestro: {
        title: 'ОСВОБОЖДЕНИЕ',
        color: 'linear-gradient(135deg, #3a2a1a, #0a0508)',
        border: '2px solid #f5c542',
        text: `Сейф открывается, и из него выходит свет. Маэстро делает шаг — и впервые за пятнадцать лет его ноги ступают по улице. Он оборачивается, смотрит на тебя долгим взглядом. «Ты не такой, как остальные. Спасибо». И исчезает в рассвете. Ты стоишь один. Но у тебя есть то, чего не было у него — будущее.`
      },
      greed: {
        title: 'ТОРГ',
        color: 'linear-gradient(135deg, #2a0a0a, #05020a)',
        border: '2px solid #ff3b3b',
        text: `Сейф открывается. Внутри — пусто. Только записка: «Ты торговался со мной. Я торговался с тобой. Ничья». Маэстро остаётся на месте. Ты выходишь с деньгами, но без ответа. И навсегда запомнишь этот взгляд — взгляд того, кому ты мог помочь, но не стал.`
      }
    };
    const e = endings[mod] || endings.self;
    const endingEl = $('finaleEnding');
    endingEl.classList.remove('hidden');
    $('finaleText').classList.add('hidden');
    $('codeWrap').classList.add('hidden');
    endingEl.style.background = e.color;
    endingEl.style.border = e.border;
    endingEl.innerHTML = `
      <h2>${e.title}</h2>
      <p>${e.text}</p>
      <div class="ending-stats">
        <strong>Баланс:</strong> ${formatMoney(STATE.balance)}<br>
        <strong>Уважение Маэстро:</strong> ${Math.round(STATE.favor)} / 100<br>
        <strong>Максимальный стрик:</strong> ${STATE.maxStreak || 0}<br>
        <strong>Комнат пройдено:</strong> ${STATE.completedRooms.length} / 19<br>
        <strong>Достижений:</strong> ${Object.keys(STATE.achievements).length} / ${Object.keys(ACHIEVEMENTS).length}
      </div>
      <button class="btn-gold btn-large" id="playAgain" style="margin-top:20px;">Сыграть заново</button>
    `;
    spawnGoldParticles(80);
    flashScreen('gold');

    // ✅ ИСПРАВЛЕНО: сохраняем достижения и playCount
    $('playAgain').onclick = () => {
      Sound.click();
      customConfirm('Начать заново? Достижения и статистика сохранятся.', () => {
        const keep = {
          achievements: STATE.achievements || {},
          playCount: STATE.playCount || 0,
          soundEnabled: STATE.soundEnabled
        };
        localStorage.removeItem(SAVE_KEY);
        localStorage.setItem(SAVE_KEY, JSON.stringify(keep));
        location.reload();
      });
    };
  }

  // ═══════════════════════════════════════════════════════════
  // BOOT
  // ═══════════════════════════════════════════════════════════
  function boot() {
    const floaters = $('bgFloaters');
    if (floaters) {
      const symbols = ['♠','♥','♦','♣','🎲','🃏','💰','⭐','✦'];
      for (let i = 0; i < 12; i++) {
        const f = document.createElement('div');
        f.className = 'floater ' + (['card','die','chip'][i % 3]);
        f.textContent = symbols[i % symbols.length];
        f.style.left = (Math.random() * 100) + '%';
        f.style.animationDelay = (Math.random() * 25) + 's';
        f.style.animationDuration = (20 + Math.random() * 15) + 's';
        floaters.appendChild(f);
      }
    }

    if (OBS_MODE) document.body.classList.add('obs-mode');

    const hasSave = loadState();
    if (hasSave && STATE.started) {
      // если игра была завершена — не пускаем сразу в finale, а показываем hub
      updateTopBars();
      renderHub();
      showScreen('hub');
    } else {
      runIntro();
    }

    document.addEventListener('click', () => Sound.init(), { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
