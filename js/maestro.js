/* ═══════════════════════════════════════════════════════════
   Маэстро — детализированный SVG-персонаж
   Хозяин ЭТАЖА НОЛЬ. Высокий, элегантный, из дыма и золота.
   ═══════════════════════════════════════════════════════════ */

function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="auraGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.35"/>
          <stop offset="55%" stop-color="#8a2be2" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#8a2be2" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="coatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a0f28"/>
          <stop offset="50%" stop-color="#0d0518"/>
          <stop offset="100%" stop-color="#05020a"/>
        </linearGradient>
        <linearGradient id="hatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#12082a"/>
          <stop offset="100%" stop-color="#05020a"/>
        </linearGradient>
        <radialGradient id="headGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#1e1230"/>
          <stop offset="100%" stop-color="#05020a"/>
        </radialGradient>
        <filter id="eyeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4"/>
        </filter>
        <filter id="bigGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8"/>
        </filter>
        <filter id="softBlur">
          <feGaussianBlur stdDeviation="1.5"/>
        </filter>
      </defs>

      <!-- ═══ АУРА ═══ -->
      <ellipse class="aura" cx="200" cy="280" rx="180" ry="280" fill="url(#auraGrad)"/>

      <!-- ═══ ДЫМ ═══ -->
      <path class="smoke" d="M 60 500 Q 40 440 80 380 Q 65 320 100 250"
            stroke="#8a2be2" stroke-width="1.2" fill="none" opacity="0.5"/>
      <path class="smoke" d="M 340 500 Q 360 440 320 380 Q 335 320 300 250"
            stroke="#8a2be2" stroke-width="1.2" fill="none" opacity="0.5"/>
      <path class="smoke" d="M 140 540 Q 120 480 160 420 Q 145 360 175 300"
            stroke="#6a1bb2" stroke-width="0.8" fill="none" opacity="0.35"/>

      <!-- ═══ ПАРЯЩИЕ КАРТЫ ═══ -->
      <g class="floating-card" opacity="0.7">
        <rect x="55" y="180" width="32" height="46" rx="3" fill="#f2e8dc" stroke="#a3801f" stroke-width="1"/>
        <text x="71" y="208" font-family="serif" font-size="20" font-weight="700" fill="#0a0510" text-anchor="middle">♠</text>
      </g>
      <g class="floating-card delay-1" opacity="0.6">
        <rect x="315" y="200" width="32" height="46" rx="3" fill="#f2e8dc" stroke="#a3801f" stroke-width="1"/>
        <text x="331" y="228" font-family="serif" font-size="20" font-weight="700" fill="#8a2be2" text-anchor="middle">♦</text>
      </g>
      <g class="floating-card delay-2" opacity="0.5">
        <rect x="80" y="380" width="26" height="38" rx="2" fill="#f2e8dc" stroke="#a3801f" stroke-width="1"/>
        <text x="93" y="403" font-family="serif" font-size="16" font-weight="700" fill="#0a0510" text-anchor="middle">♣</text>
      </g>

      <!-- ═══ ФИГУРА ═══ -->

      <!-- Фалды пальто -->
      <path d="M 130 320
               Q 110 420 105 520
               L 95 570
               L 145 545
               L 160 500
               L 200 480
               L 240 500
               L 255 545
               L 305 570
               L 295 520
               Q 290 420 270 320 Z"
            fill="url(#coatGrad)"/>

      <!-- Тень под фигурой -->
      <ellipse cx="200" cy="565" rx="110" ry="14" fill="#000" opacity="0.65" filter="url(#softBlur)"/>

      <!-- Торс -->
      <path d="M 138 280
               Q 132 240 145 205
               L 148 175
               Q 200 160 252 175
               L 255 205
               Q 268 240 262 280
               L 270 350
               L 130 350 Z"
            fill="url(#coatGrad)"/>

      <!-- Лацканы пиджака (V-образный вырез) -->
      <path d="M 158 200 L 200 295 L 242 200 L 232 195 L 200 250 L 168 195 Z"
            fill="#05020a" opacity="0.95"/>

      <!-- Белая рубашка -->
      <path d="M 172 205 L 200 300 L 228 205 Q 200 198 172 205 Z"
            fill="#1a1520" opacity="0.85"/>

      <!-- Бабочка -->
      <path d="M 180 213 L 200 226 L 220 213 L 212 205 L 200 218 L 188 205 Z"
            fill="#f5c542"/>
      <circle cx="200" cy="217" r="3" fill="#a3801f"/>
      <circle cx="200" cy="217" r="1.2" fill="#ffe08a"/>

      <!-- Золотые пуговицы -->
      <circle cx="200" cy="280" r="2.2" fill="#f5c542" opacity="0.85"/>
      <circle cx="200" cy="305" r="2.2" fill="#f5c542" opacity="0.85"/>
      <circle cx="200" cy="330" r="2.2" fill="#f5c542" opacity="0.85"/>

      <!-- Левая рука + перчатка -->
      <path d="M 145 220 Q 120 280 118 340 Q 116 380 128 400"
            stroke="url(#coatGrad)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <ellipse cx="130" cy="405" rx="14" ry="18" fill="#f5f0e8" stroke="#a3801f" stroke-width="1.2"/>
      <path d="M 122 400 Q 130 396 138 400" stroke="#a3801f" stroke-width="0.8" fill="none"/>
      <path d="M 122 410 Q 130 406 138 410" stroke="#a3801f" stroke-width="0.8" fill="none"/>

      <!-- Правая рука + перчатка -->
      <path d="M 255 220 Q 280 280 282 340 Q 284 380 272 400"
            stroke="url(#coatGrad)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <ellipse cx="270" cy="405" rx="14" ry="18" fill="#f5f0e8" stroke="#a3801f" stroke-width="1.2"/>
      <path d="M 262 400 Q 270 396 278 400" stroke="#a3801f" stroke-width="0.8" fill="none"/>
      <path d="M 262 410 Q 270 406 278 410" stroke="#a3801f" stroke-width="0.8" fill="none"/>

      <!-- Трость -->
      <g class="cane">
        <line x1="270" y1="415" x2="295" y2="560" stroke="#a3801f" stroke-width="3"/>
        <circle cx="270" cy="415" r="7" fill="#f5c542" stroke="#ffe08a" stroke-width="1.5"/>
        <circle cx="270" cy="415" r="3" fill="#a3801f"/>
        <ellipse cx="296" cy="562" rx="5" ry="3" fill="#f5c542"/>
      </g>

      <!-- Голова -->
      <ellipse cx="200" cy="150" rx="48" ry="58" fill="url(#headGrad)"/>

      <!-- Тень лица (маска) -->
      <ellipse cx="200" cy="160" rx="36" ry="44" fill="#05020a" opacity="0.75"/>

      <!-- Едва заметные брови -->
      <path d="M 172 138 Q 180 132 190 136" stroke="#3a2a50" stroke-width="1.2" fill="none" opacity="0.7"/>
      <path d="M 210 136 Q 220 132 228 138" stroke="#3a2a50" stroke-width="1.2" fill="none" opacity="0.7"/>

      <!-- Светящиеся глаза -->
      <g class="eye-group blink">
        <ellipse class="eye left" cx="184" cy="150" rx="5" ry="4" fill="#ffe08a" filter="url(#eyeGlow)"/>
        <ellipse class="eye left" cx="184" cy="150" rx="3" ry="2.2" fill="#ffe08a"/>
        <ellipse class="eye right" cx="216" cy="150" rx="5" ry="4" fill="#ffe08a" filter="url(#eyeGlow)"/>
        <ellipse class="eye right" cx="216" cy="150" rx="3" ry="2.2" fill="#ffe08a"/>
      </g>

      <!-- Монокль -->
      <circle cx="216" cy="150" r="14" fill="none" stroke="#f5c542" stroke-width="1.8" opacity="0.9"/>
      <circle cx="216" cy="150" r="14" fill="none" stroke="#ffe08a" stroke-width="0.6" filter="url(#eyeGlow)"/>
      <!-- Цепочка от монокля -->
      <path d="M 230 152 Q 250 170 255 195 Q 258 210 250 220"
            stroke="#a3801f" stroke-width="0.8" fill="none" opacity="0.75"/>
      <circle cx="250" cy="220" r="2" fill="#f5c542"/>

      <!-- Едва заметная улыбка -->
      <path d="M 188 178 Q 200 184 212 178" stroke="#3a2a50" stroke-width="1.2" fill="none" opacity="0.55"/>

      <!-- ═══ ЦИЛИНДР ═══ -->

      <!-- Поля шляпы -->
      <ellipse cx="200" cy="100" rx="82" ry="16" fill="url(#hatGrad)"/>
      <ellipse cx="200" cy="98" rx="82" ry="16" fill="none" stroke="#f5c542" stroke-width="1.2" opacity="0.6"/>

      <!-- Тула (основная часть) -->
      <path d="M 155 100
               L 160 30
               Q 200 22 240 30
               L 245 100
               Q 200 108 155 100 Z"
            fill="url(#hatGrad)"/>

      <!-- Блик на шляпе -->
      <path d="M 165 40 Q 200 34 235 40 L 232 55 Q 200 50 168 55 Z"
            fill="#2a1a3a" opacity="0.6"/>

      <!-- Фиолетовая лента -->
      <path d="M 158 82 Q 200 90 242 82 L 244 96 Q 200 104 156 96 Z"
            fill="#3a0f6a" opacity="0.95"/>
      <path d="M 158 82 Q 200 90 242 82" stroke="#8a2be2" stroke-width="0.8" fill="none" opacity="0.7"/>

      <!-- Золотая пряжка -->
      <rect x="190" y="80" width="20" height="16" rx="2" fill="#f5c542" stroke="#a3801f" stroke-width="1"/>
      <rect x="194" y="84" width="12" height="8" rx="1" fill="#05020a"/>

      <!-- Блеск на пряжке -->
      <circle cx="197" cy="86" r="1.5" fill="#ffe08a" opacity="0.9"/>

      <!-- ═══ ИСКРЫ ═══ -->
      <circle class="spark" cx="120" cy="330" r="2" fill="#f5c542" filter="url(#eyeGlow)"/>
      <circle class="spark" cx="280" cy="380" r="1.5" fill="#f5c542" filter="url(#eyeGlow)"/>
      <circle class="spark" cx="105" cy="450" r="1.2" fill="#f5c542" filter="url(#eyeGlow)"/>
      <circle class="spark" cx="295" cy="470" r="1.8" fill="#f5c542" filter="url(#eyeGlow)"/>
      <circle class="spark" cx="200" cy="490" r="1.3" fill="#f5c542" filter="url(#eyeGlow)"/>

      <!-- Мелкие звёздочки -->
      <text x="90" y="280" font-size="10" fill="#f5c542" opacity="0.4">✦</text>
      <text x="310" y="320" font-size="8" fill="#f5c542" opacity="0.5">✦</text>
      <text x="130" y="490" font-size="7" fill="#8a2be2" opacity="0.6">✦</text>
    </svg>
  `;
}

function mountMaestro(selector) {
  const el = document.querySelector(selector);
  if (el) {
    el.innerHTML = getMaestroSVG();
    // Периодическое моргание
    const eyeGroup = el.querySelector('.eye-group');
    if (eyeGroup) {
      setInterval(() => {
        eyeGroup.style.animationName = 'eyePulse, eyeBlink';
      }, 4000);
    }
  }
}

// Генерация фоновых парящих символов
function spawnBgFloaters() {
  const container = document.getElementById('bgFloaters');
  if (!container) return;
  const symbols = ['♠', '♥', '♦', '♣', '✦', '✧', '★', '◈', '●'];
  const types = ['card', 'die', 'chip'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('span');
    const type = types[Math.floor(Math.random() * types.length)];
    el.className = 'floater ' + type;
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = (Math.random() * 100) + '%';
    el.style.animationDelay = (Math.random() * 25) + 's';
    el.style.animationDuration = (20 + Math.random() * 15) + 's';
    el.style.fontSize = (14 + Math.random() * 20) + 'px';
    container.appendChild(el);
  }
}
