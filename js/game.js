(function () {
  'use strict';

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
  const SAVE_KEY = 'kazino_nol_v4';
  const SCREENS = ['intro', 'hub', 'dialogue', 'finale'];

  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;
  let currentRoom = null;
  let typingTimer = null;
  let saveTimer = null;

  const $ = (id) => document.getElementById(id);

  // ──────────────────────────────────────────────
  // SOUND
  // ──────────────────────────────────────────────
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

  // ──────────────────────────────────────────────
  // UTILS
  // ──────────────────────────────────────────────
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

  function setActTheme(act) { document.body.dataset.act = String(act); }

  // ──────────────────────────────────────────────
  // BALANCE / FAVOR
  // ──────────────────────────────────────────────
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

  // ──────────────────────────────────────────────
  // ACHIEVEMENTS
  // ──────────────────────────────────────────────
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

  // ──────────────────────────────────────────────
  // MAESTRO SVG — новая версия
  // ──────────────────────────────────────────────
  function mountMaestro(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.innerHTML = '';
    el.insertAdjacentHTML('beforeend', `
      <svg viewBox="0 0 400 500" class="maestro-svg" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="auraGrad" cx="50%" cy="50%">
            <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.55"/>
            <stop offset="55%" stop-color="#5a1a9a" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#05020a" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="capeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2a1a4a"/>
            <stop offset="100%" stop-color="#0a0514"/>
          </linearGradient>
          <linearGradient id="hatGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a0f2e"/>
            <stop offset="100%" stop-color="#05020a"/>
          </linearGradient>
          <radialGradient id="faceGrad" cx="0.5" cy="0.3">
            <stop offset="0%" stop-color="#3a2050"/>
            <stop offset="100%" stop-color="#0a0510"/>
          </radialGradient>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffe08a"/>
            <stop offset="50%" stop-color="#f5c542"/>
            <stop offset="100%" stop-color="#a3801f"/>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Аура -->
        <ellipse cx="200" cy="280" rx="180" ry="220" fill="url(#auraGrad)" class="aura"/>

        <!-- Декоративные ромбы -->
        <g opacity="0.35">
          <polygon points="20,20 30,30 20,40 10,30" fill="#f5c542"/>
          <polygon points="380,20 390,30 380,40 370,30" fill="#f5c542"/>
          <polygon points="20,460 30,470 20,480 10,470" fill="#f5c542"/>
          <polygon points="380,460 390,470 380,480 370,470" fill="#f5c542"/>
        </g>

        <!-- Плащ -->
        <path d="M 60 480 Q 80 350 140 280 L 200 260 L 260 280 Q 320 350 340 480 Z"
              fill="url(#capeGrad)" stroke="#f5c542" stroke-width="0.8" stroke-opacity="0.4"/>

        <!-- Воротник -->
        <path d="M 155 280 Q 200 320 245 280 L 240 340 Q 200 355 160 340 Z"
              fill="#1a0f2e" stroke="#f5c542" stroke-width="0.7" stroke-opacity="0.5"/>

        <!-- Бабочка -->
        <path d="M 195 295 L 205 295 L 210 305 L 190 305 Z" fill="url(#goldGrad)"/>
        <circle cx="200" cy="300" r="2" fill="#0a0510"/>

        <!-- Шея -->
        <rect x="185" y="235" width="30" height="35" fill="#0a0510"/>

        <!-- Голова -->
        <ellipse cx="200" cy="180" rx="60" ry="72" fill="url(#faceGrad)"/>

        <!-- Тень от шляпы -->
        <ellipse cx="200" cy="150" rx="60" ry="20" fill="#05020a" opacity="0.75"/>

        <!-- Цилиндр -->
        <rect x="155" y="60" width="90" height="85" rx="3" fill="url(#hatGrad)" stroke="#f5c542" stroke-width="1"/>
        <ellipse cx="200" cy="145" rx="75" ry="10" fill="url(#hatGrad)" stroke="#f5c542" stroke-width="1"/>
        <rect x="155" y="120" width="90" height="12" fill="url(#goldGrad)" opacity="0.85"/>
        <rect x="165" y="70" width="14" height="45" fill="white" opacity="0.07" rx="7"/>

        <!-- Глаза -->
        <g class="eye-group">
          <ellipse cx="175" cy="175" rx="12" ry="6" fill="url(#goldGrad)" filter="url(#glow)"/>
          <ellipse cx="175" cy="175" rx="4" ry="5" fill="#05020a"/>
          <circle cx="173" cy="173" r="1.5" fill="white"/>
          <ellipse cx="225" cy="175" rx="12" ry="6" fill="url(#goldGrad)" filter="url(#glow)"/>
          <ellipse cx="225" cy="175" rx="4" ry="5" fill="#05020a"/>
          <circle cx="223" cy="173" r="1.5" fill="white"/>
        </g>

        <!-- Брови -->
        <path d="M 162 165 Q 175 160 188 163" stroke="#f5c542" stroke-width="1.2" fill="none" opacity="0.6" stroke-linecap="round"/>
        <path d="M 212 163 Q 225 160 238 165" stroke="#f5c542" stroke-width="1.2" fill="none" opacity="0.6" stroke-linecap="round"/>

        <!-- Усы -->
        <path d="M 175 205 Q 185 200 200 203 Q 215 200 225 205"
              stroke="#f5c542" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.85"/>

        <!-- Улыбка -->
        <path d="M 182 220 Q 200 232 218 220"
              stroke="#f5c542" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.7"/>

        <!-- Левая рука -->
        <path d="M 80 400 Q 75 350 100 320 L 115 325 Q 95 355 110 400"
              fill="url(#capeGrad)" stroke="#f5c542" stroke-width="0.5" stroke-opacity="0.3"/>

        <!-- Трость -->
        <line class="cane" x1="108" y1="315" x2="60" y2="480" stroke="url(#goldGrad)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="108" cy="312" r="9" fill="url(#goldGrad)"/>
        <circle cx="108" cy="312" r="5" fill="#0a0510"/>

        <!-- Правая рука -->
        <path d="M 320 400 Q 325 350 300 320 L 285 325 Q 305 355 290 400"
              fill="url(#capeGrad)" stroke="#f5c542" stroke-width="0.5" stroke-opacity="0.3"/>

        <!-- Карты -->
        <g class="floating-card">
          <rect x="285" y="280" width="30" height="45" rx="2" fill="#f5c542" stroke="#a3801f" stroke-width="0.6"/>
          <text x="300" y="290" font-family="Cinzel,serif" font-size="9" text-anchor="middle" fill="#0a0510">♠</text>
          <text x="300" y="307" font-family="Cinzel,serif" font-size="18" text-anchor="middle" fill="#0a0510" font-weight="bold">A</text>
        </g>
        <g class="floating-card delay-1">
          <rect x="260" y="290" width="30" height="45" rx="2" fill="#8a2be2" stroke="#5a1a9a" stroke-width="0.6"/>
          <text x="275" y="300" font-family="Cinzel,serif" font-size="9" text-anchor="middle" fill="#ffe08a">♥</text>
          <text x="275" y="317" font-family="Cinzel,serif" font-size="18" text-anchor="middle" fill="#ffe08a" font-weight="bold">K</text>
        </g>
        <g class="floating-card delay-2">
          <rect x="240" y="305" width="25" height="38" rx="2" fill="#ff3b3b" stroke="#7a0f0f" stroke-width="0.5" opacity="0.75"/>
        </g>

        <!-- Искры -->
        <g filter="url(#glow)">
          <circle class="spark" cx="200" cy="20" r="2.5" fill="#ffe08a"/>
          <circle class="spark" cx="160" cy="30" r="1.8" fill="#f5c542"/>
          <circle class="spark" cx="240" cy="25" r="2" fill="#f5c542"/>
          <circle class="spark" cx="220" cy="35" r="1.5" fill="#ffe08a"/>
          <circle class="spark" cx="175" cy="15" r="2" fill="#f5c542"/>
        </g>

        <!-- Дым -->
        <ellipse class="smoke" cx="200" cy="460" rx="140" ry="30" fill="#8a2be2" opacity="0.15"/>
        <ellipse class="smoke" cx="160" cy="470" rx="80" ry="20" fill="#8a2be2" opacity="0.12"/>
        <ellipse class="smoke" cx="240" cy="465" rx="90" ry="22" fill="#8a2be2" opacity="0.12"/>
      </svg>
    `);
  }

  function maestroReact(type) {
    const svg = document.querySelector('.maestro-svg');
    if (!svg) return;
    svg.classList.add('reacting-' + type);
    setTimeout(() => svg.classList.remove('reacting-' + type), 1500);
  }

  // ──────────────────────────────────────────────
  // INTRO
  // ──────────────────────────────────────────────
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

  // ──────────────────────────────────────────────
  // HUB
  // ──────────────────────────────────────────────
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

        if (room.checkType === 'profit' && room.targetProfit) {
          const mult = document.createElement('div');
          mult.className = 'room-mult';
          const m = (room.targetProfit / room.cost) + 1;
          mult.textContent = 'x' + (m % 1 === 0 ? m : m.toFixed(1));
          tile.appendChild(mult);
        } else if (room.checkType === 'recover') {
          const badge2 = document.createElement('div');
          badge2.className = 'room-mult';
          badge2.style.color = 'var(--gold)';
          badge2.textContent = 'окупить';
          tile.appendChild(badge2);
        }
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
      customConfirm('Сбросить весь прогресс?', () => {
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

  // ──────────────────────────────────────────────
  // DIALOGUE
  // ──────────────────────────────────────────────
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

  function renderChoices(dialogue) {
    const wrap = $('dialogueChoices');
    wrap.innerHTML = '';
    const cont = $('dialogueContinue');
    cont.classList.add('hidden');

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

  function selectChoice(dialogue, idx, choice) {
    Sound.click();
    STATE.dialogueChoices[currentDialogueId] = idx;
    if (choice.favor) changeFavor(choice.favor);
    if (choice.override && pendingRoomAfterDialogue) STATE.roomOverrides[pendingRoomAfterDialogue.id] = choice.override;
    if (choice.endingMod) STATE.endingMod = choice.endingMod;
    debouncedSave();
    $('dialogueChoices').innerHTML = '';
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

  // ──────────────────────────────────────────────
  // ROOM
  // ──────────────────────────────────────────────
  function getEffectiveRoom(room) {
    const o = STATE.roomOverrides[room.id];
    if (o) return Object.assign({}, room, {
      cost: o.cost !== undefined ? o.cost : room.cost,
      checkType: o.checkType || room.checkType,
      targetProfit: o.targetProfit !== undefined ? o.targetProfit : room.targetProfit,
      task: o.task || room.task
    });
    return Object.assign({}, room);
  }

  function evaluateSuccess(room, profit) {
    if (room.checkType === 'simple') return true;
    if (room.checkType === 'recover') return profit >= 0;
    if (room.checkType === 'profit') return profit >= (room.targetProfit || 0);
    return profit >= 0;
  }

  function getTargetText(room) {
    if (room.checkType === 'simple') return 'Просто сыграй';
    if (room.checkType === 'recover') return 'Окупить (0)';
    if (room.checkType === 'profit') return 'Заработать ' + formatMoney(room.targetProfit) + ' сверх';
    return '—';
  }

  function renderRoom(room) {
    const eff = getEffectiveRoom(room);
    eff._balanceBefore = STATE.balance;
    currentRoom = eff;
    showScreen('hub');

    setTimeout(() => {
      const modalBox = $('modalRoomBox');
      modalBox.dataset.checktype = eff.checkType || 'simple';

      $('roomNumBig').textContent = String(eff.id).padStart(2, '0');
      const diff = DIFFICULTY[eff.difficulty];
      const diffEl = $('roomDiff');
      diffEl.textContent = diff.label;
      diffEl.className = 'room-diff ' + diff.class;

      $('roomTitle').textContent = eff.title;
      $('roomLocation').textContent = eff.location;
      $('roomSlot').textContent = eff.slot;
      $('roomCost').textContent = formatMoney(eff.cost);

      let actionText = 'Бонус';
      if (eff.action === 'spins') actionText = 'Спины';
      else if (eff.action === 'table') actionText = 'Стол';
      else if (eff.action === 'live') actionText = 'Live';
      $('roomAction').textContent = actionText;
      $('roomTarget').textContent = getTargetText(eff);
      $('roomTask').textContent = eff.task;

      const hint = $('roomHint');
      if (STATE.favor >= 50) {
        hint.textContent = '✦ Маэстро: «Играй спокойно. Ты можешь купить несколько бонусок — я подожду».';
        hint.style.display = 'block';
      } else {
        hint.style.display = 'none';
      }

      $('balanceBefore').textContent = formatMoney(eff._balanceBefore);

      const input = $('balanceAfterInput');
      input.value = '';
      $('roomPreview').textContent = '';
      $('roomPreview').className = 'room-preview';
      $('btnCheck').disabled = true;

      input.oninput = () => {
        const val = input.value.trim();
        if (val === '') {
          $('roomPreview').textContent = '';
          $('roomPreview').className = 'room-preview';
          $('btnCheck').disabled = true;
          return;
        }
        const after = parseFloat(val);
        if (isNaN(after)) {
          $('btnCheck').disabled = true;
          return;
        }
        const profit = after - eff._balanceBefore;
        const success = evaluateSuccess(eff, profit);
        const preview = $('roomPreview');
        const profitStr = (profit >= 0 ? '+' : '') + formatMoney(profit);

        if (success) {
          let label = '';
          if (eff.checkType === 'simple') label = 'комната пройдена';
          else if (eff.checkType === 'recover') label = 'окупил';
          else if (eff.checkType === 'profit') label = 'цель достигнута';
          preview.textContent = '✓ ' + profitStr + ' · ' + label;
          preview.className = 'room-preview positive';
        } else {
          const deficit = (eff.targetProfit || 0) - profit;
          preview.textContent = '✕ ' + profitStr + ' · не хватает ' + formatMoney(deficit);
          preview.className = 'room-preview negative';
        }
        $('btnCheck').disabled = false;
      };

      $('btnCheck').onclick = () => {
        const after = parseFloat(input.value);
        if (isNaN(after)) return;
        checkResult(eff, after);
      };
      $('roomClose').onclick = () => { Sound.click(); closeModal('modalRoom'); };

      openModal('modalRoom');
    }, 300);
  }

  function checkResult(room, balanceAfter) {
    const profit = balanceAfter - room._balanceBefore;
    const success = evaluateSuccess(room, profit);

    closeModal('modalRoom');

    if (!success && STATE.favor >= 70 && !STATE.secondChanceUsed) {
      customConfirm(
        '✦ Маэстро вмешивается: «Я дам тебе второй шанс. Сыграй ещё. Баланс отсчитывается с исходного».',
        () => {
          STATE.secondChanceUsed = true;
          debouncedSave();
          setMaestroSpeech('Второй шанс. Не подведи.');
          renderRoom(room);
        },
        () => {
          processRoomResult(room, balanceAfter, profit, success);
        }
      );
      return;
    }

    processRoomResult(room, balanceAfter, profit, success);
  }

  function processRoomResult(room, balanceAfter, profit, success) {
    STATE.balance = balanceAfter;
    STATE.results[room.id] = { balanceBefore: room._balanceBefore, balanceAfter, profit, success, title: room.title };
    if (!STATE.completedRooms.includes(room.id)) STATE.completedRooms.push(room.id);

    // Показать floating + bump
    if (profit !== 0) {
      const el = document.createElement('div');
      el.className = 'floating-number ' + (profit > 0 ? 'gain' : 'loss');
      el.textContent = (profit > 0 ? '+' : '') + formatMoney(profit);
      el.style.right = '40px';
      el.style.top = '120px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2000);
    }
    const bv = $('balanceValue');
    bv.classList.remove('bump');
    void bv.offsetWidth;
    bv.classList.add('bump');
    setTimeout(() => bv.classList.remove('bump'), 500);
    updateTopBars(true);

    // Стрик / favor
    if (success && room.checkType !== 'simple') {
      STATE.streak = (STATE.streak || 0) + 1;
      if (STATE.streak > (STATE.maxStreak || 0)) STATE.maxStreak = STATE.streak;
      const ratio = (room.targetProfit || 0) / (room.cost || 1);
      const favorDelta = ratio >= 3 ? 8 : ratio >= 1 ? 5 : 3;
      changeFavor(favorDelta);
      if (ratio >= 3) unlockAchievement('big_win');
      unlockAchievement('first_win');
      if (STATE.streak === 3) {
        unlockAchievement('streak_3');
        changeFavor(10);
        const bonus = Math.round(STATE.balance * 0.02);
        STATE.balance += bonus;
        updateTopBars(true);
        setMaestroSpeech('Три подряд. Ты чувствуешь стол. Продолжай.');
      }
      if (STATE.streak === 5) unlockAchievement('streak_5');
    } else if (success && room.checkType === 'simple') {
      changeFavor(2);
      unlockAchievement('first_win');
    } else {
      STATE.streak = 0;
      changeFavor(-4);
      if (profit < -300000) unlockAchievement('big_loss');
    }

    // Зритель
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

    // Цифра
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

    // Реакция
    maestroReact(success ? 'win' : 'lose');

    if (success) {
      if ((room.targetProfit || 0) > 0 && profit >= room.targetProfit) {
        spawnGoldParticles(50); flashScreen('gold');
      }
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

    let title = success ? 'ПОБЕДА' : 'ПРОВАЛ';
    let icon = success ? '★' : '✕';
    if (room.checkType === 'simple') {
      title = 'КОМНАТА ПРОЙДЕНА';
      icon = '◆';
    }
    const cls = success ? 'win' : 'lose';
    const viewerLine = viewerReward ? `<div class="result-reward">🎁 Зритель получает ${formatMoney(viewerReward)}</div>` : '';

    overlay.innerHTML = `
      <div class="result-inner ${cls}">
        <div class="result-icon">${icon}</div>
        <div class="result-title">${title}</div>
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

  // ──────────────────────────────────────────────
  // CHAT PICK
  // ──────────────────────────────────────────────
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

  // ──────────────────────────────────────────────
  // FINALE
  // ──────────────────────────────────────────────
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
        text: 'Ты выходишь. За спиной закрывается дверь. В руках — сумма, которую ты заработал. Но когда ты оборачиваешься, заведения уже нет. Только пустая улица. И где-то там, в темноте, Маэстро остаётся ждать следующего игрока. Ты свободен. Он — нет.'
      },
      maestro: {
        title: 'ОСВОБОЖДЕНИЕ',
        color: 'linear-gradient(135deg, #3a2a1a, #0a0508)',
        border: '2px solid #f5c542',
        text: 'Сейф открывается, и из него выходит свет. Маэстро делает шаг — и впервые за пятнадцать лет его ноги ступают по улице. Он оборачивается, смотрит на тебя долгим взглядом. «Ты не такой, как остальные. Спасибо». И исчезает в рассвете. Ты стоишь один. Но у тебя есть то, чего не было у него — будущее.'
      },
      greed: {
        title: 'ТОРГ',
        color: 'linear-gradient(135deg, #2a0a0a, #05020a)',
        border: '2px solid #ff3b3b',
        text: 'Сейф открывается. Внутри — пусто. Только записка: «Ты торговался со мной. Я торговался с тобой. Ничья». Маэстро остаётся на месте. Ты выходишь с деньгами, но без ответа. И навсегда запомнишь этот взгляд — взгляд того, кому ты мог помочь, но не стал.'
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

  // ──────────────────────────────────────────────
  // BOOT
  // ──────────────────────────────────────────────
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
