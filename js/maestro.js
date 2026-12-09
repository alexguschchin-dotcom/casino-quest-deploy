/* Маэстро — элегантный джентльмен, хозяин КАЗИНО НОЛЬ.
   Седые волосы, монокль, смокинг с жилетом, трость, карманные часы. */

function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 400 620" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Ткань смокинга -->
        <linearGradient id="tuxGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#14101c"/>
          <stop offset="50%" stop-color="#0a0710"/>
          <stop offset="100%" stop-color="#030106"/>
        </linearGradient>

        <!-- Жилет (тёмно-винный) -->
        <linearGradient id="vestGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a0a12"/>
          <stop offset="100%" stop-color="#1a0408"/>
        </linearGradient>

        <!-- Кожа (светлая, ухоженная) -->
        <radialGradient id="skinGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#e8c4a0"/>
          <stop offset="60%" stop-color="#c89a74"/>
          <stop offset="100%" stop-color="#8a6244"/>
        </radialGradient>

        <!-- Седые волосы -->
        <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d8d4cc"/>
          <stop offset="50%" stop-color="#a8a49a"/>
          <stop offset="100%" stop-color="#706c64"/>
        </linearGradient>

        <!-- Золото -->
        <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe08a"/>
          <stop offset="50%" stop-color="#d4a840"/>
          <stop offset="100%" stop-color="#8a6a10"/>
        </linearGradient>

        <!-- Линза монокля -->
        <radialGradient id="lensGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#fff8e0" stop-opacity="0.55"/>
          <stop offset="50%" stop-color="#c8a860" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="#3a2010" stop-opacity="0.4"/>
        </radialGradient>

        <!-- Блик на стекле -->
        <radialGradient id="lensShine" cx="30%" cy="25%" r="40%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>

        <!-- Тень -->
        <radialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>

        <!-- Аура -->
        <radialGradient id="auraGrad" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.18"/>
          <stop offset="70%" stop-color="#8a2be2" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#8a2be2" stop-opacity="0"/>
        </radialGradient>

        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
        <filter id="bigBlur">
          <feGaussianBlur stdDeviation="6"/>
        </filter>
      </defs>

      <!-- Аура -->
      <ellipse cx="200" cy="300" rx="180" ry="280" fill="url(#auraGrad)"/>

      <!-- Тень под фигурой -->
      <ellipse cx="200" cy="595" rx="135" ry="18" fill="url(#shadowGrad)" filter="url(#bigBlur)"/>

      <!-- ═══════════ ФАЛДЫ СМОКИНГА (задние) ═══════════ -->
      <path d="M 118 340
               Q 100 460 100 555
               L 88 590
               L 140 570
               L 158 510
               L 200 485
               L 242 510
               L 260 570
               L 312 590
               L 300 555
               Q 300 460 282 340 Z"
            fill="url(#tuxGrad)"/>

      <!-- ═══════════ ТРОСТЬ ═══════════ -->
      <g class="cane">
        <!-- Древко -->
        <path d="M 292 400 L 316 590" stroke="#0a0510" stroke-width="5" stroke-linecap="round"/>
        <path d="M 292 400 L 316 590" stroke="#2a1a30" stroke-width="2" stroke-linecap="round" opacity="0.7"/>

        <!-- Золотой набалдашник -->
        <circle cx="291" cy="397" r="11" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="1"/>
        <circle cx="291" cy="397" r="6" fill="#4a2a10" stroke="#d4a840" stroke-width="0.8"/>
        <circle cx="288" cy="394" r="2" fill="#ffe08a" opacity="0.9"/>
        <circle cx="294" cy="400" r="1" fill="#ffe08a" opacity="0.6"/>

        <!-- Резиновый наконечник -->
        <ellipse cx="316" cy="590" rx="4" ry="2.5" fill="#0a0510"/>
      </g>

      <!-- ═══════════ ТОРС ═══════════ -->
      <path d="M 140 275
               Q 128 235 142 195
               L 148 165
               Q 200 148 252 165
               L 258 195
               Q 272 235 260 275
               L 270 350
               L 130 350 Z"
            fill="url(#tuxGrad)"/>

      <!-- ═══════════ ЖИЛЕТ (виден в вырезе) ═══════════ -->
      <path d="M 165 195 L 200 330 L 235 195 Q 200 185 165 195 Z"
            fill="url(#vestGrad)"/>

      <!-- Пуговицы жилета -->
      <circle cx="200" cy="240" r="2" fill="url(#goldGrad)"/>
      <circle cx="200" cy="265" r="2" fill="url(#goldGrad)"/>
      <circle cx="200" cy="290" r="2" fill="url(#goldGrad)"/>

      <!-- Цепочка карманных часов -->
      <path d="M 200 295 Q 215 305 218 320 Q 220 330 215 338"
            stroke="url(#goldGrad)" stroke-width="1.2" fill="none"/>
      <circle cx="215" cy="338" r="1.5" fill="url(#goldGrad)"/>

      <!-- ═══════════ ЛАЦКАНЫ СМОКИНГА ═══════════ -->
      <!-- Левый лацкан -->
      <path d="M 148 195
               L 158 185
               L 175 240
               L 200 330
               L 185 335
               L 165 270
               L 148 220 Z"
            fill="#08040c" stroke="#1a1420" stroke-width="0.5"/>

      <!-- Правый лацкан -->
      <path d="M 252 195
               L 242 185
               L 225 240
               L 200 330
               L 215 335
               L 235 270
               L 252 220 Z"
            fill="#08040c" stroke="#1a1420" stroke-width="0.5"/>

      <!-- Шёлковый отворот (блеск на лацканах) -->
      <path d="M 155 190 L 168 235 L 175 240 L 162 195 Z" fill="#2a2030" opacity="0.5"/>
      <path d="M 245 190 L 232 235 L 225 240 L 238 195 Z" fill="#2a2030" opacity="0.5"/>

      <!-- ═══════════ БЕЛЫЙ ШЕЙНЫЙ ПЛАТОК (вместо бабочки) ═══════════ -->
      <path d="M 172 188
               Q 185 200 200 205
               Q 215 200 228 188
               Q 220 195 200 200
               Q 180 195 172 188 Z"
            fill="#f0e8dc"/>
      <!-- Складки платка -->
      <path d="M 180 192 Q 200 202 220 192" stroke="#c8b8a0" stroke-width="0.4" fill="none" opacity="0.6"/>

      <!-- ═══════════ БУТОНЬЕРКА (маленький цветок) ═══════════ -->
      <g transform="translate(232, 200)">
        <circle cx="0" cy="0" r="3" fill="#8a2be2"/>
        <circle cx="0" cy="0" r="1.5" fill="#c864f0"/>
        <path d="M -4 -2 Q -6 -4 -4 -6 Q -2 -4 -4 -2" fill="#2a1a3a"/>
        <path d="M 4 -2 Q 6 -4 4 -6 Q 2 -4 4 -2" fill="#2a1a3a"/>
      </g>

      <!-- ═══════════ ЗАПОНКИ (на манжетах) ═══════════ -->
      <circle cx="143" cy="395" r="2.5" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.4"/>
      <circle cx="257" cy="395" r="2.5" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.4"/>

      <!-- ═══════════ ЛЕВАЯ РУКА ═══════════ -->
      <path d="M 145 215
               Q 125 275 125 340
               Q 125 385 140 400"
            stroke="url(#tuxGrad)" stroke-width="22" stroke-linecap="round" fill="none"/>

      <!-- Манжета -->
      <rect x="132" y="388" width="16" height="14" fill="#f0e8dc" stroke="#a89880" stroke-width="0.4"/>

      <!-- Кисть руки -->
      <ellipse cx="140" cy="412" rx="11" ry="14" fill="url(#skinGrad)"/>
      <!-- Перстень на указательном пальце -->
      <ellipse cx="134" cy="422" rx="2.5" ry="2" fill="url(#goldGrad)" stroke="#8a6a10" stroke-width="0.3"/>
      <circle cx="134" cy="422" r="0.8" fill="#ffe08a" opacity="0.8"/>

      <!-- ═══════════ ПРАВАЯ РУКА (держит трость) ═══════════ -->
      <path d="M 255 215
               Q 275 275 275 340
               Q 275 385 260 400"
            stroke="url(#tuxGrad)" stroke-width="22" stroke-linecap="round" fill="none"/>

      <!-- Манжета -->
      <rect x="252" y="388" width="16" height="14" fill="#f0e8dc" stroke="#a89880" stroke-width="0.4"/>

      <!-- Кисть на трости -->
      <ellipse cx="260" cy="410" rx="11" ry="14" fill="url(#skinGrad)"/>
      <!-- Пальцы обхватывают набалдашник -->
      <ellipse cx="270" cy="400" rx="6" ry="9" fill="url(#skinGrad)" transform="rotate(20 270 400)"/>

      <!-- ═══════════ ШЕЯ ═══════════ -->
      <path d="M 180 175 Q 200 195 220 175 L 218 155 Q 200 165 182 155 Z" fill="#a87854"/>

      <!-- Тень от подбородка на шее -->
      <ellipse cx="200" cy="185" rx="18" ry="5" fill="#6a4830" opacity="0.4" filter="url(#softGlow)"/>

      <!-- ═══════════ ГОЛОВА ═══════════ -->
      <ellipse cx="200" cy="140" rx="46" ry="55" fill="url(#skinGrad)"/>

      <!-- Скулы -->
      <ellipse cx="172" cy="158" rx="10" ry="6" fill="#a87854" opacity="0.25"/>
      <ellipse cx="228" cy="158" rx="10" ry="6" fill="#a87854" opacity="0.25"/>

      <!-- ═══════════ ВОЛОСЫ (седые, зачёсаны назад) ═══════════ -->
      <path d="M 152 130
               Q 148 92 158 78
               Q 178 62 200 60
               Q 222 62 242 78
               Q 252 92 248 130
               Q 246 118 240 105
               Q 230 92 200 88
               Q 170 92 160 105
               Q 154 118 152 130 Z"
            fill="url(#hairGrad)"/>

      <!-- Пробор и пряди -->
      <path d="M 178 95 Q 200 80 222 95" stroke="#8a8478" stroke-width="0.8" fill="none" opacity="0.6"/>
      <path d="M 168 108 Q 185 92 210 90" stroke="#8a8478" stroke-width="0.6" fill="none" opacity="0.5"/>
      <path d="M 232 108 Q 215 92 190 90" stroke="#8a8478" stroke-width="0.6" fill="none" opacity="0.5"/>

      <!-- Боковые пряди седые -->
      <path d="M 154 115 Q 150 130 155 148" stroke="#c8c4bc" stroke-width="1.2" fill="none" opacity="0.6"/>
      <path d="M 246 115 Q 250 130 245 148" stroke="#c8c4bc" stroke-width="1.2" fill="none" opacity="0.6"/>

      <!-- Бакенбарды -->
      <path d="M 158 148 Q 155 165 158 180 L 165 180 Q 163 165 165 148 Z" fill="#a8a49a"/>
      <path d="M 242 148 Q 245 165 242 180 L 235 180 Q 237 165 235 148 Z" fill="#a8a49a"/>

      <!-- ═══════════ БРОВИ ═══════════ -->
      <path d="M 172 128 Q 182 122 194 127" stroke="#8a8478" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M 206 127 Q 218 122 228 128" stroke="#8a8478" stroke-width="2" fill="none" stroke-linecap="round"/>

      <!-- ═══════════ ЛЕВЫЙ ГЛАЗ (обычный, усталый) ═══════════ -->
      <ellipse cx="182" cy="143" rx="7" ry="4.5" fill="#f4ecd8"/>
      <ellipse cx="182" cy="143" rx="5" ry="4" fill="#8a6a44"/>
      <ellipse cx="182" cy="143" rx="2.5" ry="3" fill="#1a0a04"/>
      <circle cx="183" cy="142" r="1" fill="#ffe08a" opacity="0.8"/>

      <!-- Веко левого глаза (усталое) -->
      <path d="M 175 141 Q 182 137 190 141" stroke="#8a6244" stroke-width="0.8" fill="none"/>

      <!-- ═══════════ ПРАВЫЙ ГЛАЗ (под моноклем) ═══════════ -->
      <ellipse cx="218" cy="143" rx="7" ry="4.5" fill="#f4ecd8"/>
      <ellipse cx="218" cy="143" rx="5" ry="4" fill="#8a6a44"/>
      <ellipse cx="218" cy="143" rx="2.5" ry="3" fill="#1a0a04"/>
      <circle cx="219" cy="142" r="1" fill="#ffe08a" opacity="0.8"/>

      <path d="M 210 141 Q 218 137 226 141" stroke="#8a6244" stroke-width="0.8" fill="none"/>

      <!-- ═══════════ МОНОКЛЬ ═══════════ -->
      <circle cx="218" cy="143" r="15" fill="url(#lensGrad)" stroke="url(#goldGrad)" stroke-width="2.2"/>
      <circle cx="218" cy="143" r="15" fill="none" stroke="#8a6a10" stroke-width="0.6"/>
      <circle cx="214" cy="139" r="5" fill="url(#lensShine)" opacity="0.7"/>
      <circle cx="218" cy="143" r="12" fill="none" stroke="#d4a840" stroke-width="0.4" opacity="0.6"/>

      <!-- Цепочка монокля -->
      <path d="M 232 148
               Q 245 162 248 180
               Q 250 200 246 220
               Q 244 235 238 245"
            stroke="url(#goldGrad)" stroke-width="1" fill="none"/>
      <circle cx="238" cy="245" r="1.8" fill="url(#goldGrad)"/>

      <!-- ═══════════ НОС ═══════════ -->
      <path d="M 200 143 L 197 168 Q 200 172 203 168 Z"
            fill="#a87854" opacity="0.7"/>
      <ellipse cx="200" cy="168" rx="4" ry="2" fill="#8a6244" opacity="0.6"/>

      <!-- ═══════════ УСЫ (тонкие, джентльменские, с проседью) ═══════════ -->
      <path d="M 178 178
               Q 188 174 200 176
               Q 212 174 222 178
               Q 214 180 200 180
               Q 186 180 178 178 Z"
            fill="url(#hairGrad)" opacity="0.9"/>
      <!-- Блики на усах -->
      <path d="M 184 177 Q 192 175 200 176" stroke="#e8e4dc" stroke-width="0.5" fill="none" opacity="0.6"/>
      <path d="M 216 177 Q 208 175 200 176" stroke="#e8e4dc" stroke-width="0.5" fill="none" opacity="0.6"/>

      <!-- ═══════════ РОТ (едва заметная улыбка) ═══════════ -->
      <path d="M 190 188 Q 200 192 210 188" stroke="#5a3020" stroke-width="1" fill="none"/>

      <!-- ═══════════ МОРЩИНЫ ═══════════ -->
      <!-- У глаз -->
      <path d="M 168 140 L 164 139" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.5"/>
      <path d="M 168 143 L 164 144" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.5"/>
      <path d="M 232 140 L 236 139" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.5"/>
      <path d="M 232 143 L 236 144" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.5"/>

      <!-- На лбу -->
      <path d="M 178 115 Q 200 112 222 115" stroke="#8a6244" stroke-width="0.4" fill="none" opacity="0.3"/>
      <path d="M 180 120 Q 200 118 220 120" stroke="#8a6244" stroke-width="0.4" fill="none" opacity="0.25"/>

      <!-- Носогубные складки -->
      <path d="M 184 175 Q 182 182 184 188" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.4"/>
      <path d="M 216 175 Q 218 182 216 188" stroke="#8a6244" stroke-width="0.5" fill="none" opacity="0.4"/>

      <!-- ═══════════ ЛЁГКАЯ ПРОСЕДЬ В БОРОДЕ ═══════════ -->
      <path d="M 175 195 Q 185 205 200 207 Q 215 205 225 195"
            stroke="#a8a49a" stroke-width="0.4" fill="none" opacity="0.3"/>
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
      }, 5000);
    }
  }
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
