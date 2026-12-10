/* Маэстро — с непрозрачной подложкой внутри SVG. */

function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- ═══ ПОДЛОЖКА (радиальный тёмный градиент) ═══ -->
        <radialGradient id="bgGrad" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stop-color="#1a0f2a"/>
          <stop offset="60%" stop-color="#0a0512"/>
          <stop offset="100%" stop-color="#05020a"/>
        </radialGradient>

        <linearGradient id="coatG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a1422"/>
          <stop offset="100%" stop-color="#050308"/>
        </linearGradient>
        <linearGradient id="pantsG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0e0818"/>
          <stop offset="100%" stop-color="#05030a"/>
        </linearGradient>
        <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e8c8a8"/>
          <stop offset="100%" stop-color="#a87854"/>
        </linearGradient>
        <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e0dcd4"/>
          <stop offset="100%" stop-color="#8a867e"/>
        </linearGradient>
        <linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe08a"/>
          <stop offset="50%" stop-color="#d4a840"/>
          <stop offset="100%" stop-color="#8a6a10"/>
        </linearGradient>
      </defs>

      <!-- ═══════════════════════════════════════════════════ -->
      <!-- ПОДЛОЖКА — закрывает весь viewBox, не даёт прозрачности -->
      <!-- ═══════════════════════════════════════════════════ -->
      <rect x="0" y="0" width="400" height="500" fill="url(#bgGrad)"/>

      <!-- ═══ ТЕНЬ НА ПОЛУ ═══ -->
      <ellipse cx="200" cy="475" rx="100" ry="8" fill="#000" opacity="0.55"/>

      <!-- ═══ НОГИ ═══ -->
      <path d="M 170 285 L 165 455 L 190 460 L 192 285 Z" fill="url(#pantsG)"/>
      <path d="M 208 285 L 210 460 L 235 455 L 230 285 Z" fill="url(#pantsG)"/>

      <!-- ═══ БОТИНКИ ═══ -->
      <ellipse cx="176" cy="464" rx="16" ry="7" fill="#030106"/>
      <ellipse cx="224" cy="464" rx="16" ry="7" fill="#030106"/>

      <!-- ═══ ТРОСТЬ ═══ -->
      <line x1="286" y1="358" x2="308" y2="470" stroke="#1a1020" stroke-width="5" stroke-linecap="round"/>
      <line x1="286" y1="358" x2="308" y2="470" stroke="#3a2a40" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
      <ellipse cx="308" cy="470" rx="4" ry="2.5" fill="#030106"/>

      <!-- ═══ КОРПУС ═══ -->
      <path d="M 128 168 Q 118 210 130 260 L 155 285 L 200 288 L 245 285 L 270 260 Q 282 210 272 168 Q 200 148 128 168 Z" fill="url(#coatG)"/>

      <!-- ═══ ФАЛДЫ ═══ -->
      <path d="M 130 260 L 122 380 L 145 385 L 162 320 L 162 285 L 155 285 Z" fill="url(#coatG)"/>
      <path d="M 270 260 L 278 380 L 255 385 L 238 320 L 238 285 L 245 285 Z" fill="url(#coatG)"/>

      <!-- ═══ ЖИЛЕТ ═══ -->
      <path d="M 158 175 L 200 290 L 242 175 Q 200 165 158 175 Z" fill="#3a0810"/>

      <!-- ═══ ПЛАТОК ═══ -->
      <path d="M 175 172 Q 200 195 225 172 Q 215 185 200 188 Q 185 185 175 172 Z" fill="#f0e8dc"/>

      <!-- ═══ ПУГОВИЦЫ ═══ -->
      <circle cx="200" cy="225" r="2.5" fill="url(#goldG)"/>
      <circle cx="200" cy="250" r="2.5" fill="url(#goldG)"/>
      <circle cx="200" cy="275" r="2.5" fill="url(#goldG)"/>

      <!-- ═══ ЦЕПОЧКА ═══ -->
      <path d="M 200 280 Q 215 290 218 305 Q 219 315 213 320" stroke="url(#goldG)" stroke-width="1.2" fill="none"/>
      <circle cx="213" cy="320" r="1.8" fill="url(#goldG)"/>

      <!-- ═══ ЛАЦКАНЫ ═══ -->
      <path d="M 145 172 L 158 168 L 172 220 L 200 285 L 185 288 L 160 230 L 142 195 Z" fill="#020104"/>
      <path d="M 255 172 L 242 168 L 228 220 L 200 285 L 215 288 L 240 230 L 258 195 Z" fill="#020104"/>

      <!-- ═══ ЛЕВАЯ РУКА ═══ -->
      <path d="M 128 175 Q 115 230 115 290 Q 115 325 122 345" stroke="url(#coatG)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <rect x="112" y="335" width="20" height="12" fill="#f0e8dc" rx="1"/>
      <ellipse cx="122" cy="358" rx="12" ry="14" fill="url(#skinG)"/>
      <ellipse cx="116" cy="365" rx="2.5" ry="1.8" fill="url(#goldG)"/>

      <!-- ═══ ПРАВАЯ РУКА ═══ -->
      <path d="M 272 175 Q 285 230 285 290 Q 283 330 287 358" stroke="url(#coatG)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <rect x="270" y="350" width="20" height="12" fill="#f0e8dc" rx="1"/>

      <!-- ═══ КИСТЬ НА ТРОСТИ ═══ -->
      <ellipse cx="287" cy="372" rx="13" ry="15" fill="url(#skinG)"/>

      <!-- ═══ ПАЛЬЦЫ ═══ -->
      <path d="M 280 362 Q 288 359 296 363" stroke="#8a6244" stroke-width="1.2" fill="none" opacity="0.75"/>
      <path d="M 280 369 Q 288 366 296 370" stroke="#8a6244" stroke-width="1.2" fill="none" opacity="0.75"/>
      <path d="M 280 376 Q 288 373 296 377" stroke="#8a6244" stroke-width="1.2" fill="none" opacity="0.75"/>

      <!-- ═══ НАБАЛДАШНИК ═══ -->
      <circle cx="286" cy="350" r="9" fill="url(#goldG)" stroke="#8a6a10" stroke-width="1"/>
      <circle cx="286" cy="350" r="4" fill="#4a2a10"/>
      <circle cx="283" cy="347" r="1.5" fill="#fff0b0"/>

      <!-- ═══ ШЕЯ ═══ -->
      <rect x="183" y="125" width="34" height="42" fill="#a87854"/>
      <ellipse cx="200" cy="150" rx="18" ry="4" fill="#6a4830" opacity="0.4"/>

      <!-- ═══ ГОЛОВА ═══ -->
      <ellipse cx="200" cy="85" rx="44" ry="52" fill="url(#skinG)"/>

      <ellipse cx="175" cy="105" rx="10" ry="6" fill="#a87854" opacity="0.25"/>
      <ellipse cx="225" cy="105" rx="10" ry="6" fill="#a87854" opacity="0.25"/>

      <!-- ═══ ВОЛОСЫ ═══ -->
      <path d="M 156 90 Q 150 45 165 35 Q 182 28 200 26 Q 218 28 235 35 Q 250 45 244 90 Q 242 70 235 60 Q 222 48 200 46 Q 178 48 165 60 Q 158 70 156 90 Z" fill="url(#hairG)" stroke="#8a867e" stroke-width="0.5"/>

      <path d="M 170 60 Q 200 48 230 60" stroke="#9a968e" stroke-width="0.8" fill="none"/>

      <path d="M 158 105 L 156 130 L 165 130 L 163 105 Z" fill="#a8a49a"/>
      <path d="M 242 105 L 244 130 L 235 130 L 237 105 Z" fill="#a8a49a"/>

      <!-- ═══ БРОВИ ═══ -->
      <path d="M 172 78 Q 182 72 192 77" stroke="#8a8478" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M 208 77 Q 218 72 228 78" stroke="#8a8478" stroke-width="2" fill="none" stroke-linecap="round"/>

      <!-- ═══ ЛЕВЫЙ ГЛАЗ ═══ -->
      <ellipse cx="182" cy="88" rx="7" ry="4" fill="#f4ecd8"/>
      <ellipse cx="182" cy="88" rx="4" ry="3.5" fill="#8a6a44"/>
      <ellipse cx="182" cy="88" rx="2.2" ry="3" fill="#1a0a04"/>
      <circle cx="183" cy="87" r="0.9" fill="#fff0b0"/>

      <!-- ═══ ПРАВЫЙ ГЛАЗ ═══ -->
      <ellipse cx="218" cy="88" rx="7" ry="4" fill="#f4ecd8"/>
      <ellipse cx="218" cy="88" rx="4" ry="3.5" fill="#8a6a44"/>
      <ellipse cx="218" cy="88" rx="2.2" ry="3" fill="#1a0a04"/>
      <circle cx="219" cy="87" r="0.9" fill="#fff0b0"/>

      <!-- ═══ МОНОКЛЬ ═══ -->
      <circle cx="218" cy="88" r="14" fill="#fff8e0" opacity="0.12"/>
      <circle cx="218" cy="88" r="14" fill="none" stroke="url(#goldG)" stroke-width="2"/>
      <circle cx="218" cy="88" r="14" fill="none" stroke="#8a6a10" stroke-width="0.5"/>
      <circle cx="213" cy="83" r="4" fill="#fff8e0" opacity="0.5"/>

      <path d="M 232 92 Q 248 110 250 135 Q 250 165 244 195" stroke="url(#goldG)" stroke-width="1.2" fill="none"/>
      <circle cx="244" cy="195" r="1.8" fill="url(#goldG)"/>

      <!-- ═══ НОС ═══ -->
      <path d="M 200 90 L 196 118 Q 200 122 204 118 Z" fill="#a87854" stroke="#8a6244" stroke-width="0.3"/>
      <ellipse cx="200" cy="118" rx="4" ry="2" fill="#8a6244" opacity="0.6"/>

      <!-- ═══ УСЫ ═══ -->
      <path d="M 172 128 Q 186 124 200 126 Q 214 124 228 128 Q 214 131 200 131 Q 186 131 172 128 Z" fill="url(#hairG)" stroke="#8a867e" stroke-width="0.3"/>

      <!-- ═══ РОТ ═══ -->
      <path d="M 188 138 Q 200 142 212 138" stroke="#5a3020" stroke-width="1.2" fill="none" stroke-linecap="round"/>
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
