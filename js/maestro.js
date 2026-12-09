/* Маэстро — человек, не призрак. Уставший, но элегантный. */
function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="coatGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a1420"/>
          <stop offset="50%" stop-color="#0e0a15"/>
          <stop offset="100%" stop-color="#05020a"/>
        </linearGradient>
        <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c8a888"/>
          <stop offset="100%" stop-color="#8a6a4a"/>
        </linearGradient>
        <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a2a20"/>
          <stop offset="100%" stop-color="#1a0f0a"/>
        </linearGradient>
        <radialGradient id="glassGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#d4a050" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#7a4a10" stop-opacity="0.7"/>
        </radialGradient>
        <filter id="shadowSoft">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>

      <!-- Тень под фигурой -->
      <ellipse cx="200" cy="570" rx="120" ry="14" fill="#000" opacity="0.7" filter="url(#shadowSoft)"/>

      <!-- Фалды смокинга -->
      <path d="M 120 320 Q 100 440 100 540 L 90 575 L 145 545 L 165 490 L 200 470 L 235 490 L 255 545 L 310 575 L 300 540 Q 300 440 280 320 Z" fill="url(#coatGrad)"/>

      <!-- Торс -->
      <path d="M 140 270 Q 130 230 145 195 L 148 165 Q 200 150 252 165 L 255 195 Q 270 230 260 270 L 270 340 L 130 340 Z" fill="url(#coatGrad)"/>

      <!-- Лацканы -->
      <path d="M 158 190 L 200 280 L 242 190 L 232 185 L 200 235 L 168 185 Z" fill="#05020a"/>

      <!-- Белая рубашка -->
      <path d="M 172 195 L 200 285 L 228 195 Q 200 190 172 195 Z" fill="#2a2530"/>

      <!-- Бабочка -->
      <path d="M 180 205 L 200 218 L 220 205 L 212 197 L 200 210 L 188 197 Z" fill="#d4a050"/>
      <circle cx="200" cy="208" r="2.5" fill="#7a4a10"/>

      <!-- Пуговицы -->
      <circle cx="200" cy="270" r="2" fill="#d4a050" opacity="0.8"/>
      <circle cx="200" cy="295" r="2" fill="#d4a050" opacity="0.8"/>
      <circle cx="200" cy="320" r="2" fill="#d4a050" opacity="0.8"/>

      <!-- Левая рука (с бокалом) -->
      <path d="M 145 210 Q 125 270 125 330 Q 125 375 138 395" stroke="url(#coatGrad)" stroke-width="20" stroke-linecap="round" fill="none"/>
      <!-- Кисть руки -->
      <ellipse cx="140" cy="400" rx="12" ry="16" fill="url(#skinGrad)"/>

      <!-- Бокал виски -->
      <g transform="translate(140, 370)">
        <path d="M -12 0 L 12 0 L 10 30 Q 0 36 -10 30 Z" fill="rgba(200,200,200,0.15)" stroke="#d4a050" stroke-width="1"/>
        <path d="M -9 5 L 9 5 L 8 28 Q 0 32 -8 28 Z" fill="url(#glassGrad)" opacity="0.85"/>
        <!-- Лёд -->
        <rect x="-5" y="10" width="5" height="5" fill="rgba(255,255,255,0.4)" transform="rotate(15 -2 12)"/>
        <rect x="0" y="14" width="4" height="4" fill="rgba(255,255,255,0.3)" transform="rotate(-20 2 16)"/>
      </g>

      <!-- Правая рука (с сигарой) -->
      <path d="M 255 210 Q 275 270 275 330 Q 275 375 262 395" stroke="url(#coatGrad)" stroke-width="20" stroke-linecap="round" fill="none"/>
      <ellipse cx="260" cy="400" rx="12" ry="16" fill="url(#skinGrad)"/>

      <!-- Сигара -->
      <g transform="translate(258, 388) rotate(-20)">
        <rect x="-3" y="-20" width="6" height="22" fill="#3a2010" stroke="#6a4020" stroke-width="0.5"/>
        <ellipse cx="-0" cy="-20" rx="3" ry="1.5" fill="#ff4a10"/>
        <ellipse cx="-0" cy="-20" rx="1.5" ry="0.8" fill="#ff8a40"/>
      </g>

      <!-- Голова -->
      <ellipse cx="200" cy="140" rx="48" ry="58" fill="url(#skinGrad)"/>

      <!-- Волосы (седеющие) -->
      <path d="M 152 130 Q 158 80 200 75 Q 242 80 248 130 Q 240 115 200 110 Q 160 115 152 130 Z" fill="url(#hairGrad)"/>
      <path d="M 158 118 Q 168 100 200 98 Q 232 100 242 118" stroke="#5a4a40" stroke-width="1" fill="none" opacity="0.5"/>

      <!-- Брови уставшие -->
      <path d="M 174 128 Q 182 124 192 128" stroke="#3a2a20" stroke-width="1.5" fill="none"/>
      <path d="M 208 128 Q 218 124 226 128" stroke="#3a2a20" stroke-width="1.5" fill="none"/>

      <!-- Глаза — уставшие, с морщинами -->
      <g class="eye-group blink">
        <ellipse cx="183" cy="142" rx="7" ry="4" fill="#1a0f0a"/>
        <ellipse cx="183" cy="142" rx="4" ry="3" fill="#3a2010"/>
        <circle cx="183" cy="142" r="2" fill="#0a0508"/>
        <circle cx="184" cy="141" r="0.8" fill="#ffe08a" opacity="0.6"/>

        <ellipse cx="217" cy="142" rx="7" ry="4" fill="#1a0f0a"/>
        <ellipse cx="217" cy="142" rx="4" ry="3" fill="#3a2010"/>
        <circle cx="217" cy="142" r="2" fill="#0a0508"/>
        <circle cx="218" cy="141" r="0.8" fill="#ffe08a" opacity="0.6"/>
      </g>

      <!-- Мешки под глазами -->
      <path d="M 174 148 Q 183 152 192 148" stroke="#6a4a3a" stroke-width="0.8" fill="none" opacity="0.6"/>
      <path d="M 208 148 Q 217 152 226 148" stroke="#6a4a3a" stroke-width="0.8" fill="none" opacity="0.6"/>

      <!-- Морщины -->
      <path d="M 168 155 Q 165 165 168 175" stroke="#8a6a4a" stroke-width="0.6" fill="none" opacity="0.4"/>
      <path d="M 232 155 Q 235 165 232 175" stroke="#8a6a4a" stroke-width="0.6" fill="none" opacity="0.4"/>

      <!-- Нос -->
      <path d="M 200 145 L 197 168 Q 200 172 203 168 Z" fill="#6a4a3a" opacity="0.6"/>

      <!-- Усы тонкие -->
      <path d="M 185 178 Q 192 175 200 177 Q 208 175 215 178" stroke="#2a1a10" stroke-width="1.5" fill="none"/>

      <!-- Рот — едва заметная улыбка -->
      <path d="M 190 185 Q 200 189 210 185" stroke="#4a2a1a" stroke-width="1" fill="none"/>

      <!-- Щетина -->
      <path d="M 165 165 Q 175 195 200 200 Q 225 195 235 165 Q 225 185 200 188 Q 175 185 165 165 Z" fill="#3a2a20" opacity="0.15"/>

      <!-- Галстук не нужен, есть бабочка -->

      <!-- Морщины у глаз -->
      <path d="M 172 142 L 168 140 M 172 146 L 168 146" stroke="#6a4a3a" stroke-width="0.4" fill="none" opacity="0.5"/>
      <path d="M 228 142 L 232 140 M 228 146 L 232 146" stroke="#6a4a3a" stroke-width="0.4" fill="none" opacity="0.5"/>

      <!-- Тень под подбородком -->
      <ellipse cx="200" cy="190" rx="20" ry="6" fill="#4a3020" opacity="0.3"/>
    </svg>
  `;
}

function mountMaestro(selector) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = getMaestroSVG();
}

function spawnBgFloaters() {
  const container = document.getElementById('bgFloaters');
  if (!container) return;
  const symbols = ['♠', '♥', '♦', '♣', '✦', '✧', '★', '◈', '●'];
  const types = ['card', 'die', 'chip'];
  for (let i = 0; i < 10; i++) {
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
