/* ═══════════════════════════════════════════════════════
   Маэстро — SVG-персонаж
   Хозяин ЭТАЖА НОЛЬ. Фигура в смокинге из дыма.
   ═══════════════════════════════════════════════════════ */

function getMaestroSVG() {
  return `
    <svg class="maestro-svg" viewBox="0 0 300 500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="smokeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.35"/>
          <stop offset="60%" stop-color="#8a2be2" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#8a2be2" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a1a3a"/>
          <stop offset="50%" stop-color="#1a0f2a"/>
          <stop offset="100%" stop-color="#0a0510"/>
        </linearGradient>
        <radialGradient id="headGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#2a1a3a"/>
          <stop offset="100%" stop-color="#0a0510"/>
        </radialGradient>
        <filter id="eyeGlow">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
        <filter id="softGlow">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
      </defs>

      <!-- Ambient aura -->
      <ellipse cx="150" cy="250" rx="130" ry="200" fill="url(#smokeGlow)" opacity="0.6"/>

      <!-- Smoke wisps -->
      <path class="smoke-wisp" d="M 55 420 Q 40 360 75 300 Q 60 240 90 180"
            stroke="#8a2be2" stroke-width="1" fill="none" opacity="0.4"/>
      <path class="smoke-wisp" d="M 245 420 Q 260 360 225 300 Q 240 240 210 180"
            stroke="#8a2be2" stroke-width="1" fill="none" opacity="0.4"/>

      <!-- Body / Tuxedo silhouette -->
      <path d="M 100 200
               Q 100 160 120 140
               L 120 100
               Q 150 82 180 100
               L 180 140
               Q 200 160 200 200
               L 220 470
               L 80 470 Z"
            fill="url(#bodyGrad)"/>

      <!-- Tuxedo lapels -->
      <path d="M 130 148 L 150 210 L 170 148 L 165 145 L 150 175 L 135 145 Z"
            fill="#0a0510" opacity="0.9"/>

      <!-- Head -->
      <ellipse cx="150" cy="110" rx="34" ry="40" fill="url(#headGrad)"/>

      <!-- Hair / top hat hint -->
      <path d="M 118 92 Q 130 70 150 68 Q 170 70 182 92 Q 170 82 150 80 Q 130 82 118 92 Z"
            fill="#050208"/>

      <!-- Face shadow -->
      <ellipse cx="150" cy="120" rx="24" ry="28" fill="#050208" opacity="0.6"/>

      <!-- Glowing eyes -->
      <ellipse cx="138" cy="108" rx="9" ry="7" fill="#f5c542" opacity="0.25" filter="url(#eyeGlow)"/>
      <ellipse cx="162" cy="108" rx="9" ry="7" fill="#f5c542" opacity="0.25" filter="url(#eyeGlow)"/>
      <ellipse class="eye" cx="138" cy="108" rx="3.5" ry="2.8" fill="#f5c542"/>
      <ellipse class="eye" cx="162" cy="108" rx="3.5" ry="2.8" fill="#f5c542"/>

      <!-- Subtle mouth line -->
      <path d="M 142 130 Q 150 133 158 130" stroke="#4a3060" stroke-width="1" fill="none" opacity="0.6"/>

      <!-- Bow tie -->
      <path d="M 138 142 L 150 152 L 162 142 L 150 135 Z" fill="#f5c542"/>
      <circle cx="150" cy="146" r="2.5" fill="#a8872e"/>

      <!-- Shirt hint -->
      <path d="M 135 152 L 150 200 L 165 152" fill="#0a0510"/>

      <!-- Buttons -->
      <circle cx="150" cy="230" r="2" fill="#f5c542" opacity="0.7"/>
      <circle cx="150" cy="265" r="2" fill="#f5c542" opacity="0.7"/>
      <circle cx="150" cy="300" r="2" fill="#f5c542" opacity="0.7"/>

      <!-- Golden sparks (particles) -->
      <circle class="spark spark-1" cx="125" cy="270" r="1.5" fill="#f5c542"/>
      <circle class="spark spark-2" cx="178" cy="320" r="1.2" fill="#f5c542"/>
      <circle class="spark spark-3" cx="105" cy="380" r="1" fill="#f5c542"/>
      <circle class="spark spark-4" cx="195" cy="420" r="1.3" fill="#f5c542"/>
      <circle class="spark spark-5" cx="145" cy="400" r="1" fill="#f5c542"/>
    </svg>
  `;
}

function mountMaestro(selector) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = getMaestroSVG();
}
