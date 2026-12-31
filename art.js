// 森屿花契 · 官方插画渲染器 + 塔罗装饰组件 + 极简线性 SVG 图标库

window.BotanicalArt = (function () {
  const ICONS = {
    cards: `<svg viewBox="0 0 24 24" class="ui-ico"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7l1.5 3 3 1.5-3 1.5L12 16l-1.5-3-3-1.5 3-1.5z"/></svg>`,
    chess: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M4 18h16M6 18l1-6-2-4 4 2 3-5 3 5 4-2-2 4 1 6"/></svg>`,
    house: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M4 12a8 8 0 0 1 16 0v8H4z"/><path d="M12 4v16M4 12h16"/></svg>`,
    book: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>`,
    shop: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M12 3l2.2 5.2L19.5 10l-4.2 3.8L16.5 19 12 16l-4.5 3 1.2-5.2L4.5 10l5.3-1.8z"/></svg>`,
    drop: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M12 3s6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M12 3l1.9 5.9L20 11l-6.1 2.1L12 19l-1.9-5.9L4 11l6.1-2.1z"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" class="ui-ico"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`,
    leaf: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M19 5c-9 0-14 5-14 14 9 0 14-5 14-14z"/><path d="M5 19c4-4 7-7 11-11"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8z"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M21 9l-6 6M15 9l6 6"/></svg>`,
    reset: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" class="ui-ico"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`
  };

  function icon(name) {
    return ICONS[name] || ICONS.sparkle;
  }

  function brandMark() {
    return `
      <svg viewBox="0 0 44 44" class="brand-svg" aria-hidden="true">
        <circle cx="22" cy="22" r="20" fill="none" stroke="#e8c987" stroke-width="1.2" opacity="0.85"/>
        <circle cx="22" cy="22" r="16" fill="none" stroke="#e8c987" stroke-width="0.9" stroke-dasharray="2.5 3.5" opacity="0.55"/>
        <path d="M22 33V15" stroke="#e8c987" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M22 15C18 11 19 8 22 7c3 1 4 4 0 8z" fill="#f8e8bf" opacity="0.95"/>
        <path d="M22 25c-5-1-8-4-7-8 4 0 7 3 7 8z" fill="#83b99a" opacity="0.92"/>
        <path d="M22 23c5-1 8-4 7-8-4 0-7 3-7 8z" fill="#83b99a" opacity="0.8"/>
        <circle cx="22" cy="33" r="1.7" fill="#e8c987"/>
      </svg>
    `;
  }

  // Render official botanical illustration image
  function renderPlantArt(plant, opts = {}) {
    if (!plant) return '';
    const cls = opts.className || 'plant-artwork-img';
    const locked = opts.locked || opts.silhouette;
    const alt = locked ? '未收录植物' : plant.name;
    return `<img src="${plant.image}" alt="${alt}" class="${cls} ${locked ? 'is-locked' : ''}" loading="lazy" draggable="false" />`;
  }

  // Backward-compatible alias
  function renderPlantSVG(plant, opts = {}) {
    return renderPlantArt(plant, opts);
  }

  // Ornate Art Nouveau Botanical Tarot Filigree Frame (rarity-tiered precision linework)
  function renderCardFiligreeSVG(plant, locked) {
    const r = locked ? 'N' : plant.rarity;
    const stroke =
      r === 'UR'  ? '#a6f7e8' :
      r === 'SSR' ? '#f5cf78' :
      r === 'SR'  ? '#d2b0f6' :
      r === 'R'   ? '#9cd0ee' :
                    '#a9cbb8';
    const accent =
      r === 'UR'  ? '#ffe394' :
      r === 'SSR' ? '#fff2c2' :
      r === 'SR'  ? '#f0dcff' :
      r === 'R'   ? '#d9f0ff' :
                    '#dfeee4';
    const isHigh = r === 'SSR' || r === 'UR';
    const isUR = r === 'UR';
    const isSR = r === 'SR';

    return `
      <svg viewBox="0 0 300 400" preserveAspectRatio="none" class="card-filigree-svg rarity-${r}" aria-hidden="true">
        <!-- Ultra-fine outer & inner tarot hairlines -->
        <rect x="6.5" y="6.5" width="287" height="387" rx="11" fill="none" stroke="${stroke}" stroke-width="${isHigh ? '1.05' : '0.8'}" opacity="${isHigh ? '0.68' : '0.42'}"/>
        <rect x="11.5" y="11.5" width="277" height="377" rx="8" fill="none" stroke="${stroke}" stroke-width="0.6" stroke-dasharray="${isUR ? '4 3' : isHigh ? '5 4' : '2 5'}" opacity="${isHigh ? '0.48' : '0.26'}"/>

        <!-- Upper cathedral / celestial botanical arch framing the plant -->
        <path d="M16 112 L16 56 Q16 18 54 18 L246 18 Q284 18 284 56 L284 112" fill="none" stroke="${accent}" stroke-width="${isHigh ? '0.9' : '0.65'}" opacity="${isHigh ? '0.52' : '0.28'}"/>
        ${isHigh || isSR ? `
          <path d="M32 42 Q150 6 268 42" fill="none" stroke="${accent}" stroke-width="0.8" opacity="${isUR ? '0.66' : '0.44'}"/>
          <circle cx="150" cy="21" r="2.2" fill="${accent}" opacity="0.88"/>
          <circle cx="136" cy="23.5" r="1.1" fill="${stroke}" opacity="0.72"/>
          <circle cx="164" cy="23.5" r="1.1" fill="${stroke}" opacity="0.72"/>
        ` : ''}

        <!-- Art Nouveau botanical corner vine flourishes -->
        <g fill="none" stroke="${accent}" stroke-width="${isHigh ? '1.1' : '0.85'}" stroke-linecap="round" opacity="${isHigh ? '0.82' : '0.5'}">
          <!-- Top-Left -->
          <path d="M12 34 L12 16 Q12 12 16 12 L34 12"/>
          <path d="M15 26 C18 19 21 17 28 15"/>
          <circle cx="16" cy="16" r="1.4" fill="${accent}" stroke="none"/>
          <!-- Top-Right -->
          <path d="M288 34 L288 16 Q288 12 284 12 L266 12"/>
          <path d="M285 26 C282 19 279 17 272 15"/>
          <circle cx="284" cy="16" r="1.4" fill="${accent}" stroke="none"/>
          <!-- Bottom-Left -->
          <path d="M12 366 L12 384 Q12 388 16 388 L34 388"/>
          <path d="M15 374 C18 381 21 383 28 385"/>
          <circle cx="16" cy="384" r="1.4" fill="${accent}" stroke="none"/>
          <!-- Bottom-Right -->
          <path d="M288 366 L288 384 Q288 388 284 388 L266 388"/>
          <path d="M285 374 C282 381 279 383 272 385"/>
          <circle cx="284" cy="384" r="1.4" fill="${accent}" stroke="none"/>
        </g>

        <!-- Mid-edge herbarium specimen ticks & diamond studs -->
        <g stroke="${stroke}" stroke-width="0.7" opacity="${isHigh ? '0.62' : '0.35'}">
          <line x1="6.5" y1="168" x2="12" y2="168"/>
          <line x1="6.5" y1="184" x2="10.5" y2="184"/>
          <line x1="6.5" y1="200" x2="13.5" y2="200"/>
          <line x1="6.5" y1="216" x2="10.5" y2="216"/>
          <line x1="6.5" y1="232" x2="12" y2="232"/>
          <line x1="293.5" y1="168" x2="288" y2="168"/>
          <line x1="293.5" y1="184" x2="289.5" y2="184"/>
          <line x1="293.5" y1="200" x2="286.5" y2="200"/>
          <line x1="293.5" y1="216" x2="289.5" y2="216"/>
          <line x1="293.5" y1="232" x2="288" y2="232"/>
        </g>
        <polygon points="10,200 13,196.5 16,200 13,203.5" fill="${accent}" opacity="${isHigh ? '0.82' : '0.45'}"/>
        <polygon points="290,200 287,196.5 284,200 287,203.5" fill="${accent}" opacity="${isHigh ? '0.82' : '0.45'}"/>

        ${isUR ? `
          <!-- UR Celestial Starburst Corner Emblems -->
          <g fill="${accent}" opacity="0.88" class="ur-filigree-pulse">
            <path d="M24 44 l1.4 3.4 3.4 1.4-3.4 1.4L24 53.6l-1.4-3.4-3.4-1.4 3.4-1.4z"/>
            <path d="M276 44 l1.4 3.4 3.4 1.4-3.4 1.4L276 53.6l-1.4-3.4-3.4-1.4 3.4-1.4z"/>
          </g>
        ` : ''}
      </svg>
    `;
  }

  // UR Exclusive: Counter-rotating Celestial Astrolabe Ring sitting BEHIND the plant cutout
  function renderURAstrolabeSVG() {
    return `
      <div class="ur-aurora-veil" aria-hidden="true"></div>
      <div class="ur-astro-backdrop" aria-hidden="true">
        <svg viewBox="0 0 260 260" class="ur-astro-svg ur-astro-outer">
          <defs>
            <linearGradient id="urRingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffe28a"/>
              <stop offset="45%" stop-color="#84f7e4"/>
              <stop offset="100%" stop-color="#d8a2ff"/>
            </linearGradient>
          </defs>
          <circle cx="130" cy="130" r="108" fill="none" stroke="url(#urRingGrad)" stroke-width="1.15" stroke-dasharray="6 7" opacity="0.72"/>
          <circle cx="130" cy="130" r="94" fill="none" stroke="url(#urRingGrad)" stroke-width="0.75" opacity="0.5"/>
          ${[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = deg * Math.PI / 180;
            const x = (130 + Math.cos(rad) * 108).toFixed(1);
            const y = (130 + Math.sin(rad) * 108).toFixed(1);
            return `<circle cx="${x}" cy="${y}" r="${deg % 90 === 0 ? 3.2 : 1.8}" fill="${deg % 90 === 0 ? '#fff4cf' : '#8cf7e6'}" opacity="0.9"/>`;
          }).join('')}
        </svg>
        <svg viewBox="0 0 260 260" class="ur-astro-svg ur-astro-inner">
          <polygon points="130,44 146,114 216,130 146,146 130,216 114,146 44,130 114,114" fill="none" stroke="#ffe7a8" stroke-width="0.8" opacity="0.52"/>
          <circle cx="130" cy="130" r="68" fill="none" stroke="#9cf6ea" stroke-width="0.9" stroke-dasharray="2 5" opacity="0.58"/>
        </svg>
      </div>
    `;
  }

  // UR Exclusive: Floating Bioluminescent Starlight Motes & Twinkling Star-Glints
  function renderURMotesHTML() {
    const motes = [
      { l: 14, d: 0.0, dur: 4.8, s: 4.5, c: '#ffe79e' },
      { l: 28, d: 1.4, dur: 5.6, s: 3.5, c: '#8df7e8' },
      { l: 44, d: 2.6, dur: 4.4, s: 5.0, c: '#fff8de' },
      { l: 60, d: 0.8, dur: 5.2, s: 3.8, c: '#e3b0ff' },
      { l: 74, d: 2.1, dur: 4.9, s: 4.2, c: '#9cf5ff' },
      { l: 86, d: 3.2, dur: 5.4, s: 3.6, c: '#ffe292' }
    ];
    const glints = [
      { l: 20, t: 24, d: 0.3, s: 12 },
      { l: 79, t: 20, d: 1.5, s: 11 },
      { l: 84, t: 54, d: 2.4, s: 9 },
      { l: 16, t: 58, d: 1.9, s: 10 }
    ];
    return `
      <div class="ur-floating-motes" aria-hidden="true">
        ${motes.map((m) => `<span class="ur-mote" style="left:${m.l}%;width:${m.s}px;height:${m.s}px;background:${m.c};box-shadow:0 0 ${m.s * 2.2}px ${m.c};animation-duration:${m.dur}s;animation-delay:-${m.d}s;"></span>`).join('')}
        ${glints.map((g) => `<span class="ur-star-glint" style="left:${g.l}%;top:${g.t}%;font-size:${g.s}px;animation-delay:-${g.d}s;">✦</span>`).join('')}
      </div>
    `;
  }

  // Multi-layer parallax Tarot card window with refined filigree & distinct SR / SSR / UR dynamic flash effects
  function render3DPlantWindow(plant, opts = {}) {
    if (!plant) return '';
    const locked = !!opts.locked;
    const syn = window.BOTANICAL_DATA && window.BOTANICAL_DATA.SYNERGIES[plant.habitat];
    const isUR = !locked && plant.rarity === 'UR';
    const isSSR = !locked && plant.rarity === 'SSR';
    const isSR = !locked && plant.rarity === 'SR';
    const showPills = opts.showPills !== false;
    const bgSrc = `assets/plants/bg/${plant.no}.svg`;
    const fgSrc = `assets/plants/fg/${plant.no}.svg`;
    const lockCls = locked ? 'is-locked' : '';
    const alt = locked ? '未收录植物' : plant.name;
    return `
      <div class="depth-bg-layer">
        <img src="${bgSrc}" alt="" class="plant-artwork-img ${lockCls}" loading="lazy" draggable="false" />
      </div>
      ${isUR ? renderURAstrolabeSVG() : ''}
      <div class="depth-plant-layer">
        ${isUR
          ? `<div class="ur-plant-bob"><img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" loading="lazy" draggable="false" /></div>`
          : `<img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" loading="lazy" draggable="false" />`}
      </div>
      ${isUR ? renderURMotesHTML() : ''}
      <div class="card-vignette-polish"></div>
      <div class="depth-fg-layer">
        ${renderCardFiligreeSVG(plant, locked)}
        ${showPills && syn ? `
          <div class="art-overlay-pills">
            <span class="art-mini-pill" style="color:${syn.color}">${icon(syn.icon)}${plant.habitat}</span>
            <span class="art-mini-pill">${plant.role}</span>
          </div>
        ` : ''}
      </div>
      ${locked ? `<div class="lock-overlay"><div class="lock-badge">${icon('lock')}</div></div>` : ''}
      ${isSR ? `<div class="holo-foil foil-sr"></div>` : ''}
      ${isSSR ? `<div class="holo-foil foil-ssr"></div><div class="holo-sparkles sparkles-gold"></div>` : ''}
      ${isUR ? `<div class="holo-foil foil-ur"></div><div class="holo-prism-beam"></div><div class="holo-sparkles sparkles-prism"></div>` : ''}
      <div class="card-glare"></div>
    `;
  }

  // Ornate Tarot Back SVG for card flip & shuffle animation
  function renderTarotBackSVG() {
    return `
      <svg viewBox="0 0 180 256" class="tarot-back-svg" aria-hidden="true">
        <defs>
          <linearGradient id="tbGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8e8bf"/>
            <stop offset="50%" stop-color="#c9a25e"/>
            <stop offset="100%" stop-color="#f3d89c"/>
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="164" height="240" rx="10" fill="none" stroke="url(#tbGold)" stroke-width="1.2" opacity="0.72"/>
        <rect x="14" y="14" width="152" height="228" rx="7" fill="none" stroke="#e8c987" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.45"/>
        <!-- Corner stars -->
        <path d="M24 24l1.6 3.8 3.8 1.6-3.8 1.6L24 35l-1.6-4-3.8-1.6 3.8-1.6z" fill="#f8e8bf" opacity="0.75"/>
        <path d="M156 24l1.6 3.8 3.8 1.6-3.8 1.6L156 35l-1.6-4-3.8-1.6 3.8-1.6z" fill="#f8e8bf" opacity="0.75"/>
        <path d="M24 221l1.6 3.8 3.8 1.6-3.8 1.6L24 232l-1.6-4-3.8-1.6 3.8-1.6z" fill="#f8e8bf" opacity="0.75"/>
        <path d="M156 221l1.6 3.8 3.8 1.6-3.8 1.6L156 232l-1.6-4-3.8-1.6 3.8-1.6z" fill="#f8e8bf" opacity="0.75"/>
        <!-- Center celestial astrolabe -->
        <g transform="translate(90,128)">
          <circle r="48" fill="none" stroke="url(#tbGold)" stroke-width="1.1" opacity="0.65"/>
          <circle r="38" fill="none" stroke="#e8c987" stroke-width="0.7" stroke-dasharray="2 3" opacity="0.5"/>
          <polygon points="0,-46 11,-11 46,0 11,11 0,46 -11,11 -46,0 -11,-11" fill="none" stroke="url(#tbGold)" stroke-width="0.95" opacity="0.72"/>
          <circle r="13" fill="rgba(232,201,135,0.12)" stroke="#f8e8bf" stroke-width="1"/>
          <path d="M-3 -8A9 9 0 1 0 9 4A7 7 0 1 1 -3 -8Z" fill="#f8e8bf" opacity="0.9"/>
          <line x1="0" y1="-92" x2="0" y2="-56" stroke="#e8c987" stroke-width="0.8" opacity="0.45"/>
          <line x1="0" y1="56" x2="0" y2="92" stroke="#e8c987" stroke-width="0.8" opacity="0.45"/>
        </g>
        <text x="90" y="216" text-anchor="middle" fill="#e8c987" font-size="8.5" letter-spacing="4" opacity="0.72" font-family="serif">SENYU TAROT</text>
      </svg>
    `;
  }

  // Ritual Magic Circle SVG for Gacha Summon Animation
  function renderMagicCircleSVG(color = '#e8c987') {
    return `
      <svg viewBox="0 0 360 360" class="ritual-circle-svg" aria-hidden="true">
        <defs>
          <radialGradient id="rcGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.42"/>
            <stop offset="60%" stop-color="${color}" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="168" fill="url(#rcGlow)"/>
        <circle cx="180" cy="180" r="158" fill="none" stroke="${color}" stroke-width="1.2" opacity="0.7"/>
        <circle cx="180" cy="180" r="144" fill="none" stroke="${color}" stroke-width="0.9" stroke-dasharray="6 8" opacity="0.65"/>
        <circle cx="180" cy="180" r="108" fill="none" stroke="${color}" stroke-width="1.1" opacity="0.6"/>
        <polygon points="180,26 313,257 47,257" fill="none" stroke="${color}" stroke-width="1" opacity="0.55"/>
        <polygon points="180,334 47,103 313,103" fill="none" stroke="${color}" stroke-width="1" opacity="0.55"/>
        ${[0, 60, 120, 180, 240, 300].map((a) => `
          <circle cx="${180 + Math.cos(a * Math.PI / 180) * 144}" cy="${180 + Math.sin(a * Math.PI / 180) * 144}" r="4.5" fill="${color}" opacity="0.88"/>
        `).join('')}
      </svg>
    `;
  }

  // Real-world botanical side-profile SVG generator (tailored to each plant's morphology & palette)
  // Mounted orthogonally (rotateY 90° & ±48°) inside the 3D showcase so tilting reveals genuine plant side anatomy.
  const PLANT_3D_PROFILE = {
    mint:            { form: 'herb',     stem: '#346e5b', leaf: '#539c82', bloom: '#c8f2dc' },
    clover:          { form: 'herb',     stem: '#3d7d57', leaf: '#62ad78', bloom: '#f4fae6' },
    dandelion:       { form: 'bloom',    stem: '#5a824f', leaf: '#4b7a4c', bloom: '#f5d262', center: '#d9912b', puff: true },
    peach_succulent: { form: 'rosette',  pot: '#c9a098',  leaf: '#f2c6c8', tip: '#e396a0' },
    mimosa:          { form: 'herb',     stem: '#7d626a', leaf: '#6ea17f', bloom: '#f09db5' },
    lily_valley:     { form: 'herb',     stem: '#457a72', leaf: '#376d65', bloom: '#fffef5', bells: true },
    sunflower:       { form: 'bloom',    stem: '#5b8244', leaf: '#4c7840', bloom: '#f5be3b', center: '#59331c' },
    flytrap:         { form: 'rosette',  pot: '#b87654',  leaf: '#4d8c65', tip: '#d45158' },
    hydrangea:       { form: 'rosette',  pot: '#475c82',  leaf: '#3e6e59', tip: '#9cb8f0', dome: true },
    cactus:          { form: 'cactus',   pot: '#b87158',  leaf: '#4f996e', tip: '#f59eb8' },
    star_rose:       { form: 'bloom',    stem: '#275e60', leaf: '#2f6e6b', bloom: '#e889ad', center: '#f7d898' },
    sakura:          { form: 'weeping',  stem: '#362340', leaf: '#6b476b', bloom: '#f7b2cd' },
    water_lily:      { form: 'bloom',    stem: '#245e66', leaf: '#2f7a73', bloom: '#ffe4ec', center: '#fbd46d', low: true },
    bird_paradise:   { form: 'canopy',   stem: '#2e756b', leaf: '#398a7c', bloom: '#f29038' },
    jacaranda:       { form: 'weeping',  stem: '#2b244d', leaf: '#483f78', bloom: '#9d8df2' },
    moon_epiphyllum: { form: 'bloom',    stem: '#1f5250', leaf: '#2d6e68', bloom: '#fffdf2', center: '#fae28c' },
    gilded_ginkgo:   { form: 'canopy',   stem: '#3d2c20', leaf: '#eab949', bloom: '#fce59d' },
    ghost_orchid:    { form: 'weeping',  stem: '#7bb5a7', leaf: '#a8ded0', bloom: '#f2fffb' },
    wisteria:        { form: 'weeping',  stem: '#2b2147', leaf: '#445e5b', bloom: '#b596f0' },
    world_tree:      { form: 'canopy',   stem: '#3b4f45', leaf: '#6ec49c', bloom: '#f7dc8d', rings: true },
    rosemary:        { form: 'herb',     stem: '#5f4a3c', leaf: '#448067', bloom: '#9ccdf2' },
    coin_grass:      { form: 'herb',     stem: '#2f6e4b', leaf: '#53a672', bloom: '#d8f5e0' },
    lithops:         { form: 'rosette',  pot: '#6e4e56',  leaf: '#c7969e', tip: '#fff8ec' },
    lavender:        { form: 'herb',     stem: '#6c967c', leaf: '#5c856b', bloom: '#a98be6' },
    pitcher_plant:   { form: 'weeping',  stem: '#2d6e58', leaf: '#3a866b', bloom: '#df6d62' },
    plumbago:        { form: 'canopy',   stem: '#3c735f', leaf: '#48846d', bloom: '#9ce0ff' },
    witch_hazel:     { form: 'canopy',   stem: '#36261d', leaf: '#5c4033', bloom: '#f7c852' },
    astral_fern:     { form: 'canopy',   stem: '#234f44', leaf: '#38d39f', bloom: '#ccfbed', rings: true }
  };

  function renderBotanicalSideProfileSVG(plant, variant = 'side') {
    const p = PLANT_3D_PROFILE[plant.id] || { form: 'herb', stem: '#3b735c', leaf: '#5da684', bloom: '#f5e2a8' };
    const flip = variant === 'diagL' ? -1 : 1;
    const op = variant === 'side' ? 0.92 : 0.72;
    let body = '';

    if (p.form === 'bloom') {
      // Side-view of a real blossom: curved stem + calyx cup + petals fanning out into +Z and -Z + stamens
      const cy = p.low ? 305 : 225;
      body = `
        <path d="M180 468 Q${180 + 20 * flip} 360 180 ${cy + 28}" fill="none" stroke="${p.stem}" stroke-width="9" stroke-linecap="round"/>
        <path d="M180 390 Q124 352 106 312 Q146 332 180 368 Z" fill="${p.leaf}" opacity="0.92"/>
        <path d="M180 370 Q238 332 254 294 Q216 314 180 352 Z" fill="${p.leaf}" opacity="0.88"/>
        <!-- Side-view calyx cup -->
        <path d="M156 ${cy + 22} Q180 ${cy + 46} 204 ${cy + 22} Q180 ${cy + 8} 156 ${cy + 22} Z" fill="${p.stem}"/>
        <!-- Side-profile cupped petals fanning forward/backward in Z -->
        <path d="M180 ${cy + 16} C128 ${cy + 8} 88 ${cy - 28} 96 ${cy - 68} C126 ${cy - 44} 156 ${cy - 18} 180 ${cy + 4} Z" fill="${p.bloom}" opacity="0.92"/>
        <path d="M180 ${cy + 16} C232 ${cy + 8} 272 ${cy - 28} 264 ${cy - 68} C234 ${cy - 44} 204 ${cy - 18} 180 ${cy + 4} Z" fill="${p.bloom}" opacity="0.92"/>
        <path d="M180 ${cy + 12} C144 ${cy - 12} 126 ${cy - 58} 146 ${cy - 92} C166 ${cy - 62} 174 ${cy - 26} 180 ${cy} Z" fill="${p.bloom}" opacity="0.96"/>
        <path d="M180 ${cy + 12} C216 ${cy - 12} 234 ${cy - 58} 214 ${cy - 92} C194 ${cy - 62} 186 ${cy - 26} 180 ${cy} Z" fill="${p.bloom}" opacity="0.96"/>
        <ellipse cx="180" cy="${cy - 8}" rx="28" ry="16" fill="${p.center || '#fae28c'}" opacity="0.92"/>
        ${p.puff ? `<circle cx="180" cy="${cy - 26}" r="58" fill="${p.bloom}" opacity="0.34" stroke="#fff8dc" stroke-width="1.4" stroke-dasharray="4 6"/>` : ''}
      `;
    } else if (p.form === 'rosette') {
      // Side-view of potted succulent / hydrangea dome / flytrap
      body = `
        <path d="M124 362 L138 456 L222 456 L236 362 Z" fill="${p.pot || '#a67b6d'}" opacity="0.92"/>
        <rect x="114" y="346" width="132" height="22" rx="10" fill="${p.pot || '#b88c7d'}"/>
        ${p.dome ? `
          <ellipse cx="180" cy="240" rx="88" ry="74" fill="${p.tip}" opacity="0.82"/>
          <ellipse cx="180" cy="232" rx="64" ry="52" fill="#e2eeff" opacity="0.35"/>
          <path d="M180 352 Q112 318 96 270 Q144 294 180 330 Z" fill="${p.leaf}"/>
          <path d="M180 352 Q248 318 264 270 Q216 294 180 330 Z" fill="${p.leaf}"/>
        ` : `
          <ellipse cx="136" cy="316" rx="38" ry="26" transform="rotate(-24 136 316)" fill="${p.leaf}"/>
          <ellipse cx="224" cy="316" rx="38" ry="26" transform="rotate(24 224 316)" fill="${p.leaf}"/>
          <ellipse cx="154" cy="284" rx="34" ry="24" transform="rotate(-14 154 284)" fill="${p.tip}"/>
          <ellipse cx="206" cy="284" rx="34" ry="24" transform="rotate(14 206 284)" fill="${p.tip}"/>
          <ellipse cx="180" cy="264" rx="30" ry="24" fill="${p.leaf}" stroke="#fff4ec" stroke-width="1" stroke-opacity="0.4"/>
        `}
      `;
    } else if (p.form === 'cactus') {
      // Cylindrical ribbed cactus side profile with side arms projecting along Z
      body = `
        <path d="M126 364 L140 456 L220 456 L234 364 Z" fill="${p.pot}" opacity="0.92"/>
        <rect x="116" y="348" width="128" height="22" rx="9" fill="${p.pot}"/>
        <rect x="148" y="168" width="64" height="186" rx="32" fill="${p.leaf}"/>
        <path d="M150 282 Q104 282 104 234" fill="none" stroke="${p.leaf}" stroke-width="28" stroke-linecap="round"/>
        <path d="M210 264 Q256 264 256 218" fill="none" stroke="${p.leaf}" stroke-width="26" stroke-linecap="round"/>
        <circle cx="180" cy="162" r="18" fill="${p.tip}"/>
      `;
    } else if (p.form === 'weeping') {
      // Arched branch projecting into Z with hanging racemes / blossoms / pitchers
      body = `
        <path d="M180 468 Q170 290 120 148 Q160 112 248 118" fill="none" stroke="${p.stem}" stroke-width="11" stroke-linecap="round"/>
        <path d="M142 152 Q128 240 132 328" fill="none" stroke="${p.bloom}" stroke-width="26" stroke-linecap="round" opacity="0.82" stroke-dasharray="18 14"/>
        <path d="M186 134 Q186 244 182 346" fill="none" stroke="${p.bloom}" stroke-width="32" stroke-linecap="round" opacity="0.88" stroke-dasharray="20 14"/>
        <path d="M230 146 Q242 232 236 312" fill="none" stroke="${p.bloom}" stroke-width="24" stroke-linecap="round" opacity="0.8" stroke-dasharray="16 14"/>
        <ellipse cx="132" cy="140" rx="30" ry="14" transform="rotate(-22 132 140)" fill="${p.leaf}"/>
        <ellipse cx="226" cy="134" rx="28" ry="13" transform="rotate(24 226 134)" fill="${p.leaf}"/>
      `;
    } else if (p.form === 'canopy') {
      // Branching tree / fern crown spreading out in Z
      body = `
        <path d="M180 466 Q176 340 180 218" fill="none" stroke="${p.stem}" stroke-width="12" stroke-linecap="round"/>
        <path d="M180 310 Q124 260 94 188" fill="none" stroke="${p.stem}" stroke-width="7" stroke-linecap="round"/>
        <path d="M180 296 Q236 248 266 180" fill="none" stroke="${p.stem}" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="112" cy="196" rx="48" ry="30" transform="rotate(-22 112 196)" fill="${p.leaf}" opacity="0.88"/>
        <ellipse cx="248" cy="188" rx="48" ry="30" transform="rotate(22 248 188)" fill="${p.leaf}" opacity="0.88"/>
        <ellipse cx="180" cy="156" rx="64" ry="40" fill="${p.bloom}" opacity="0.85"/>
        ${p.rings ? `<ellipse cx="180" cy="176" rx="112" ry="26" fill="none" stroke="#f7dc8d" stroke-width="2" stroke-dasharray="5 6" opacity="0.72"/>` : ''}
      `;
    } else {
      // Upright herb / spike side profile: arched stems with leaves & florets extending into +Z / -Z
      body = `
        <path d="M180 466 Q158 340 132 186" fill="none" stroke="${p.stem}" stroke-width="7" stroke-linecap="round"/>
        <path d="M180 466 Q184 328 180 152" fill="none" stroke="${p.stem}" stroke-width="8" stroke-linecap="round"/>
        <path d="M180 466 Q204 342 228 192" fill="none" stroke="${p.stem}" stroke-width="7" stroke-linecap="round"/>
        ${[380, 326, 274, 224].map((y, idx) => `
          <ellipse cx="${138 - idx * 4}" cy="${y}" rx="28" ry="13" transform="rotate(-32 ${138 - idx * 4} ${y})" fill="${p.leaf}" opacity="0.9"/>
          <ellipse cx="${222 + idx * 4}" cy="${y - 8}" rx="28" ry="13" transform="rotate(32 ${222 + idx * 4} ${y - 8})" fill="${p.leaf}" opacity="0.9"/>
        `).join('')}
        ${p.bells ? `
          <circle cx="130" cy="196" r="10" fill="${p.bloom}"/><circle cx="180" cy="164" r="11" fill="${p.bloom}"/><circle cx="228" cy="202" r="10" fill="${p.bloom}"/>
        ` : `
          <ellipse cx="180" cy="166" rx="22" ry="42" fill="${p.bloom}" opacity="0.88"/>
          <ellipse cx="134" cy="196" rx="16" ry="32" transform="rotate(-12 134 196)" fill="${p.bloom}" opacity="0.82"/>
          <ellipse cx="226" cy="202" rx="16" ry="32" transform="rotate(12 226 202)" fill="${p.bloom}" opacity="0.82"/>
        `}
      `;
    }

    return `<svg viewBox="0 0 360 480" class="plant-side-svg" style="opacity:${op}" aria-hidden="true">${body}</svg>`;
  }

  // True 3D Botanical Sculpture in Detail Modal:
  // Front official cutout + orthogonal real-world side-profile anatomy planes (rotateY 90° & ±46°)
  function render3DVolumetricPlant(plant, opts = {}) {
    if (!plant) return '';
    const locked = !!opts.locked;
    const syn = window.BOTANICAL_DATA && window.BOTANICAL_DATA.SYNERGIES[plant.habitat];
    const isFlash = !locked && (plant.rarity === 'SSR' || plant.rarity === 'SR');
    const isSSR = !locked && plant.rarity === 'SSR';
    const bgSrc = `assets/plants/bg/${plant.no}.svg`;
    const fgSrc = `assets/plants/fg/${plant.no}.svg`;
    const lockCls = locked ? 'is-locked' : '';
    const alt = locked ? '未收录植物' : plant.name;

    const cardEdges = [-2, -4, -6].map((z, idx) => `
      <div class="vol-card-rim" style="transform:translateZ(${z}px);opacity:${(0.82 - idx * 0.14).toFixed(2)};"></div>
    `).join('');

    return `
      ${cardEdges}
      <div class="vol-bg-plane">
        <img src="${bgSrc}" alt="" class="plant-artwork-img ${lockCls}" draggable="false" />
      </div>
      <div class="vol-shadow-plane">
        <img src="${fgSrc}" alt="" class="plant-cutout-img" draggable="false" />
      </div>
      <div class="vol-plant-sculpture ${lockCls}">
        <!-- Orthogonal real-world botanical side-profile plane (90° along Z axis) -->
        <div class="vol-plane vol-plane-side">
          ${renderBotanicalSideProfileSVG(plant, 'side')}
        </div>
        <!-- Angled radial leaf/petal cross-planes (±46° for full 360° botanical roundness) -->
        <div class="vol-plane vol-plane-diag-l">
          ${renderBotanicalSideProfileSVG(plant, 'diagL')}
        </div>
        <div class="vol-plane vol-plane-diag-r">
          ${renderBotanicalSideProfileSVG(plant, 'diagR')}
        </div>
        <!-- Front official botanical illustration plane -->
        <div class="vol-plane vol-plane-front">
          <img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" draggable="false" />
        </div>
      </div>
      <div class="vol-fg-crest">
        <span class="tarot-corner-star tl">✦</span>
        <span class="tarot-corner-star tr">✦</span>
        ${syn ? `
          <div class="art-overlay-pills">
            <span class="art-mini-pill" style="color:${syn.color}">${icon(syn.icon)}${plant.habitat}</span>
            <span class="art-mini-pill">${plant.role}</span>
          </div>
        ` : ''}
      </div>
      ${locked ? `<div class="lock-overlay"><div class="lock-badge">${icon('lock')}</div></div>` : ''}
      ${isFlash ? `<div class="holo-foil" style="transform:translateZ(36px);"></div>` : ''}
      ${isSSR ? `<div class="holo-sparkles" style="transform:translateZ(38px);"></div>` : ''}
      <div class="card-glare" style="transform:translateZ(40px);"></div>
    `;
  }

  return {
    icon,
    brandMark,
    renderPlantArt,
    renderPlantSVG,
    render3DPlantWindow,
    renderTarotBackSVG,
    renderMagicCircleSVG
  };
})();
