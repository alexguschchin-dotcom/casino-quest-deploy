(function () {
  'use strict';

  const STATE = {
    started: false, finished: false,
    balance: STARTING_BALANCE, favor: 50,
    currentRoomId: 1,
    completedRooms: [], results: {},
    dialogueChoices: {}, dialogueDone: {}, chatViewers: [],
    endingMod: null, roomOverrides: {},
    collectedDigits: [], viewerRewards: {},
    streak: 0, maxStreak: 0,
    achievements: {},
    playCount: 0,
    soundEnabled: true,
    askedFollowUps: {}
  };

  const OBS_MODE = new URLSearchParams(location.search).get('obs') === '1';
  const SAVE_KEY = 'kazino_nol_v5';
  const SCREENS = ['intro', 'hub', 'dialogue', 'finale'];

  let currentDialogueId = null;
  let pendingRoomAfterDialogue = null;
  let currentRoom = null;
  let typingTimer = null;
  let saveTimer = null;
  let maestroIdCounter = 0;
  let lastAct = null;

  let pendingFlipData = null;
  let pendingRoomForPickup = null;

  const $ = (id) => document.getElementById(id);

  function clearTyping() {
    if (!typingTimer) return;
    clearTimeout(typingTimer);
    typingTimer = null;
  }

  // ══════════════════════════════════════════════
  // SOUND
  // ══════════════════════════════════════════════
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
    door()   { this.play(131, 1.2, 'sawtooth', 0.05); setTimeout(() => this.play(196, 1.5), 300); },
    swoosh() {
      this.play(500, 0.15, 'sine', 0.04);
      setTimeout(() => this.play(700, 0.12, 'sine', 0.035), 80);
      setTimeout(() => this.play(900, 0.1, 'sine', 0.03), 160);
    }
  };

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
      if (!STATE.dialogueDone || typeof STATE.dialogueDone !== 'object') STATE.dialogueDone = {};
      if (!STATE.askedFollowUps || typeof STATE.askedFollowUps !== 'object') STATE.askedFollowUps = {};
      return STATE.started;
    } catch (e) { return false; }
  }

  function showScreen(name) {
    clearTyping();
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

  function setActTheme(act) {
    document.body.dataset.act = String(act);
    if (lastAct !== null && lastAct !== act) {
      document.body.classList.remove('maestro-stepping');
      void document.body.offsetWidth;
      document.body.classList.add('maestro-stepping');
      setTimeout(() => document.body.classList.remove('maestro-stepping'), 1200);
    }
    lastAct = act;
  }

  // ══════════════════════════════════════════════
  // BALANCE / FAVOR
  // ══════════════════════════════════════════════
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
    const bb = $('balanceBar'), fb = $('favorBar'), bp = $('balancePanel');
    if (!bb || !fb) return;
    if (STATE.started && !OBS_MODE) {
      bb.classList.remove('hidden');
      fb.classList.remove('hidden');
      if (bp) bp.classList.remove('hidden');
    } else {
      bb.classList.add('hidden');
      fb.classList.add('hidden');
      if (bp) bp.classList.add('hidden');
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

  // ══════════════════════════════════════════════
  // MAESTRO SVG
  // ══════════════════════════════════════════════
  function buildMaestroSvg() {
    maestroIdCounter++;
    const u = 'mtr' + maestroIdCounter + '_';

    const svgRaw = `<svg viewBox="0 0 400 600" class="maestro-svg" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="auraGrad" cx="50%" cy="50%">
          <stop offset="0%" stop-color="#b06cff" stop-opacity="0.5"/>
          <stop offset="55%" stop-color="#6a2a9a" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#1e1028" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="coatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5a3088"/>
          <stop offset="50%" stop-color="#3a1d60"/>
          <stop offset="100%" stop-color="#1a0a35"/>
        </linearGradient>
        <linearGradient id="coatTieGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6a3590"/>
          <stop offset="100%" stop-color="#2a1240"/>
        </linearGradient>
        <linearGradient id="hatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a2050"/>
          <stop offset="100%" stop-color="#0a0510"/>
        </linearGradient>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffe08a"/>
          <stop offset="50%" stop-color="#f5c542"/>
          <stop offset="100%" stop-color="#a3801f"/>
        </linearGradient>
        <radialGradient id="skinGrad" cx="50%" cy="35%">
          <stop offset="0%" stop-color="#e0b090"/>
          <stop offset="65%" stop-color="#c09070"/>
          <stop offset="100%" stop-color="#9a6e52"/>
        </radialGradient>
        <radialGradient id="eyeGlowGrad">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="60%" stop-color="#ffe08a"/>
          <stop offset="100%" stop-color="#f5c542"/>
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="400" rx="160" ry="220" fill="url(#auraGrad)" class="aura"/>
      <ellipse cx="200" cy="582" rx="95" ry="9" fill="#000" opacity="0.65" class="maestro-shadow"/>

      <g class="maestro-body">

        <path d="M 142 570 Q 140 582 160 584 L 190 584 Q 196 582 195 575 L 192 568 Z" fill="#0a0510"/>
        <path d="M 258 570 Q 260 582 240 584 L 210 584 Q 204 582 205 575 L 208 568 Z" fill="#0a0510"/>
        <path d="M 150 575 Q 165 578 185 578" stroke="#3a2a4a" stroke-width="1" fill="none" opacity="0.6"/>
        <path d="M 215 578 Q 235 578 250 575" stroke="#3a2a4a" stroke-width="1" fill="none" opacity="0.6"/>

        <path d="M 158 475 L 192 475 L 192 570 L 158 570 Z" fill="#1a0a2e"/>
        <path d="M 208 475 L 242 475 L 242 570 L 208 570 Z" fill="#1a0a2e"/>
        <path d="M 175 480 L 175 565" stroke="#3a2060" stroke-width="1" opacity="0.7"/>
        <path d="M 225 480 L 225 565" stroke="#3a2060" stroke-width="1" opacity="0.7"/>

        <g class="left-arm">
          <path d="M 138 200 Q 105 250 108 358"
                stroke="#0a0510" stroke-opacity="0.6" stroke-width="1.2"
                fill="none" stroke-linecap="round"/>
          <path d="M 138 200 Q 105 250 108 358"
                stroke="url(#coatGrad)" stroke-width="28"
                fill="none" stroke-linecap="round"/>
          <rect x="92" y="346" width="30" height="9" rx="2"
                fill="#f0e5d0" stroke="#c0b0a0" stroke-width="0.5"/>
          <circle cx="108" cy="365" r="14" fill="url(#skinGrad)" stroke="#7a5a48" stroke-width="1"/>
          <g class="cane">
            <line x1="112" y1="368" x2="60" y2="560"
                  stroke="url(#goldGrad)" stroke-width="5" stroke-linecap="round"/>
            <circle cx="112" cy="365" r="10" fill="url(#goldGrad)"/>
            <circle cx="112" cy="365" r="4.5" fill="#0a0510"/>
          </g>
        </g>

        <path d="M 132 195 Q 138 188 150 185 Q 200 178 250 185 Q 262 188 268 195 L 272 340 Q 274 400 272 478 L 248 478 L 245 350 L 155 350 L 152 478 L 128 478 Q 126 400 128 340 Z"
              fill="url(#coatGrad)" stroke="#0a0510" stroke-width="1.5" stroke-linejoin="round"/>

        <path d="M 172 195 Q 200 210 228 195 L 232 260 L 200 380 L 168 260 Z" fill="#f0e5d0"/>
        <path d="M 140 195 L 175 198 L 180 280 L 145 285 Z" fill="url(#coatTieGrad)" stroke="#0a0510" stroke-width="1"/>
        <path d="M 260 195 L 225 198 L 220 280 L 255 285 Z" fill="url(#coatTieGrad)" stroke="#0a0510" stroke-width="1"/>

        <path d="M 194 200 L 206 200 L 208 230 L 200 380 L 192 230 Z" fill="#a82424" stroke="#5a0a0a" stroke-width="0.8"/>
        <circle cx="200" cy="220" r="4.5" fill="url(#goldGrad)"/>
        <circle cx="200" cy="400" r="3" fill="url(#goldGrad)"/>
        <circle cx="200" cy="440" r="3" fill="url(#goldGrad)"/>

        <g class="right-arm">
          <path d="M 262 200 Q 295 250 292 358"
                stroke="#0a0510" stroke-opacity="0.6" stroke-width="1.2"
                fill="none" stroke-linecap="round"/>
          <path d="M 262 200 Q 295 250 292 358"
                stroke="url(#coatGrad)" stroke-width="28"
                fill="none" stroke-linecap="round"/>
          <rect x="278" y="346" width="30" height="9" rx="2"
                fill="#f0e5d0" stroke="#c0b0a0" stroke-width="0.5"/>
          <circle cx="292" cy="365" r="14" fill="url(#skinGrad)" stroke="#7a5a48" stroke-width="1"/>
        </g>

        <rect x="185" y="150" width="30" height="45" fill="url(#skinGrad)"/>
        <path d="M 185 165 Q 200 175 215 165" stroke="#9a6e52" stroke-width="1" fill="none" opacity="0.5"/>

        <path d="M 180 192 L 200 210 L 220 192 L 218 185 L 200 200 L 182 185 Z" fill="#f0e5d0" stroke="#c0b0a0" stroke-width="0.5"/>

        <ellipse cx="200" cy="112" rx="36" ry="46" fill="url(#skinGrad)" stroke="#7a5a48" stroke-width="1.2"/>
        <path d="M 172 130 Q 200 165 228 130" stroke="#9a6e52" stroke-width="1" fill="none" opacity="0.35"/>
        <path d="M 165 90 Q 200 100 235 90 Q 232 104 200 106 Q 168 104 165 90 Z" fill="#7a5038" opacity="0.35"/>

        <ellipse cx="165" cy="118" rx="6" ry="9" fill="url(#skinGrad)" stroke="#7a5a48" stroke-width="0.8"/>
        <ellipse cx="235" cy="118" rx="6" ry="9" fill="url(#skinGrad)" stroke="#7a5a48" stroke-width="0.8"/>

        <g class="eye-group">
          <ellipse cx="184" cy="115" rx="7" ry="5" fill="#ffffff"/>
          <ellipse cx="216" cy="115" rx="7" ry="5" fill="#ffffff"/>
          <circle cx="185" cy="115" r="3.5" fill="url(#eyeGlowGrad)"/>
          <circle cx="215" cy="115" r="3.5" fill="url(#eyeGlowGrad)"/>
          <circle cx="185" cy="115" r="2" fill="#0a0510"/>
          <circle cx="215" cy="115" r="2" fill="#0a0510"/>
          <circle cx="186" cy="114" r="0.9" fill="#ffffff"/>
          <circle cx="216" cy="114" r="0.9" fill="#ffffff"/>
        </g>

        <path d="M 172 104 Q 184 99 196 104" stroke="#2a1a10" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M 204 104 Q 216 99 228 104" stroke="#2a1a10" stroke-width="2.5" fill="none" stroke-linecap="round"/>

        <path d="M 196 122 Q 200 120 204 122 L 202 138 Q 200 140 198 138 Z" fill="#a87c5e" stroke="#8a6a50" stroke-width="0.6"/>
        <circle cx="196" cy="138" r="1.5" fill="#7a5a40" opacity="0.5"/>
        <circle cx="204" cy="138" r="1.5" fill="#7a5a40" opacity="0.5"/>

        <path d="M 172 145 Q 186 138 200 142 Q 214 138 228 145 Q 216 152 200 149 Q 184 152 172 145 Z" fill="#2a1a10"/>

        <path d="M 188 158 Q 200 164 212 158" stroke="#5a3a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>

        <g class="maestro-hat">
          <ellipse cx="200" cy="86" rx="56" ry="10" fill="#0a0510"/>
          <ellipse cx="200" cy="84" rx="56" ry="10" fill="url(#hatGrad)" stroke="url(#goldGrad)" stroke-width="1.5"/>
          <path d="M 165 84 L 170 26 Q 200 18 230 26 L 235 84 Z"
                fill="url(#hatGrad)" stroke="url(#goldGrad)" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="167" y="66" width="66" height="13" fill="url(#goldGrad)"/>
          <path d="M 178 50 Q 190 44 205 44" stroke="#6a5a7a" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.55"/>
        </g>

      </g>

      <g class="floating-card card-a">
        <rect x="272" y="345" width="36" height="52" rx="3" fill="#f5c542" stroke="#a3801f" stroke-width="1.2"/>
        <text x="290" y="362" font-family="serif" font-size="14" fill="#0a0510" text-anchor="middle">♠</text>
        <text x="290" y="391" font-family="serif" font-size="24" fill="#0a0510" text-anchor="middle" font-weight="bold">A</text>
      </g>
      <g class="floating-card card-b">
        <rect x="246" y="360" width="34" height="48" rx="3" fill="#ff3b3b" stroke="#7a0f0f" stroke-width="1.2"/>
        <text x="263" y="376" font-family="serif" font-size="13" fill="#ffe08a" text-anchor="middle">♥</text>
        <text x="263" y="402" font-family="serif" font-size="22" fill="#ffe08a" text-anchor="middle" font-weight="bold">K</text>
      </g>

      <circle class="spark" cx="200" cy="8" r="2.5" fill="#ffe08a"/>
      <circle class="spark" cx="155" cy="20" r="2" fill="#f5c542"/>
      <circle class="spark" cx="248" cy="18" r="2.2" fill="#ffe08a"/>
      <circle class="spark" cx="218" cy="32" r="1.8" fill="#f5c542"/>
      <circle class="spark" cx="175" cy="12" r="2" fill="#ffe08a"/>
    </svg>`;

    return svgRaw
      .replace(/id="([^"]+)"/g, (_, id) => `id="${u}${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${u}${id})`);
  }

  function mountMaestro(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    document.querySelectorAll('.maestro-container, .dialogue-maestro').forEach(c => {
      if (c !== el) c.innerHTML = '';
    });
    el.innerHTML = '';
    el.insertAdjacentHTML('beforeend', `<div class="maestro-wrapper">${buildMaestroSvg()}</div>`);
  }

  function maestroReact(type) {
    const svg = document.querySelector('.maestro-svg');
    if (!svg) return;
    svg.classList.add('reacting-' + type);
    setTimeout(() => svg.classList.remove('reacting-' + type), 1500);
  }

  // ══════════════════════════════════════════════
  // АНИМАЦИЯ МАЭСТРО "ВЫХОД ЗА ПЛИТКОЙ"
  // ══════════════════════════════════════════════

  function captureRoomPositions(completedId) {
    const grid = $('roomsGrid');
    if (!grid) return null;
    const rects = new Map();
    grid.querySelectorAll('.room-tile').forEach(tile => {
      const id = Number(tile.dataset.roomId);
      if (!id) return;
      rects.set(id, tile.getBoundingClientRect());
    });
    return { completedId, rects };
  }

  function runFlipAnimation(data) {
    if (!data) return;
    const grid = $('roomsGrid');
    if (!grid) return;

    grid.querySelectorAll('.room-tile').forEach(tile => {
      const id = Number(tile.dataset.roomId);
      const oldRect = data.rects.get(id);
      if (!oldRect) return;

      const newRect = tile.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;

      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      tile.style.transition = 'none';
      tile.style.transform = `translate(${dx}px, ${dy}px)`;
      void tile.offsetWidth;

      tile.style.transition = 'transform 0.85s cubic-bezier(0.2, 0.8, 0.2, 1)';
      tile.style.transform = '';

      setTimeout(() => {
        tile.style.transition = '';
        tile.style.transform = '';
      }, 900);
    });
  }

  // ✅ ФИНАЛЬНАЯ ВЕРСИЯ: setTimeout-тайминг (надёжно в Safari) + без animation.finished
  function animateMaestroPickup(roomId) {
    return new Promise(resolve => {
      const origWrapper = document.querySelector('.maestro-container .maestro-wrapper');
      const tile = document.querySelector(`.room-tile[data-room-id="${roomId}"]`);

      if (!origWrapper || !tile) {
        console.warn('[Maestro] не нашёл wrapper или плитку', {
          origWrapper: !!origWrapper,
          tile: !!tile,
          roomId,
          tilesInDom: document.querySelectorAll('.room-tile').length
        });
        resolve();
        return;
      }

      const origRect = origWrapper.getBoundingClientRect();
      const tileRect = tile.getBoundingClientRect();

      if (!origRect.width || !tileRect.width) {
        console.warn('[Maestro] нулевые размеры', { origRect, tileRect });
        resolve();
        return;
      }

      // Клон
      const clone = document.createElement('div');
      clone.className = 'maestro-flyer';
      clone.style.position = 'fixed';
      clone.style.left = origRect.left + 'px';
      clone.style.top = origRect.top + 'px';
      clone.style.width = origRect.width + 'px';
      clone.style.height = origRect.height + 'px';
      clone.style.zIndex = '5500';
      clone.style.pointerEvents = 'none';
      clone.style.transformOrigin = 'center bottom';

      const clonePrefix = 'cl_' + Date.now() + '_' + Math.floor(Math.random() * 10000) + '_';
      clone.innerHTML = origWrapper.innerHTML
        .replace(/id="([^"]+)"/g, (_, id) => `id="${clonePrefix}${id}"`)
        .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${clonePrefix}${id})`);

      const svg = clone.querySelector('.maestro-svg');
      if (svg) {
        svg.style.width = '100%';
        svg.style.height = '100%';
        svg.style.maxWidth = '100%';
        svg.style.maxHeight = '100%';
        svg.style.animation = 'none';
        svg.style.display = 'block';
      }

      document.body.appendChild(clone);
      origWrapper.style.opacity = '0';

      if (svg) svg.classList.add('aura-pulse');

      const startX = origRect.left + origRect.width / 2;
      const startY = origRect.top + origRect.height / 2;
      const targetX = tileRect.left + tileRect.width / 2;
      const targetY = tileRect.top + tileRect.height / 2;
      const tx = targetX - startX;
      const ty = targetY - startY;

      console.log('[Maestro] pickup start', { tx, ty, roomId });

      // Фаза 1: идёт к плитке (0-1600ms)
      Sound.swoosh();
      clone.animate([
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1)' },
        { transform: 'translate(0px, 8px) rotate(-2deg) scale(0.97)', offset: 0.15 },
        { transform: `translate(${tx * 0.7}px, ${ty * 0.7}px) rotate(-3deg) scale(0.82)`, offset: 0.6 },
        { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(0.72)` }
      ], {
        duration: 1600,
        easing: 'ease-in-out',
        fill: 'forwards'
      });

      // Фаза 2: наклон (1600-2300ms)
      setTimeout(() => {
        clone.animate([
          { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(0.72)` },
          { transform: `translate(${tx}px, ${ty - 10}px) rotate(20deg) scale(0.68)` }
        ], {
          duration: 700,
          easing: 'ease-in-out',
          fill: 'forwards'
        });
      }, 1600);

      // Плитка исчезает (1950ms — в момент пика наклона)
      setTimeout(() => {
        tile.style.transition = 'transform 0.55s cubic-bezier(0.5, 0, 0.75, 0.4), opacity 0.5s ease 0.1s';
        tile.style.transform = 'scale(0.05) rotate(-720deg)';
        tile.style.opacity = '0';
        Sound.coin();
      }, 1950);

      // Фаза 3: выпрямление (2700-3300ms)
      setTimeout(() => {
        clone.animate([
          { transform: `translate(${tx}px, ${ty - 10}px) rotate(20deg) scale(0.68)` },
          { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(0.72)` }
        ], {
          duration: 600,
          easing: 'ease-in-out',
          fill: 'forwards'
        });
      }, 2700);

      // Фаза 4: возврат (3300-4800ms)
      setTimeout(() => {
        clone.animate([
          { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(0.72)` },
          { transform: `translate(${tx * 0.6}px, ${ty * 0.6}px) rotate(3deg) scale(0.82)`, offset: 0.4 },
          { transform: 'translate(0px, 6px) rotate(1.5deg) scale(0.97)', offset: 0.85 },
          { transform: 'translate(0px, 0px) rotate(0deg) scale(1)' }
        ], {
          duration: 1500,
          easing: 'ease-in-out',
          fill: 'forwards'
        });
      }, 3300);

      // Уборка (4800ms)
      setTimeout(() => {
        try { clone.remove(); } catch (e) {}
        origWrapper.style.opacity = '';
        tile.style.transition = '';
        tile.style.transform = '';
        tile.style.opacity = '';
        console.log('[Maestro] pickup done', roomId);
        resolve();
      }, 4800);
    });
  }

  // ══════════════════════════════════════════════
  // INTRO
  // ══════════════════════════════════════════════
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

  // ══════════════════════════════════════════════
  // HUB
  // ══════════════════════════════════════════════
  function renderHub(opts = {}) {
    const grid = $('roomsGrid');
    grid.innerHTML = '';

    const current = ROOMS.find(r => r.id === STATE.currentRoomId);
    const act = current ? current.act : 5;
    setActTheme(act);
    mountMaestro('#maestroContainer');

    $('actTitle').textContent = ACTS[act].num;
    $('actSubtitle').textContent = ACTS[act].title;

    const idle = MAESTRO_IDLE[act] || MAESTRO_IDLE[1];
    setMaestroSpeech(idle[Math.floor(Math.random() * idle.length)]);

    ROOMS.forEach(room => {
      if (STATE.completedRooms.includes(room.id)) return;

      const tile = document.createElement('div');
      tile.className = 'room-tile';
      tile.dataset.roomId = String(room.id);

      const isLocked = room.id > STATE.currentRoomId;
      const isCurrent = room.id === STATE.currentRoomId;

      if (isLocked) tile.classList.add('locked');
      else if (isCurrent) tile.classList.add('current');
      if (room.chatType) tile.classList.add('chat-room');
      if (room.isFinal) tile.classList.add('final-room');

      const num = document.createElement('div');
      num.className = 'room-num';
      num.textContent = room.icon || String(room.id).padStart(2, '0');
      tile.appendChild(num);

      if (!isLocked) {
        const name = document.createElement('div');
        name.className = 'room-name';
        name.textContent = room.title;
        tile.appendChild(name);

        if (!room.isFinal && room.cost > 0) {
          const diff = DIFFICULTY[room.difficulty];
          const badge = document.createElement('div');
          badge.className = 'room-difficulty ' + diff.class;
          badge.textContent = diff.label;
          tile.appendChild(badge);
        }
      }

      if (isCurrent) {
        tile.onclick = () => { Sound.click(); enterRoom(room); };
        tile.onmouseenter = () => Sound.hover();
      }
      grid.appendChild(tile);
    });

    renderCompletedTracker();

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

    if (opts.flip && pendingFlipData) {
      const fd = pendingFlipData;
      pendingFlipData = null;
      requestAnimationFrame(() => requestAnimationFrame(() => runFlipAnimation(fd)));
    }
  }

  function renderCompletedTracker() {
    const tracker = $('completedTracker');
    if (!tracker) return;
    const ids = STATE.completedRooms.slice().sort((a, b) => a - b);
    tracker.innerHTML = ids.map(id => {
      const r = ROOMS.find(x => x.id === id);
      if (!r) return '';
      return `<div class="completed-chip" data-room-id="${id}" title="${r.title}">${r.icon || id}</div>`;
    }).join('');
  }

  function setMaestroSpeech(text) {
    const el = $('maestroSpeech');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = text; el.style.opacity = '1'; }, 300);
  }

  function enterRoom(room) {
    if (room.isFinal) { showScreen('finale'); setTimeout(startFinale, 400); return; }
    const dialogueDone = room.dialogueBefore && STATE.dialogueDone && STATE.dialogueDone[room.dialogueBefore];
    if (room.dialogueBefore && DIALOGUES[room.dialogueBefore] && !dialogueDone) {
      startDialogue(room.dialogueBefore, room);
      return;
    }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ══════════════════════════════════════════════
  // DIALOGUE
  // ══════════════════════════════════════════════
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
    clearTyping();
    const el = $('dialogueText');
    if (!el) return;
    el.textContent = '';
    el.classList.remove('typed-done');
    let i = 0;
    function tick() {
      if (i >= text.length) {
        el.classList.add('typed-done');
        typingTimer = null;
        if (onDone) onDone();
        return;
      }
      const ch = text[i];
      el.textContent += ch;
      if (i % 3 === 0) Sound.type();
      let delay = 18;
      if ('.!?…'.includes(ch)) delay = 55;
      else if (',;:—'.includes(ch)) delay = 32;
      else if (ch === '\n') delay = 100;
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

    if (dialogue.followUps && dialogue.followUps.length) {
      const asked = STATE.askedFollowUps[currentDialogueId] || [];
      const remaining = dialogue.followUps.length - asked.length;
      if (remaining > 0) {
        const btn = document.createElement('button');
        btn.className = 'dialogue-choice dialogue-followup';
        btn.textContent = 'Спросить ещё (' + remaining + ')';
        btn.style.animationDelay = (dialogue.choices.length * 0.1) + 's';
        btn.onclick = () => askFollowUp(dialogue);
        wrap.appendChild(btn);
      }
    }
  }

  function askFollowUp(dialogue) {
    const asked = STATE.askedFollowUps[currentDialogueId] || [];
    const nextIdx = dialogue.followUps.findIndex((_, i) => !asked.includes(i));
    if (nextIdx === -1) return;
    asked.push(nextIdx);
    STATE.askedFollowUps[currentDialogueId] = asked;
    debouncedSave();
    Sound.click();
    const fu = dialogue.followUps[nextIdx];
    $('dialogueChoices').innerHTML = '';
    $('dialogueContinue').classList.add('hidden');
    const combined = '— ' + fu.text + '\n\n' + fu.reply;
    typeText(combined, () => renderChoices(dialogue));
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
    if (currentDialogueId) {
      STATE.dialogueDone = STATE.dialogueDone || {};
      STATE.dialogueDone[currentDialogueId] = true;
    }
    const room = pendingRoomAfterDialogue;
    pendingRoomAfterDialogue = null;
    currentDialogueId = null;
    debouncedSave();
    if (!room) { showScreen('hub'); setTimeout(renderHub, 400); return; }
    if (room.chatType) { startChatPick(room); return; }
    renderRoom(room);
  }

  // ══════════════════════════════════════════════
  // ROOM
  // ══════════════════════════════════════════════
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
      const btnWin = $('btnWin');
      const btnFail = $('btnFail');
      const preview = $('roomPreview');

      input.value = '';
      preview.textContent = '';
      preview.className = 'room-preview';
      btnWin.disabled = true;
      btnFail.disabled = true;

      input.oninput = () => {
        const val = input.value.trim();
        if (val === '') {
          preview.textContent = '';
          preview.className = 'room-preview';
          btnWin.disabled = true;
          btnFail.disabled = true;
          return;
        }
        const after = Number(val);
        if (!Number.isFinite(after) || after < 0) {
          preview.textContent = 'Введи корректный баланс (≥ 0)';
          preview.className = 'room-preview negative';
          btnWin.disabled = true;
          btnFail.disabled = true;
          return;
        }
        const profit = after - eff._balanceBefore;
        const profitStr = (profit >= 0 ? '+' : '') + formatMoney(profit);
        const autoSuccess = evaluateSuccess(eff, profit);

        preview.textContent = 'Профит: ' + profitStr +
          ' · по расчёту: ' + (autoSuccess ? 'проходит' : 'не проходит');
        preview.className = 'room-preview ' + (profit >= 0 ? 'positive' : 'negative');

        btnWin.disabled = false;
        btnFail.disabled = false;
      };

      btnWin.onclick = () => {
        Sound.click();
        const after = Number(input.value);
        if (!Number.isFinite(after) || after < 0) return;
        checkResult(eff, after, true);
      };
      btnFail.onclick = () => {
        Sound.click();
        const after = Number(input.value);
        if (!Number.isFinite(after) || after < 0) return;
        checkResult(eff, after, false);
      };

      $('roomClose').onclick = () => { Sound.click(); closeModal('modalRoom'); };

      openModal('modalRoom');
    }, 300);
  }

  function checkResult(room, balanceAfter, userSuccess) {
    const profit = balanceAfter - room._balanceBefore;
    closeModal('modalRoom');
    processRoomResult(room, balanceAfter, profit, userSuccess);
  }

  function processRoomResult(room, balanceAfter, profit, success) {
    STATE.balance = balanceAfter;
    STATE.results[room.id] = {
      balanceBefore: room._balanceBefore,
      balanceAfter,
      profit,
      success,
      title: room.title
    };
    if (!STATE.completedRooms.includes(room.id)) STATE.completedRooms.push(room.id);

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

    if (room.digit && success) {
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

    pendingRoomForPickup = room;
    pendingFlipData = captureRoomPositions(room.id);
    showResultOverlay(room, { profit, success, viewerReward });
  }

  function showResultOverlay(room, { profit, success, viewerReward }) {
    const overlay = document.createElement('div');
    overlay.className = 'result-overlay';

    let title = success ? 'ПОБЕДА' : 'ПРОВАЛ';
    let icon = success ? '★' : '✕';
    if (room.checkType === 'simple' && success) {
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

    $('resultContinue').onclick = async () => {
      Sound.click();
      overlay.remove();
      showScreen('hub');
      await new Promise(r => setTimeout(r, 500));

      console.log('[Maestro] resultContinue clicked', {
        pendingRoomForPickup: !!pendingRoomForPickup,
        pendingFlipData: !!pendingFlipData,
        tilesInDom: document.querySelectorAll('.room-tile').length,
        maestroWrapper: !!document.querySelector('.maestro-container .maestro-wrapper')
      });

      if (pendingRoomForPickup) {
        const r = pendingRoomForPickup;
        pendingRoomForPickup = null;
        await animateMaestroPickup(r.id);
        renderHub({ flip: true });
      } else {
        renderHub();
      }
    };
  }

  // ══════════════════════════════════════════════
  // CHAT PICK
  // ══════════════════════════════════════════════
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

      if (room.chatType === 'slot') {
        extra.innerHTML = `<label>СЛОТ (зритель называет)</label><input type="text" id="slotInput" placeholder="Например: Sweet Bonanza">`;
        $('chatDesc').textContent = 'Зритель называет слот. Ты играешь бонус за 50 000 ₽. Окупи — верни потраченное.';
      } else if (room.chatType === 'slot_and_bet') {
        extra.innerHTML = `
          <label>СЛОТ</label>
          <input type="text" id="slotInput" placeholder="Название слота">
          <label>СТАВКА (₽) — расход</label>
          <input type="number" id="betInput" placeholder="По умолчанию 120 000" min="0">
        `;
        $('chatDesc').textContent = 'Зритель называет слот и ставку. Цель — заработать сверх ставки (50%).';
      } else if (room.chatType === 'two_slots') {
        extra.innerHTML = `
          <label>СЛОТ №1</label>
          <input type="text" id="slotInput" placeholder="Первый слот">
          <label>СЛОТ №2 (альтернатива)</label>
          <input type="text" id="slotInput2" placeholder="Второй слот">
        `;
        $('chatDesc').textContent = 'Зритель называет два слота. Ты играешь бонус за 250 000 ₽. Удвой.';
      } else if (room.chatType === 'mirror') {
        extra.innerHTML = `<label>СЛОТ</label><input type="text" id="slotInput" placeholder="Название слота">`;
        $('chatDesc').textContent = 'Зритель называет слот. Ты играешь бонус за 400 000 ₽. Удвой.';
      }
    };

    $('viewerSubmit').onclick = onViewerSubmit;
    $('viewerNameInput').onkeydown = (e) => { if (e.key === 'Enter') onViewerSubmit(); };

    $('chatPickContinue').onclick = () => {
      Sound.click();
      const eff = getEffectiveRoom(room);
      const slot1 = ($('slotInput')?.value || '').trim();
      const slot2 = ($('slotInput2')?.value || '').trim();
      const betRaw = $('betInput')?.value;
      const bet = betRaw ? parseInt(betRaw, 10) : 0;

      if (slot1 && slot2) eff.slot = slot1 + ' / ' + slot2;
      else if (slot1) eff.slot = slot1;
      else if (slot2) eff.slot = slot2;

      if (room.chatType === 'slot' && slot1) {
        eff.task = 'Бонус в ' + slot1 + ' за ' + formatMoney(eff.cost) + '. Окупи — верни потраченное.';
      }
      if (room.chatType === 'slot_and_bet') {
        const finalBet = (bet > 0) ? bet : eff.cost;
        eff.cost = finalBet;
        eff.targetProfit = Math.round(finalBet * 0.5);
        eff.task = 'Бонус в ' + (eff.slot || 'выбранном слоте') + ' за ' + formatMoney(finalBet) +
                   '. Заработай ≥ ' + formatMoney(eff.targetProfit) + ' сверх (x1.5).';
      }
      if (room.chatType === 'two_slots') {
        const slotsText = [slot1, slot2].filter(Boolean).join(' / ');
        if (slotsText) eff.task = 'Слоты: ' + slotsText + '. Бонус за ' + formatMoney(eff.cost) + '. Удвой.';
      }
      if (room.chatType === 'mirror' && slot1) {
        eff.task = 'Бонус в ' + slot1 + ' за ' + formatMoney(eff.cost) + '. Удвой.';
      }

      closeModal('modalChat');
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

  // ══════════════════════════════════════════════
  // FINALE
  // ══════════════════════════════════════════════
  function startFinale() {
    const door = $('finalDoor');
    door.classList.remove('open');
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
        Sound.door();
        door.classList.add('open');
        unlockAchievement('vault_opened');
        setTimeout(() => showEnding(), 1800);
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
        color: 'linear-gradient(135deg, #1a2040, #1e1028)',
        border: '2px solid #4a7aff',
        text: 'Ты выходишь. За спиной закрывается дверь. В руках — сумма, которую ты заработал. Но когда ты оборачиваешься, заведения уже нет. Только пустая улица. И где-то там, в темноте, Маэстро остаётся ждать следующего игрока. Ты свободен. Он — нет.'
      },
      maestro: {
        title: 'ОСВОБОЖДЕНИЕ',
        color: 'linear-gradient(135deg, #4a3520, #1e1028)',
        border: '2px solid #f5c542',
        text: 'Дверь открывается, и из неё выходит свет. Маэстро делает шаг — и впервые за пятнадцать лет его ноги ступают по улице. Он оборачивается, смотрит на тебя долгим взглядом. «Ты не такой, как остальные. Спасибо». И исчезает в рассвете. Ты стоишь один. Но у тебя есть то, чего не было у него — будущее.'
      },
      greed: {
        title: 'ТОРГ',
        color: 'linear-gradient(135deg, #2a0a0a, #1e1028)',
        border: '2px solid #ff3b3b',
        text: 'Дверь открывается. За ней — пусто. Только записка: «Ты торговался со мной. Я торговался с тобой. Ничья». Маэстро остаётся на месте. Ты выходишь с деньгами, но без ответа. И навсегда запомнишь этот взгляд — взгляд того, кому ты мог помочь, но не стал.'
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

  // ══════════════════════════════════════════════
  // BOOT
  // ══════════════════════════════════════════════
  function initBalancePanel() {
    const panel = $('balancePanel');
    const toggle = $('bpToggle');
    if (!panel || !toggle) return;

    toggle.onclick = () => { Sound.click(); panel.classList.toggle('open'); };

    document.querySelectorAll('[data-bd]').forEach(btn => {
      btn.onclick = () => {
        const delta = Number(btn.dataset.bd);
        if (!Number.isFinite(delta) || delta === 0) return;
        Sound.coin();
        changeBalance(delta, true);
      };
    });

    const input = $('bpInput');
    const setBtn = $('bpSet');

    setBtn.onclick = () => {
      const target = Math.round(Number(input.value));
      if (!Number.isFinite(target) || target < 0) {
        input.classList.add('error');
        setTimeout(() => input.classList.remove('error'), 500);
        return;
      }
      Sound.coin();
      changeBalance(target - STATE.balance, true);
      input.value = '';
    };
    input.onkeydown = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); setBtn.click(); }
    };
  }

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
    initBalancePanel();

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
