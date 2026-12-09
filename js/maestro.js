/* Маэстро — элегантный джентльмен, хозяин КАЗИНО НОЛЬ.
   Плотная фигура без прозрачности, тёмная подложка для контраста. */

function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Подложка (тёмное облако за фигурой) -->
        <radialGradient id="backdropGrad" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stop-color="#0a0512" stop-opacity="0.95"/>
          <stop offset="60%" stop-color="#0a0512" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#0a0512" stop-opacity="0"/>
        </radialGradient>

        <!-- Смокинг (плотный тёмный) -->
        <linearGradient id="tuxGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a1522"/>
          <stop offset="50%" stop-color="#0a0612"/>
          <stop offset="100%" stop-color="#030106"/>
        </linearGradient>

        <!-- Жилет (плотный бордовый) -->
        <linearGradient id="vestGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5a0a18"/>
          <stop offset="100%" stop-color="#2a0208"/>
        </linearGradient>

        <!-- Кожа (плотная) -->
        <radialGradient id="skinGrad" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#e8c8a8"/>
          <stop offset="65%" stop-color="#c09068"/>
          <stop offset="100%" stop-color="#7a5238"/>
        </radialGradient>

        <!-- Седина -->
        <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e0dcd4"/>
          <stop offset="50%" stop-color="#b8b4ac"/>
          <stop offset="100%" stop-color="#78746c"/>
        </linearGradient>

        <!-- Золото -->
        <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffdb6b"/>
          <stop offset="50%" stop-color="#d4a840"/>
          <stop offset="100%" stop-color="#8a6a10"/>
        </linearGradient>

        <!-- Линза монокля -->
        <radialGradient id="lensGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#fff8e0" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#1a0808" stop-opacity="0.5"/>
        </radialGradient>
      </defs>

      <!-- ═══ ТЁМНАЯ ПОДЛОЖКА ═══ -->
      <ellipse cx="200" cy="270" rx="200" ry="250" fill="url(#backdropGrad)"/>

      <!-- ═══ ТЕНЬ ПОД ФИГУРОЙ ═══ -->
      <ellipse cx="200" cy="485" rx="120" ry="12" fill="#000" opacity="0.85"/>

      <!-- ═══ ФАЛДЫ СМОКИНГА ═══ -->
      <path d="M 108 340
               Q 88 440 92 480
               L 138 470
               L 158 420
               L 200 400
               L 242 420
               L 262 470
               L 308 480
               Q 312 440 292 340 Z"
            fill="url(#tuxGrad)"/>

      <!-- ═══ ТРОСТЬ ═══ -->
      <g class="cane">
        <line x1="295" y1="360" x2="322" y2="485" stroke="#050208" stroke-width="6" stroke-linecap="round"/>
        <line x1="295" y1="360" x2="322" y2="485" stroke="#2a1a30" stroke-width="2" stroke-linecap="round"/>
        <circle cx="294" cy="357" r="12" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="1.2"/>
        <circle cx="294" cy="357" r="6" fill="#4a2a10" stroke="#d4a840" stroke-width="0.8"/>
        <circle cx="290" cy="353" r="2.2" fill="#fff0b0"/>
        <ellipse cx="322" cy="485" rx="5" ry="3" fill="#050208"/>
      </g>

      <!-- ═══ ТОРС ═══ -->
      <path d="M 118 275
               Q 105 235 120 195
               L 128 165
               Q 200 145 272 165
               L 280 195
               Q 295 235 282 275
               L 292 345
               L 108 345 Z"
            fill="url(#tuxGrad)"/>

      <!-- ═══ ЖИЛЕТ ═══ -->
      <path d="M 148 190 L 200 320 L 252 190 Q 200 178 148 190 Z"
            fill="url(#vestGrad)"/>

      <!-- Пуговицы жилета -->
      <circle cx="200" cy="230" r="2.5" fill="url(#goldGrad)"/>
      <circle cx="200" cy="255" r="2.5" fill="url(#goldGrad)"/>
      <circle cx="200" cy="280" r="2.5" fill="url(#goldGrad)"/>

      <!-- Цепочка карманных часов -->
      <path d="M 200 285 Q 218 295 222 312 Q 224 325 218 335"
            stroke="url(#goldGrad)" stroke-width="1.4" fill="none"/>
      <circle cx="218" cy="335" r="2" fill="url(#goldGrad)"/>

      <!-- ═══ ЛАЦКАНЫ ═══ -->
      <path d="M 130 190 L 142 178 L 165 230 L 200 320 L 182 325 L 152 250 L 128 210 Z"
            fill="#030106" stroke="#2a1a30" stroke-width="0.6"/>
      <path d="M 270 190 L 258 178 L 235 230 L 200 320 L 218 325 L 248 250 L 272 210 Z"
            fill="#030106" stroke="#2a1a30" stroke-width="0.6"/>

      <!-- Блеск на лацканах -->
      <path d="M 138 185 L 150 225 L 155 228 L 144 190 Z" fill="#3a2a40"/>
      <path d="M 262 185 L 250 225 L 245 228 L 256 190 Z" fill="#3a2a40"/>

      <!-- ═══ БЕЛЫЙ ПЛАТОК ═══ -->
      <path d="M 162 180
               Q 180 195 200 198
               Q 220 195 238 180
               Q 228 190 200 193
               Q 172 190 162 180 Z"
            fill="#f0e8dc" stroke="#a89880" stroke-width="0.4"/>

      <!-- ═══ БУТОНЬЕРКА ═══ -->
      <g transform="translate(238, 192)">
        <circle cx="0" cy="0" r="4" fill="#5a1a7a"/>
        <circle cx="0" cy="0" r="2.2" fill="#a050d0"/>
        <circle cx="-1" cy="-1" r="0.8" fill="#e8c0ff"/>
      </g>

      <!-- ═══ ЗАПОНКИ ═══ -->
      <circle cx="122" cy="360" r="3" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.4"/>
      <circle cx="278" cy="360" r="3" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.4"/>

      <!-- ═══ ЛЕВАЯ РУКА ═══ -->
      <path d="M 125 215 Q 105 275 108 340 Q 110 370 122 385"
            stroke="url(#tuxGrad)" stroke-width="26" stroke-linecap="round" fill="none"/>
      <rect x="112" y="378" width="20" height="14" fill="#f0e8dc" stroke="#a89880" stroke-width="0.4"/>
      <ellipse cx="122" cy="402" rx="13" ry="15" fill="url(#skinGrad)"/>
      <!-- Перстень -->
      <ellipse cx="115" cy="410" rx="3" ry="2.2" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.3"/>
      <circle cx="115" cy="410" r="1" fill="#fff0b0"/>

      <!-- ═══ ПРАВАЯ РУКА (на трости) ═══ -->
      <path d="M 275 215 Q 295 275 292 340 Q 290 370 278 385"
            stroke="url(#tuxGrad)" stroke-width="26" stroke-linecap="round" fill="none"/>
      <rect x="268" y="378" width="20" height="14" fill="#f0e8dc" stroke="#a89880" stroke-width="0.4"/>
      <ellipse cx="278" cy="400" rx="13" ry="15" fill="url(#skinGrad)"/>
      <ellipse cx="288" cy="390" rx="7" ry="10" fill="url(#skinGrad)" transform="rotate(25 288 390)"/>

      <!-- ═══ ШЕЯ ═══ -->
      <path d="M 175 165 Q 200 185 225 165 L 222 148 Q 200 158 178 148 Z" fill="#a87854"/>
      <ellipse cx="200" cy="178" rx="20" ry="5" fill="#6a4830" opacity="0.5"/>

      <!-- ═══ ГОЛОВА ═══ -->
      <ellipse cx="200" cy="105" rx="52" ry="62" fill="url(#skinGrad)"/>

      <!-- Тень скул -->
      <ellipse cx="168" cy="128" rx="12" ry="7" fill="#a87854" opacity="0.35"/>
      <ellipse cx="232" cy="128" rx="12" ry="7" fill="#a87854" opacity="0.35"/>

      <!-- ═══ СЕДЫЕ ВОЛОСЫ ═══ -->
      <path d="M 148 100
               Q 142 60 155 46
               Q 178 32 200 30
               Q 222 32 245 46
               Q 258 60 252 100
               Q 248 82 238 68
               Q 226 56 200 52
               Q 174 56 162 68
               Q 152 82 148 100 Z"
            fill="url(#hairGrad)" stroke="#78746c" stroke-width="0.5"/>

      <!-- Пробор -->
      <path d="M 172 62 Q 200 48 228 62" stroke="#9a968e" stroke-width="1" fill="none"/>
      <path d="M 162 76 Q 182 60 212 58" stroke="#9a968e" stroke-width="0.7" fill="none" opacity="0.7"/>
      <path d="M 238 76 Q 218 60 188 58" stroke="#9a968e" stroke-width="0.7" fill="none" opacity="0.7"/>

      <!-- Боковые пряди -->
      <path d="M 150 90 Q 148 105 152 120" stroke="#c8c4bc" stroke-width="1.6" fill="none"/>
      <path d="M 250 90 Q 252 105 248 120" stroke="#c8c4bc" stroke-width="1.6" fill="none"/>

      <!-- Бакенбарды -->
      <path d="M 152 118 Q 149 138 152 152 L 162 152 Q 159 138 161 118 Z" fill="#a8a49a" stroke="#78746c" stroke-width="0.3"/>
      <path d="M 248 118 Q 251 138 248 152 L 238 152 Q 241 138 239 118 Z" fill="#a8a49a" stroke="#78746c" stroke-width="0.3"/>

      <!-- ═══ БРОВИ ═══ -->
      <path d="M 168 96 Q 178 90 192 95" stroke="#8a8478" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M 208 95 Q 222 90 232 96" stroke="#8a8478" stroke-width="2.4" fill="none" stroke-linecap="round"/>

      <!-- ═══ ЛЕВЫЙ ГЛАЗ (обычный) ═══ -->
      <ellipse cx="180" cy="112" rx="8" ry="5" fill="#f4ecd8"/>
      <ellipse cx="180" cy="112" rx="5.5" ry="4.5" fill="#8a6a44"/>
      <ellipse cx="180" cy="112" rx="3" ry="3.5" fill="#1a0a04"/>
      <circle cx="181" cy="111" r="1.2" fill="#fff0b0"/>
      <path d="M 172 110 Q 180 106 188 110" stroke="#6a4a30" stroke-width="0.8" fill="none"/>

      <!-- ═══ ПРАВЫЙ ГЛАЗ (под моноклем) ═══ -->
      <ellipse cx="220" cy="112" rx="8" ry="5" fill="#f4ecd8"/>
      <ellipse cx="220" cy="112" rx="5.5" ry="4.5" fill="#8a6a44"/>
      <ellipse cx="220" cy="112" rx="3" ry="3.5" fill="#1a0a04"/>
      <circle cx="221" cy="111" r="1.2" fill="#fff0b0"/>
      <path d="M 212 110 Q 220 106 228 110" stroke="#6a4a30" stroke-width="0.8" fill="none"/>

      <!-- ═══ МОНОКЛЬ ═══ -->
      <circle cx="220" cy="112" r="16" fill="url(#lensGrad)" stroke="url(#goldGrad)" stroke-width="2.4"/>
      <circle cx="220" cy="112" r="16" fill="none" stroke="#8a6a10" stroke-width="0.6"/>
      <circle cx="215" cy="107" r="5" fill="#fff8e0" opacity="0.6"/>
      <circle cx="220" cy="112" r="13" fill="none" stroke="#d4a840" stroke-width="0.4" opacity="0.5"/>

      <!-- Цепочка монокля -->
      <path d="M 236 118
               Q 250 135 252 155
               Q 253 178 248 200
               Q 245 218 238 230"
            stroke="url(#goldGrad)" stroke-width="1.2" fill="none"/>
      <circle cx="238" cy="230" r="2" fill="url(#goldGrad)"/>

      <!-- ═══ НОС ═══ -->
      <path d="M 200 110 L 196 140 Q 200 144 204 140 Z" fill="#a87854" stroke="#8a6244" stroke-width="0.4"/>
      <ellipse cx="200" cy="140" rx="5" ry="2.5" fill="#8a6244" opacity="0.7"/>

      <!-- ═══ УСЫ ═══ -->
      <path d="M 174 148
               Q 186 144 200 146
               Q 214 144 226 148
               Q 216 150 200 151
               Q 184 150 174 148 Z"
            fill="url(#hairGrad)" stroke="#78746c" stroke-width="0.3"/>
      <path d="M 182 147 Q 190 145 200 146" stroke="#e8e4dc" stroke-width="0.6" fill="none" opacity="0.7"/>
      <path d="M 218 147 Q 210 145 200 146" stroke="#e8e4dc" stroke-width="0.6" fill="none" opacity="0.7"/>

      <!-- ═══ РОТ ═══ -->
      <path d="M 188 158 Q 200 163 212 158" stroke="#5a3020" stroke-width="1.2" fill="none" stroke-linecap="round"/>

      <!-- ═══ МОРЩИНЫ ═══ -->
      <path d="M 164 110 L 158 109 M 164 114 L 158 114" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.6"/>
      <path d="M 236 110 L 242 109 M 236 114 L 242 114" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.6"/>
      <path d="M 176 84 Q 200 81 224 84" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.35"/>
      <path d="M 184 142 Q 182 150 184 156" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.4"/>
      <path d="M 216 142 Q 218 150 216 156" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.4"/>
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
