// 植遇手账 · Bespoke Layered Botanical SVG Art Generator
// Every one of the 24 plants has its own handcrafted botanical illustration & pot.

window.BotanicalArt = (function () {
  let uidCounter = 1;

  function uid(prefix) {
    return `${prefix}_${uidCounter++}`;
  }

  function drawPot(p, id, style = 'classic') {
    const c = p.palette.pot || '#c07f5c';
    const soil = `
      <ellipse cx="100" cy="146" rx="34" ry="8" fill="#4f3928"/>
      <ellipse cx="100" cy="145" rx="28" ry="5" fill="#634832" opacity="0.7"/>
    `;
    if (style === 'bowl') {
      return `
        <ellipse cx="100" cy="178" rx="44" ry="7" fill="rgba(35,45,35,0.16)"/>
        <defs>
          <linearGradient id="pot_${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${shade(c, -22)}"/>
            <stop offset="40%" stop-color="${shade(c, 18)}"/>
            <stop offset="100%" stop-color="${shade(c, -28)}"/>
          </linearGradient>
        </defs>
        <path d="M54 146 Q56 178 100 179 Q144 178 146 146 Z" fill="url(#pot_${id})"/>
        <ellipse cx="100" cy="146" rx="46" ry="10" fill="${shade(c, 10)}" stroke="${shade(c, -20)}" stroke-width="1.5"/>
        <ellipse cx="100" cy="146" rx="40" ry="7.5" fill="#5e9ca8" opacity="0.65"/>
        <ellipse cx="100" cy="146" rx="34" ry="5" fill="#a8dce8" opacity="0.45"/>
      `;
    }
    if (style === 'bonsai') {
      return `
        <ellipse cx="100" cy="179" rx="52" ry="7" fill="rgba(35,45,35,0.16)"/>
        <defs>
          <linearGradient id="pot_${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${shade(c, -22)}"/>
            <stop offset="42%" stop-color="${shade(c, 22)}"/>
            <stop offset="100%" stop-color="${shade(c, -28)}"/>
          </linearGradient>
        </defs>
        <rect x="64" y="171" width="12" height="6" rx="2" fill="${shade(c, -30)}"/>
        <rect x="124" y="171" width="12" height="6" rx="2" fill="${shade(c, -30)}"/>
        <path d="M48 152 L152 152 L144 172 Q100 175 56 172 Z" fill="url(#pot_${id})" stroke="${shade(c, -26)}" stroke-width="1.2"/>
        <rect x="44" y="147" width="112" height="7" rx="3" fill="${shade(c, 14)}" stroke="${shade(c, -20)}" stroke-width="1"/>
        <ellipse cx="100" cy="149" rx="44" ry="5.5" fill="${p.palette.moss || '#5b8a4e'}"/>
      `;
    }
    if (style === 'elegant') {
      return `
        <ellipse cx="100" cy="180" rx="36" ry="6.5" fill="rgba(35,45,35,0.16)"/>
        <defs>
          <linearGradient id="pot_${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${shade(c, -26)}"/>
            <stop offset="36%" stop-color="${shade(c, 24)}"/>
            <stop offset="100%" stop-color="${shade(c, -30)}"/>
          </linearGradient>
        </defs>
        <path d="M62 146 L138 146 Q135 170 124 178 L76 178 Q65 170 62 146 Z" fill="url(#pot_${id})"/>
        <path d="M68 160 Q100 165 132 160" fill="none" stroke="rgba(255,235,180,0.48)" stroke-width="1.6"/>
        <rect x="57" y="140" width="86" height="9" rx="4" fill="${shade(c, 12)}" stroke="rgba(255,230,170,0.35)" stroke-width="1"/>
        ${soil}
      `;
    }
    return `
      <ellipse cx="100" cy="180" rx="34" ry="6" fill="rgba(35,45,35,0.15)"/>
      <defs>
        <linearGradient id="pot_${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${shade(c, -20)}"/>
          <stop offset="38%" stop-color="${shade(c, 22)}"/>
          <stop offset="100%" stop-color="${shade(c, -26)}"/>
        </linearGradient>
      </defs>
      <path d="M64 147 L136 147 L127 178 Q100 182 73 178 Z" fill="url(#pot_${id})"/>
      <rect x="59" y="139" width="82" height="10" rx="3.5" fill="${shade(c, 12)}" stroke="${shade(c, -18)}" stroke-width="1"/>
      <path d="M69 156 L131 156" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
      ${soil}
    `;
  }

  function shade(hex, percent) {
    if (!hex || hex[0] !== '#') return hex;
    const num = parseInt(hex.slice(1), 16);
    let r = (num >> 16) + percent;
    let g = ((num >> 8) & 0x00ff) + percent;
    let b = (num & 0x0000ff) + percent;
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function sparkles(color, pts) {
    return pts.map(([x, y, s]) => `
      <g transform="translate(${x},${y}) scale(${s})">
        <path d="M0 -8 Q1.2 -1.2 8 0 Q1.2 1.2 0 8 Q-1.2 1.2 -8 0 Q-1.2 -1.2 0 -8 Z" fill="${color}" opacity="0.92"/>
      </g>
    `).join('');
  }

  function drawPlantBody(plant, id) {
    const c = plant.palette;
    switch (plant.svgType) {
      case 'epiphyllum': // 月影昙花 (UR)
        return `
          <defs>
            <radialGradient id="aura_${id}" cx="50%" cy="42%" r="45%">
              <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.95"/>
              <stop offset="50%" stop-color="#a7f3d0" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#a7f3d0" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="pet_${id}" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#cbd5e1"/>
              <stop offset="55%" stop-color="#f8fafc"/>
              <stop offset="100%" stop-color="#ecfeff"/>
            </linearGradient>
          </defs>
          <circle cx="100" cy="72" r="56" fill="url(#aura_${id})"/>
          <!-- Arching cactus leaves -->
          <path d="M98 145 Q66 132 54 102 Q72 110 86 128 Q90 135 98 145 Z" fill="#2d5a43"/>
          <path d="M102 145 Q138 134 150 98 Q130 108 114 128 Z" fill="#234936"/>
          <path d="M96 144 Q86 112 96 86 Q106 108 104 144 Z" fill="#356e51"/>
          <path d="M84 126 Q56 122 46 84 Q66 94 82 116" fill="none" stroke="#458564" stroke-width="2" stroke-linecap="round"/>
          <!-- Huge luminous moon bloom -->
          <g transform="translate(100,72)">
            ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((ang, i) => `
              <ellipse rx="${i % 2 ? 9 : 11}" ry="${i % 2 ? 36 : 42}" transform="rotate(${ang}) translate(0,-20)" fill="url(#pet_${id})" opacity="0.88" stroke="#bae6fd" stroke-width="0.6"/>
            `).join('')}
            ${[18, 63, 108, 153, 198, 243, 288, 333].map((ang) => `
              <ellipse rx="7" ry="26" transform="rotate(${ang}) translate(0,-14)" fill="#ffffff" opacity="0.96"/>
            `).join('')}
            <circle r="13" fill="#fef3c7"/>
            <circle r="7" fill="#fde047"/>
            ${[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => `
              <line x1="0" y1="0" x2="0" y2="-17" transform="rotate(${ang})" stroke="#f59e0b" stroke-width="1.3"/>
              <circle cx="0" cy="-18" r="1.8" transform="rotate(${ang})" fill="#ffffff"/>
            `).join('')}
          </g>
          <!-- Crescent moon motif -->
          <path d="M148 30 A14 14 0 1 0 158 52 A11 11 0 1 1 148 30 Z" fill="#fef08a" opacity="0.85"/>
          ${sparkles('#fef9c3', [[44, 48, 0.9], [156, 78, 0.7], [70, 32, 0.55], [134, 40, 0.65], [56, 86, 0.5]])}
        `;

      case 'lotus': // 天空莲 (UR)
        return `
          <defs>
            <linearGradient id="lot_${id}" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#f9a8d4"/>
              <stop offset="55%" stop-color="#fff1f2"/>
              <stop offset="100%" stop-color="#93c5fd"/>
            </linearGradient>
            <radialGradient id="glow_${id}" cx="50%" cy="46%" r="44%">
              <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="76" r="54" fill="url(#glow_${id})"/>
          <!-- Floating lily pads -->
          <path d="M62 138 Q48 122 72 114 Q96 118 92 136 L78 130 Z" fill="#3f7d63"/>
          <path d="M108 138 Q104 118 132 116 Q152 124 138 140 L122 132 Z" fill="#2f664f"/>
          <!-- Stems -->
          <path d="M100 146 Q96 116 100 84" stroke="#458b6f" stroke-width="5" fill="none"/>
          <path d="M88 146 Q74 128 66 106" stroke="#3c7d62" stroke-width="3.2" fill="none"/>
          <!-- Side bud -->
          <g transform="translate(65,102) rotate(-20)">
            <path d="M0 6 Q-9 -8 0 -22 Q9 -8 0 6 Z" fill="url(#lot_${id})" stroke="#e2e8f0" stroke-width="0.6"/>
          </g>
          <!-- Main lotus petals -->
          <g transform="translate(100,88)">
            ${[-62, -38, -16, 16, 38, 62].map((ang) => `
              <path d="M0 10 Q-16 -14 0 -46 Q16 -14 0 10 Z" transform="rotate(${ang})" fill="url(#lot_${id})" stroke="#ffffff" stroke-width="0.8" opacity="0.9"/>
            `).join('')}
            ${[-42, -18, 0, 18, 42].map((ang) => `
              <path d="M0 10 Q-13 -12 0 -38 Q13 -12 0 10 Z" transform="rotate(${ang})" fill="#ffffff" opacity="0.88" stroke="#f9a8d4" stroke-width="0.6"/>
            `).join('')}
            <ellipse cx="0" cy="-6" rx="12" ry="7" fill="#fcd34d"/>
            <ellipse cx="0" cy="-8" rx="9" ry="4" fill="#f59e0b"/>
            <circle cx="-4" cy="-8" r="1.2" fill="#78350f"/>
            <circle cx="0" cy="-9" r="1.2" fill="#78350f"/>
            <circle cx="4" cy="-8" r="1.2" fill="#78350f"/>
          </g>
          ${sparkles('#e0f2fe', [[50, 50, 0.8], [150, 54, 0.85], [100, 26, 0.75], [136, 98, 0.5]])}
        `;

      case 'jadefern': // 翡翠琉璃蕨 (UR)
        return `
          <defs>
            <linearGradient id="fern_${id}" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#065f46"/>
              <stop offset="55%" stop-color="#10b981"/>
              <stop offset="100%" stop-color="#a7f3d0"/>
            </linearGradient>
            <radialGradient id="fglow_${id}" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stop-color="#6ee7b7" stop-opacity="0.62"/>
              <stop offset="100%" stop-color="#6ee7b7" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="82" r="56" fill="url(#fglow_${id})"/>
          ${[
            { d: 'M98 146 Q74 114 44 82', leafAng: -44, count: 6, scale: 0.9 },
            { d: 'M100 146 Q84 96 68 42', leafAng: -18, count: 7, scale: 1.0 },
            { d: 'M100 146 Q100 94 100 32', leafAng: 0, count: 8, scale: 1.05 },
            { d: 'M100 146 Q118 96 134 44', leafAng: 18, count: 7, scale: 1.0 },
            { d: 'M102 146 Q130 112 158 84', leafAng: 44, count: 6, scale: 0.9 }
          ].map((frond) => {
            let leaves = '';
            for (let i = 1; i <= frond.count; i++) {
              const t = i / (frond.count + 0.5);
              const px = 100 + Math.sin(frond.leafAng * Math.PI / 180) * t * 102;
              const py = 142 - Math.cos(frond.leafAng * Math.PI / 180) * t * 104;
              const sz = (1 - t * 0.45) * 14 * frond.scale;
              leaves += `
                <ellipse cx="${px - sz * 0.68}" cy="${py}" rx="${sz * 0.72}" ry="${sz * 0.36}" transform="rotate(${frond.leafAng - 28} ${px} ${py})" fill="url(#fern_${id})" stroke="#d1fae5" stroke-width="0.5"/>
                <ellipse cx="${px + sz * 0.68}" cy="${py}" rx="${sz * 0.72}" ry="${sz * 0.36}" transform="rotate(${frond.leafAng + 28} ${px} ${py})" fill="url(#fern_${id})" stroke="#d1fae5" stroke-width="0.5"/>
              `;
            }
            return `<path d="${frond.d}" stroke="#3b2f24" stroke-width="2.2" fill="none" stroke-linecap="round"/>${leaves}`;
          }).join('')}
          ${sparkles('#fef08a', [[52, 60, 0.7], [148, 62, 0.75], [100, 26, 0.85], [76, 86, 0.5], [128, 92, 0.55]])}
        `;

      case 'ghost_orchid': // 幽灵兰 (SSR)
        return `
          <defs>
            <radialGradient id="og_${id}" cx="50%" cy="44%" r="42%">
              <stop offset="0%" stop-color="#e9d5ff" stop-opacity="0.72"/>
              <stop offset="100%" stop-color="#e9d5ff" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="74" r="50" fill="url(#og_${id})"/>
          <!-- Silvery aerial roots -->
          <path d="M98 144 Q82 128 88 106 Q96 124 102 144" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
          <path d="M104 144 Q122 126 116 102 Q108 122 100 144" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M100 142 Q72 136 68 118" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M102 142 Q128 136 138 120" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Driftwood bark mount -->
          <path d="M94 148 Q90 108 98 76 Q106 108 108 148 Z" fill="#5c4c57"/>
          <!-- Ethereal white ghost blooms -->
          ${[[96, 68, 1.05, 0], [126, 86, 0.72, 18], [72, 88, 0.68, -16]].map(([x, y, s, rot]) => `
            <g transform="translate(${x},${y}) scale(${s}) rotate(${rot})">
              <path d="M0 0 Q-16 -26 -24 -4 Q-12 0 0 0 Z" fill="#f8fafc" stroke="#d8b4fe" stroke-width="0.7"/>
              <path d="M0 0 Q16 -26 24 -4 Q12 0 0 0 Z" fill="#f8fafc" stroke="#d8b4fe" stroke-width="0.7"/>
              <path d="M0 0 Q-8 -28 0 -30 Q8 -28 0 0 Z" fill="#ffffff"/>
              <!-- Twin trailing orchid tails -->
              <path d="M-3 2 Q-12 18 -18 32 Q-6 18 0 6 Q6 18 18 32 Q12 18 3 2 Z" fill="#f1f5f9" stroke="#c4b5fd" stroke-width="0.7"/>
              <circle cx="0" cy="-2" r="4" fill="#a7f3d0"/>
            </g>
          `).join('')}
          ${sparkles('#f3e8ff', [[62, 50, 0.75], [140, 56, 0.7], [100, 30, 0.6]])}
        `;

      case 'flytrap': // 荧蓝捕蝇草 (SSR)
        return `
          <defs>
            <linearGradient id="trap_${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="55%" stop-color="#6366f1"/>
              <stop offset="100%" stop-color="#a855f7"/>
            </linearGradient>
            <radialGradient id="bglow_${id}" cx="50%" cy="46%" r="44%">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="82" r="52" fill="url(#bglow_${id})"/>
          <!-- Stems -->
          <path d="M98 145 Q74 126 56 96" stroke="#2f6f55" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path d="M100 145 Q96 106 96 64" stroke="#368062" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path d="M102 145 Q128 124 144 92" stroke="#29614a" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path d="M96 144 Q82 134 74 124" stroke="#3f8f6f" stroke-width="6" fill="none" stroke-linecap="round"/>
          ${[
            [56, 94, -36, 0.92],
            [97, 60, 4, 1.1],
            [144, 90, 38, 0.9]
          ].map(([x, y, rot, s]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M-20 4 Q0 -26 20 4 Z" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1"/>
              <path d="M-19 3 Q0 -18 19 3 Q0 16 -19 3 Z" fill="url(#trap_${id})" opacity="0.95"/>
              <path d="M-16 0 L-13 -9 L-10 -1 L-6 -11 L-2 -1 L2 -11 L6 -1 L10 -10 L14 -1 L17 -7" stroke="#e0f2fe" stroke-width="1.8" fill="none" stroke-linecap="round"/>
              <circle cx="-5" cy="2" r="1.2" fill="#e0f2fe"/>
              <circle cx="5" cy="2" r="1.2" fill="#e0f2fe"/>
            </g>
          `).join('')}
          ${sparkles('#7dd3fc', [[68, 48, 0.7], [136, 52, 0.7], [100, 30, 0.55]])}
        `;

      case 'babysbreath': // 星屑满天星 (SSR)
        return `
          <defs>
            <radialGradient id="bbg_${id}" cx="50%" cy="44%" r="46%">
              <stop offset="0%" stop-color="#f3e8ff" stop-opacity="0.72"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="72" r="56" fill="url(#bbg_${id})"/>
          <!-- Delicate branching stems -->
          <g stroke="#4d7c60" stroke-width="1.8" fill="none" stroke-linecap="round">
            <path d="M100 146 Q98 112 100 60"/>
            <path d="M99 124 Q74 102 58 78"/>
            <path d="M101 122 Q126 102 142 78"/>
            <path d="M99 102 Q78 82 70 54"/>
            <path d="M101 100 Q122 80 132 52"/>
            <path d="M100 84 Q88 64 84 42"/>
            <path d="M100 84 Q112 64 118 42"/>
            <path d="M74 96 Q58 92 48 88"/>
            <path d="M126 96 Q142 92 152 88"/>
          </g>
          <!-- Cloud of tiny starry pearls -->
          ${[
            [100, 44, 6.5, '#ffffff'], [84, 46, 5.5, '#f3e8ff'], [118, 46, 5.5, '#e0f2fe'],
            [70, 56, 6, '#ffffff'], [132, 56, 6, '#e9d5ff'], [94, 58, 5, '#e0f2fe'],
            [108, 60, 5.5, '#ffffff'], [58, 76, 6, '#ffffff'], [142, 76, 5.5, '#e0f2fe'],
            [78, 74, 5.5, '#e9d5ff'], [122, 72, 5.5, '#ffffff'], [100, 74, 6, '#fef9c3'],
            [68, 92, 5, '#e0f2fe'], [134, 92, 5, '#f3e8ff'], [86, 90, 5, '#ffffff'],
            [114, 90, 5, '#ffffff'], [48, 88, 4.8, '#e9d5ff'], [152, 88, 4.8, '#ffffff'],
            [60, 62, 4, '#ffffff'], [140, 64, 4, '#bae6fd'], [102, 34, 4.6, '#fef08a']
          ].map(([x, y, r, col]) => `
            <circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="rgba(167,139,250,0.28)" stroke-width="0.6"/>
            <circle cx="${x}" cy="${y}" r="${r * 0.28}" fill="#fde68a"/>
          `).join('')}
          ${sparkles('#fef9c3', [[46, 48, 0.7], [156, 50, 0.65], [100, 22, 0.75]])}
        `;

      case 'witchhazel': // 金缕梅之冬 (SSR)
        return `
          <!-- Twisted winter branches -->
          <path d="M100 146 Q94 114 78 78 Q70 58 60 44" stroke="#5c4033" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M98 146 Q108 112 126 78 Q138 56 146 42" stroke="#4f362b" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          <path d="M88 106 Q106 86 104 42" stroke="#5c4033" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M78 78 Q58 76 46 72" stroke="#5c4033" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M126 78 Q144 74 156 68" stroke="#5c4033" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <!-- Ribbon-like golden flowers -->
          ${[[66, 54], [104, 48], [136, 56], [84, 86], [122, 82], [52, 74], [150, 70]].map(([x, y]) => `
            <g transform="translate(${x},${y})">
              ${[-55, -18, 22, 62, 130, 175].map((ang) => `
                <path d="M0 0 Q4 -10 1 -20 Q-2 -12 0 0 Z" transform="rotate(${ang})" fill="#fbbf24" stroke="#d97706" stroke-width="0.5"/>
              `).join('')}
              <circle r="3.5" fill="#b91c1c"/>
            </g>
          `).join('')}
          <!-- Soft drifting snowflakes -->
          ${[[48, 42, 0.55], [156, 38, 0.6], [88, 28, 0.5], [116, 102, 0.45]].map(([x, y, s]) => `
            <circle cx="${x}" cy="${y}" r="${s * 4.5}" fill="#e0f2fe" opacity="0.9"/>
          `).join('')}
        `;

      case 'bonsai': // 绯樱盆景 (SSR)
        return `
          <!-- Classic gnarled bonsai trunk -->
          <path d="M88 148 Q74 126 96 106 Q116 90 100 68 Q94 58 104 48" stroke="#594132" stroke-width="11" fill="none" stroke-linecap="round"/>
          <path d="M96 106 Q68 102 52 84" stroke="#594132" stroke-width="6.5" fill="none" stroke-linecap="round"/>
          <path d="M104 88 Q132 82 146 66" stroke="#594132" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M98 70 Q76 62 66 52" stroke="#594132" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <!-- Lush sakura flower clouds -->
          ${[
            [106, 46, 22, '#fbcfe8'], [84, 52, 18, '#f9a8d4'], [128, 56, 17, '#fbcfe8'],
            [56, 78, 19, '#f9a8d4'], [74, 80, 15, '#fce7f3'], [142, 68, 18, '#f472b6'],
            [118, 72, 16, '#fbcfe8'], [66, 52, 15, '#fce7f3'], [100, 62, 16, '#f9a8d4']
          ].map(([x, y, r, col]) => `
            <circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="0.92"/>
          `).join('')}
          <!-- Accent blossoms -->
          ${[[96, 42], [116, 48], [58, 72], [140, 64], [80, 76], [112, 66], [68, 50]].map(([x, y]) => `
            <g transform="translate(${x},${y})">
              <circle r="5" fill="#fff1f2"/>
              <circle r="1.8" fill="#e11d48"/>
            </g>
          `).join('')}
          <!-- Falling petals -->
          <ellipse cx="44" cy="112" rx="4" ry="2.2" transform="rotate(35 44 112)" fill="#f9a8d4"/>
          <ellipse cx="152" cy="108" rx="4.2" ry="2.2" transform="rotate(-28 152 108)" fill="#fbcfe8"/>
          <ellipse cx="128" cy="126" rx="3.5" ry="2" transform="rotate(18 128 126)" fill="#f9a8d4"/>
        `;

      case 'plumbago': // 蓝雪花 (SR)
        return `
          <g stroke="#3d6b41" stroke-width="2.6" fill="none" stroke-linecap="round">
            <path d="M100 146 Q92 108 76 74"/>
            <path d="M100 146 Q102 106 102 58"/>
            <path d="M100 146 Q116 112 132 76"/>
          </g>
          ${[[88, 120, -35], [112, 122, 35], [76, 102, -48], [124, 104, 48], [94, 96, -20], [108, 92, 22]].map(([x, y, ang]) => `
            <ellipse cx="${x}" cy="${y}" rx="12" ry="6" transform="rotate(${ang} ${x} ${y})" fill="#4d7c4f"/>
          `).join('')}
          ${[[74, 72], [102, 54], [132, 74]].map(([cx, cy]) => `
            <g transform="translate(${cx},${cy})">
              ${[0, 55, 110, 165, 220, 275, 320].map((a) => `
                <g transform="rotate(${a}) translate(0,-12)">
                  ${[0, 72, 144, 216, 288].map((pa) => `
                    <ellipse rx="3.6" ry="7.2" transform="rotate(${pa}) translate(0,-5)" fill="#7dd3fc" stroke="#bae6fd" stroke-width="0.5"/>
                  `).join('')}
                  <circle r="2" fill="#0369a1"/>
                </g>
              `).join('')}
              <circle r="4" fill="#e0f2fe"/>
            </g>
          `).join('')}
        `;

      case 'monstera': // 龟背竹 (SR)
        return `
          <g stroke="#2a543c" stroke-width="4.5" fill="none" stroke-linecap="round">
            <path d="M98 146 Q82 114 66 86"/>
            <path d="M100 146 Q100 106 102 68"/>
            <path d="M102 146 Q124 118 136 96"/>
          </g>
          <!-- Iconic fenestrated Monstera leaves -->
          ${[
            [62, 82, -26, 0.85, '#2f704c'],
            [138, 92, 28, 0.8, '#286142'],
            [102, 62, 0, 1.15, '#3b8c5e']
          ].map(([x, y, rot, s, col]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M0 32 C-28 24 -34 -8 -16 -24 C-6 -32 0 -28 0 -20 C0 -28 6 -32 16 -24 C34 -8 28 24 0 32 Z" fill="${col}"/>
              <!-- Fenestration cutouts -->
              <path d="M-24 -6 Q-14 -4 -8 -2" stroke="#f6f1e4" stroke-width="3.6" stroke-linecap="round"/>
              <path d="M-25 8 Q-14 8 -9 10" stroke="#f6f1e4" stroke-width="3.6" stroke-linecap="round"/>
              <path d="M24 -6 Q14 -4 8 -2" stroke="#f6f1e4" stroke-width="3.6" stroke-linecap="round"/>
              <path d="M25 8 Q14 8 9 10" stroke="#f6f1e4" stroke-width="3.6" stroke-linecap="round"/>
              <path d="M0 -18 L0 28" stroke="#62b585" stroke-width="1.6"/>
            </g>
          `).join('')}
        `;

      case 'eucalyptus': // 银叶尤加利 (SR)
        return `
          <g stroke="#6f7e72" stroke-width="2.4" fill="none" stroke-linecap="round">
            <path d="M98 146 Q80 108 66 56"/>
            <path d="M100 146 Q102 96 104 38"/>
            <path d="M102 146 Q124 112 138 62"/>
          </g>
          ${[
            [68, 114], [84, 108], [62, 92], [80, 88], [58, 70], [76, 68], [64, 52],
            [92, 112], [112, 110], [92, 88], [114, 86], [94, 64], [114, 62], [104, 42],
            [118, 118], [134, 112], [122, 94], [140, 90], [126, 72], [142, 68], [136, 54]
          ].map(([x, y], i) => `
            <circle cx="${x}" cy="${y}" r="${9 + (i % 3) * 1.6}" fill="${i % 2 ? '#8eb3a7' : '#a8c8bd'}" stroke="#d9ece5" stroke-width="0.9"/>
            <circle cx="${x - 2}" cy="${y - 2}" r="${2.5}" fill="rgba(255,255,255,0.28)"/>
          `).join('')}
        `;

      case 'pitcher': // 猪笼草 (SR)
        return `
          <defs>
            <linearGradient id="pit_${id}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#c95b4c"/>
              <stop offset="55%" stop-color="#e39d6b"/>
              <stop offset="100%" stop-color="#9ec068"/>
            </linearGradient>
          </defs>
          <!-- Broad green leaves -->
          <path d="M98 144 Q64 118 48 64 Q80 86 98 144 Z" fill="#3f7344"/>
          <path d="M102 144 Q134 118 152 66 Q120 88 102 144 Z" fill="#2f5e34"/>
          <path d="M100 144 Q88 94 100 38 Q112 94 100 144 Z" fill="#4f8a54"/>
          <!-- Hanging tendrils & colorful pitchers -->
          <path d="M48 64 Q42 82 54 96" stroke="#758f48" stroke-width="2" fill="none"/>
          <path d="M152 66 Q158 84 146 98" stroke="#758f48" stroke-width="2" fill="none"/>
          <path d="M100 44 Q118 62 114 82" stroke="#758f48" stroke-width="2" fill="none"/>
          ${[[56, 98, 0.9, -8], [144, 100, 0.92, 8], [112, 84, 0.78, 4]].map(([x, y, s, rot]) => `
            <g transform="translate(${x},${y}) scale(${s}) rotate(${rot})">
              <path d="M-10 0 Q-14 26 -8 38 Q0 44 8 38 Q14 26 10 0 Z" fill="url(#pit_${id})" stroke="#7d3b32" stroke-width="0.9"/>
              <ellipse cx="0" cy="0" rx="11" ry="4" fill="#993d34" stroke="#f3c69f" stroke-width="1"/>
              <path d="M-9 -2 Q0 -16 11 -5 Q2 -1 -9 -2 Z" fill="#b3493e"/>
            </g>
          `).join('')}
        `;

      case 'lithops': // 虹色生石花 (SR)
        return `
          <!-- Pebbly desert stones cluster -->
          ${[
            [74, 134, 18, 16, '#c89b9d'],
            [126, 134, 17, 15, '#a8b89a'],
            [100, 128, 22, 20, '#d8b4a0'],
            [86, 142, 14, 12, '#b9a6b0'],
            [114, 142, 14, 12, '#c5b89e']
          ].map(([x, y, rx, ry, col]) => `
            <g transform="translate(${x},${y})">
              <ellipse rx="${rx}" ry="${ry}" fill="${col}" stroke="${shade(col, -25)}" stroke-width="1"/>
              <path d="M${-rx * 0.78} -2 Q0 5 ${rx * 0.78} -2" stroke="${shade(col, -40)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
              <ellipse cx="${-rx * 0.25}" cy="${-ry * 0.3}" rx="${rx * 0.3}" ry="${ry * 0.18}" fill="rgba(255,255,255,0.28)"/>
            </g>
          `).join('')}
          <!-- Delicate white daisy-like flowers emerging from clefts -->
          ${[[100, 102, 1.0], [74, 114, 0.65]].map(([x, y, s]) => `
            <g transform="translate(${x},${y}) scale(${s})">
              <line x1="0" y1="22" x2="0" y2="0" stroke="#7c9668" stroke-width="2.4"/>
              ${Array.from({ length: 14 }, (_, i) => i * 25.7).map((a) => `
                <ellipse rx="2.4" ry="13" transform="rotate(${a}) translate(0,-10)" fill="#ffffff" stroke="#f5d0fe" stroke-width="0.4"/>
              `).join('')}
              <circle r="5" fill="#facc15"/>
            </g>
          `).join('')}
        `;

      case 'lily_valley': // 铃兰 (SR)
        return `
          <!-- Broad emerald arching leaves -->
          <path d="M98 146 Q52 126 56 54 Q88 88 98 146 Z" fill="#3a7a4f"/>
          <path d="M102 146 Q148 122 142 56 Q112 88 102 146 Z" fill="#2f6642"/>
          <path d="M100 146 Q78 92 94 42 Q112 90 100 146 Z" fill="#4c9663"/>
          <!-- Graceful arching flower stalks -->
          <path d="M98 142 Q80 80 58 66" stroke="#6aa876" stroke-width="2.2" fill="none"/>
          <path d="M102 142 Q122 82 146 68" stroke="#6aa876" stroke-width="2.2" fill="none"/>
          <!-- Nodding pearl-white bells -->
          ${[
            [78, 86], [68, 76], [58, 69],
            [122, 88], [134, 78], [146, 71]
          ].map(([x, y]) => `
            <g transform="translate(${x},${y})">
              <path d="M-7 10 Q-7 -2 0 -2 Q7 -2 7 10 Q4 12 0 9 Q-4 12 -7 10 Z" fill="#fffdf7" stroke="#d9e8dc" stroke-width="0.8"/>
              <circle cx="0" cy="8" r="1.5" fill="#fef08a"/>
            </g>
          `).join('')}
        `;

      case 'lavender': // 薰衣草 (R)
        return `
          ${[-34, -18, -4, 10, 24, 38].map((ang, i) => {
            const h = 88 + (i % 2) * 14;
            return `
              <g transform="translate(100,145) rotate(${ang * 0.7})">
                <line x1="0" y1="0" x2="0" y2="${-h}" stroke="#6f8f72" stroke-width="2.4"/>
                <ellipse cx="-6" cy="-34" rx="8" ry="2.4" transform="rotate(-35 -6 -34)" fill="#789c7b"/>
                <ellipse cx="6" cy="-26" rx="8" ry="2.4" transform="rotate(35 6 -26)" fill="#789c7b"/>
                ${[0, 1, 2, 3, 4].map((j) => `
                  <ellipse cx="-3" cy="${-h + j * 9}" rx="4.2" ry="3.2" fill="${j % 2 ? '#8b6ec7' : '#a78bfa'}"/>
                  <ellipse cx="3" cy="${-h + j * 9 + 3}" rx="4.2" ry="3.2" fill="${j % 2 ? '#c4b5fd' : '#7c5db8'}"/>
                `).join('')}
              </g>
            `;
          }).join('')}
        `;

      case 'rosemary': // 迷迭香 (R)
        return `
          ${[-24, -4, 16, 30].map((ang, idx) => {
            const h = idx === 1 ? 98 : 82;
            let needles = '';
            for (let y = -18; y >= -h; y -= 8) {
              needles += `
                <line x1="0" y1="${y}" x2="-13" y2="${y - 10}" stroke="#4d7c5f" stroke-width="2.8" stroke-linecap="round"/>
                <line x1="0" y1="${y}" x2="13" y2="${y - 10}" stroke="#5f9473" stroke-width="2.8" stroke-linecap="round"/>
              `;
            }
            return `
              <g transform="translate(100,145) rotate(${ang * 0.72})">
                <line x1="0" y1="0" x2="0" y2="${-h}" stroke="#785a46" stroke-width="3.2" stroke-linecap="round"/>
                ${needles}
                <circle cx="-4" cy="${-h + 8}" r="3.5" fill="#93c5fd"/>
                <circle cx="5" cy="${-h + 16}" r="3" fill="#bfdbfe"/>
              </g>
            `;
          }).join('')}
        `;

      case 'hydrangea': // 绣球花 (R)
        return `
          <!-- Big toothed green leaves -->
          <path d="M98 142 Q64 134 52 104 Q78 100 96 126 Z" fill="#3f7348"/>
          <path d="M102 142 Q136 134 148 104 Q122 100 104 126 Z" fill="#35633d"/>
          <path d="M100 142 Q100 112 100 84" stroke="#457d4f" stroke-width="4" fill="none"/>
          <!-- Lush pastel puff ball of florets -->
          <circle cx="100" cy="82" r="36" fill="#7c9fd4" opacity="0.4"/>
          ${[
            [100, 62, '#a8d8ea'], [82, 68, '#86a8e7'], [118, 68, '#c8a2e8'],
            [70, 86, '#a8d8ea'], [92, 82, '#c8a2e8'], [112, 82, '#86a8e7'],
            [130, 86, '#a8d8ea'], [80, 100, '#c8a2e8'], [102, 100, '#9bc4ed'],
            [120, 100, '#86a8e7'], [100, 48, '#b8d8f8']
          ].map(([x, y, col]) => `
            <g transform="translate(${x},${y})">
              <circle cx="-6" cy="0" r="7" fill="${col}"/>
              <circle cx="6" cy="0" r="7" fill="${col}"/>
              <circle cx="0" cy="-6" r="7" fill="${shade(col, 10)}"/>
              <circle cx="0" cy="6" r="7" fill="${shade(col, -8)}"/>
              <circle r="2.2" fill="#f8fafc"/>
            </g>
          `).join('')}
        `;

      case 'fiddlefig': // 琴叶榕 (R)
        return `
          <line x1="100" y1="146" x2="100" y2="62" stroke="#6f513b" stroke-width="5.5" stroke-linecap="round"/>
          ${[
            [76, 114, -44, 0.85, '#2f6b3f'],
            [124, 106, 42, 0.88, '#387d4a'],
            [78, 82, -26, 0.92, '#3d8a51'],
            [122, 76, 26, 0.9, '#2e693d'],
            [100, 56, 0, 1.0, '#44995a']
          ].map(([x, y, rot, s, col]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M0 24 C-14 20 -16 4 -10 -4 C-18 -14 -14 -30 0 -32 C14 -30 18 -14 10 -4 C16 4 14 20 0 24 Z" fill="${col}" stroke="#204a2b" stroke-width="0.9"/>
              <path d="M0 -28 L0 22" stroke="#76be86" stroke-width="1.4"/>
              <path d="M0 -14 L-9 -20 M0 -14 L9 -20 M0 4 L-10 -2 M0 4 L10 -2" stroke="#76be86" stroke-width="0.9" opacity="0.7"/>
            </g>
          `).join('')}
        `;

      case 'ginkgo': // 银杏小苗 (R)
        return `
          <path d="M100 146 Q98 106 100 54" stroke="#6e563f" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M100 112 Q78 102 68 88" stroke="#6e563f" stroke-width="2.4" fill="none"/>
          <path d="M100 98 Q124 88 134 74" stroke="#6e563f" stroke-width="2.4" fill="none"/>
          ${[
            [68, 84, -32, 0.95, '#eab308'],
            [134, 72, 34, 0.95, '#facc15'],
            [82, 64, -18, 1.0, '#f59e0b'],
            [118, 56, 20, 0.95, '#eab308'],
            [100, 44, 0, 1.08, '#facc15']
          ].map(([x, y, rot, s, col]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M0 10 L-22 -14 Q-12 -28 0 -16 Q12 -28 22 -14 Z" fill="${col}" stroke="#ca8a04" stroke-width="0.8"/>
              <path d="M0 6 L-10 -14 M0 6 L0 -12 M0 6 L10 -14" stroke="#fef08a" stroke-width="1" opacity="0.65"/>
            </g>
          `).join('')}
          <path d="M46 130 L34 118 Q40 110 46 116 Q52 110 58 118 Z" fill="#facc15" opacity="0.8"/>
        `;

      case 'coingrass': // 铜钱草 (N)
        return `
          ${[
            [62, 108, 15], [76, 86, 17], [96, 72, 18], [116, 82, 16],
            [136, 104, 15], [84, 114, 14], [114, 116, 15], [100, 98, 16]
          ].map(([x, y, r], i) => `
            <line x1="100" y1="146" x2="${x}" y2="${y}" stroke="#3b7a3e" stroke-width="2.6"/>
            <circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#4e9a51' : '#63b566'}" stroke="#2f6632" stroke-width="0.9"/>
            <circle cx="${x}" cy="${y}" r="2.2" fill="#d9f2d0"/>
            ${[0, 60, 120, 180, 240, 300].map((a) => `
              <line x1="${x}" y1="${y}" x2="${x + Math.cos(a * Math.PI / 180) * (r - 3)}" y2="${y + Math.sin(a * Math.PI / 180) * (r - 3)}" stroke="#8cd184" stroke-width="0.8" opacity="0.65"/>
            `).join('')}
          `).join('')}
        `;

      case 'bearpaw': // 熊童子 (N)
        return `
          <line x1="100" y1="146" x2="100" y2="88" stroke="#7c9668" stroke-width="6" stroke-linecap="round"/>
          ${[
            [74, 122, -55, 0.9], [126, 122, 55, 0.9],
            [76, 94, -36, 1.0], [124, 94, 36, 1.0],
            [92, 68, -14, 1.0], [108, 68, 14, 1.0]
          ].map(([x, y, rot, s]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M-12 18 Q-18 0 -12 -14 L-8 -18 L-4 -13 L0 -20 L4 -13 L8 -18 L12 -14 Q18 0 12 18 Z" fill="#95bd88" stroke="#6f9464" stroke-width="0.8"/>
              <circle cx="-8" cy="-17" r="2.3" fill="#c45c4b"/>
              <circle cx="0" cy="-19" r="2.5" fill="#c45c4b"/>
              <circle cx="8" cy="-17" r="2.3" fill="#c45c4b"/>
            </g>
          `).join('')}
        `;

      case 'pothos': // 绿萝 (N)
        return `
          <path d="M92 142 Q64 134 52 162" stroke="#2e6b32" stroke-width="3" fill="none"/>
          <path d="M108 142 Q136 132 146 164" stroke="#2e6b32" stroke-width="3" fill="none"/>
          ${[
            [78, 120, -28, 0.9], [118, 118, 28, 0.92], [100, 96, 0, 1.02],
            [62, 138, -68, 0.85], [138, 136, 68, 0.86], [52, 160, -10, 0.72],
            [146, 162, 14, 0.72], [86, 86, -24, 0.8], [114, 88, 24, 0.8]
          ].map(([x, y, rot, s]) => `
            <g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">
              <path d="M0 16 C-18 6 -18 -14 0 -18 C18 -14 18 6 0 16 Z" fill="#3d8b40"/>
              <path d="M-4 -8 Q-10 -2 -4 4 Z" fill="#dce775" opacity="0.72"/>
              <path d="M3 -2 Q8 4 4 10 Z" fill="#dce775" opacity="0.62"/>
              <path d="M0 -16 L0 14" stroke="#85cc78" stroke-width="1"/>
            </g>
          `).join('')}
        `;

      case 'clover': // 三叶草 (N)
        return `
          ${[
            [70, 108, 0.95, -14], [100, 86, 1.12, 0], [130, 110, 0.92, 16], [84, 122, 0.75, -8]
          ].map(([x, y, s, rot]) => `
            <line x1="100" y1="146" x2="${x}" y2="${y}" stroke="#39854a" stroke-width="2.6"/>
            <g transform="translate(${x},${y}) scale(${s}) rotate(${rot})">
              ${[0, 120, 240].map((a) => `
                <path d="M0 0 C-12 -4 -14 -20 0 -16 C14 -20 12 -4 0 0 Z" transform="rotate(${a})" fill="#4ca65f" stroke="#2f703c" stroke-width="0.6"/>
                <path d="M-5 -8 Q0 -11 5 -8" transform="rotate(${a})" stroke="#c8ead0" stroke-width="1.3" fill="none" opacity="0.8"/>
              `).join('')}
            </g>
          `).join('')}
          <!-- Little white clover puff flower -->
          <line x1="100" y1="146" x2="122" y2="70" stroke="#3f8f50" stroke-width="2.2"/>
          <circle cx="122" cy="68" r="10" fill="#fffdf7" stroke="#e2e8df" stroke-width="0.8"/>
          <circle cx="122" cy="68" r="4" fill="#fde68a" opacity="0.5"/>
        `;

      case 'daisy': // 雏菊 (N)
        return `
          <path d="M98 144 Q64 134 58 106 Q80 112 96 138 Z" fill="#4c8c4a"/>
          <path d="M102 144 Q136 134 142 106 Q120 112 104 138 Z" fill="#3f783d"/>
          ${[
            [70, 86, 0.85, -16],
            [102, 64, 1.1, 0],
            [132, 90, 0.82, 18]
          ].map(([x, y, s, rot]) => `
            <path d="M100 146 Q${(100 + x) / 2} 118 ${x} ${y}" stroke="#4c8c4a" stroke-width="3.2" fill="none"/>
            <g transform="translate(${x},${y}) scale(${s}) rotate(${rot})">
              ${Array.from({ length: 12 }, (_, i) => i * 30).map((a) => `
                <ellipse rx="4.2" ry="15" transform="rotate(${a}) translate(0,-12)" fill="#ffffff" stroke="#e6e2d3" stroke-width="0.6"/>
              `).join('')}
              <circle r="8.5" fill="#facc15"/>
              <circle r="6.2" fill="#eab308" opacity="0.55"/>
            </g>
          `).join('')}
        `;

      default:
        return `<circle cx="100" cy="96" r="28" fill="#4c8c4a"/>`;
    }
  }

  function getPotStyle(plant) {
    if (plant.svgType === 'lotus') return 'bowl';
    if (plant.svgType === 'bonsai') return 'bonsai';
    if (plant.rarity === 'UR' || plant.rarity === 'SSR') return 'elegant';
    return 'classic';
  }

  function renderPlantSVG(plant, opts = {}) {
    if (!plant) return '';
    const id = uid('pl');
    const className = opts.className || 'plant-svg';
    const silhouette = !!opts.silhouette;
    const potStyle = getPotStyle(plant);

    return `
      <svg class="${className} ${silhouette ? 'plant-silhouette' : ''}" viewBox="0 0 200 196" xmlns="http://www.w3.org/2000/svg" aria-label="${plant.name}">
        <g class="plant-sway-group">
          ${drawPlantBody(plant, id)}
        </g>
        ${drawPot(plant, id, potStyle)}
      </svg>
    `;
  }

  function renderSeedPodSVG(rarityColor = '#7cb585') {
    const id = uid('seed');
    return `
      <svg class="seed-pod-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="sg_${id}" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stop-color="${rarityColor}" stop-opacity="0.9"/>
            <stop offset="55%" stop-color="${rarityColor}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${rarityColor}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="100" cy="98" r="82" fill="url(#sg_${id})"/>
        <circle cx="100" cy="98" r="56" fill="none" stroke="${rarityColor}" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.7"/>
        <!-- Glowing mystery seed -->
        <g transform="translate(100,98)">
          <path d="M0 -42 C24 -22 30 16 0 42 C-30 16 -24 -22 0 -42 Z" fill="#fffdf6" stroke="${rarityColor}" stroke-width="3"/>
          <path d="M0 -28 C14 -14 16 10 0 28 C-16 10 -14 -14 0 -28 Z" fill="${rarityColor}" opacity="0.35"/>
          <path d="M0 -18 L0 16 M0 -4 L-9 -12 M0 -4 L9 -12" stroke="${rarityColor}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  return {
    renderPlantSVG,
    renderSeedPodSVG
  };
})();
