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

  // Multi-layer 3D shadowbox window using true separated sky background + transparent plant cutout + SSR/SR holo foil
  function render3DPlantWindow(plant, opts = {}) {
    if (!plant) return '';
    const locked = !!opts.locked;
    const syn = window.BOTANICAL_DATA && window.BOTANICAL_DATA.SYNERGIES[plant.habitat];
    const isFlash = !locked && (plant.rarity === 'SSR' || plant.rarity === 'SR');
    const isSSR = !locked && plant.rarity === 'SSR';
    const showPills = opts.showPills !== false;
    const bgSrc = `assets/plants/bg/${plant.no}.svg`;
    const fgSrc = `assets/plants/fg/${plant.no}.svg`;
    const lockCls = locked ? 'is-locked' : '';
    const alt = locked ? '未收录植物' : plant.name;
    return `
      <div class="depth-bg-layer">
        <img src="${bgSrc}" alt="" class="plant-artwork-img ${lockCls}" loading="lazy" draggable="false" />
      </div>
      <div class="depth-plant-layer">
        <img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" loading="lazy" draggable="false" />
      </div>
      <div class="depth-fg-layer">
        <span class="tarot-corner-star tl">✦</span>
        <span class="tarot-corner-star tr">✦</span>
        ${showPills && syn ? `
          <div class="art-overlay-pills">
            <span class="art-mini-pill" style="color:${syn.color}">${icon(syn.icon)}${plant.habitat}</span>
            <span class="art-mini-pill">${plant.role}</span>
          </div>
        ` : ''}
      </div>
      ${locked ? `<div class="lock-overlay"><div class="lock-badge">${icon('lock')}</div></div>` : ''}
      ${isFlash ? `<div class="holo-foil"></div>` : ''}
      ${isSSR ? `<div class="holo-sparkles"></div>` : ''}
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

  // High-density seamless XYZ volumetric 3D relief for Detail Modal (15 tight 2px Z-slices + tapered bevel + gold card edge)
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

    // 14 tight 2px extrusion slices (z = 6..32px) with sculpted bevel scale & smooth shadow-to-highlight lighting
    const depthSlices = [];
    const total = 14;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1); // 0 (back) -> 1 (near front)
      const z = 6 + i * 2;
      // Subtle rounded bevel profile: slightly narrower at base, full body in middle, gentle chamfer at top
      const sc = (0.988 + Math.sin(t * Math.PI) * 0.016).toFixed(4);
      const br = (0.28 + t * 0.68).toFixed(2);
      const sat = (1.12 + (1 - t) * 0.16).toFixed(2);
      const isRim = i === total - 1;
      depthSlices.push(`
        <div class="vol-slice ${isRim ? 'vol-bevel-rim' : ''}" style="transform:translateZ(${z}px) scale(${sc});filter:brightness(${br}) saturate(${sat});">
          <img src="${fgSrc}" alt="" class="plant-cutout-img ${lockCls}" draggable="false" />
        </div>
      `);
    }

    // 5 tight solid brass-gold edge layers for physical tarot card thickness
    const cardEdges = [-2, -4, -6, -8, -10].map((z, idx) => `
      <div class="vol-card-rim" style="transform:translateZ(${z}px);opacity:${(0.86 - idx * 0.11).toFixed(2)};"></div>
    `).join('');

    return `
      ${cardEdges}
      <div class="vol-bg-plane">
        <img src="${bgSrc}" alt="" class="plant-artwork-img ${lockCls}" draggable="false" />
      </div>
      <div class="vol-shadow-plane">
        <img src="${fgSrc}" alt="" class="plant-cutout-img" draggable="false" />
      </div>
      <div class="vol-plant-stack">
        ${depthSlices.join('')}
        <div class="vol-slice vol-front-face" style="transform:translateZ(34px);">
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
      ${isFlash ? `<div class="holo-foil" style="transform:translateZ(42px);"></div>` : ''}
      ${isSSR ? `<div class="holo-sparkles" style="transform:translateZ(44px);"></div>` : ''}
      <div class="card-glare" style="transform:translateZ(46px);"></div>
    `;
  }

  return {
    icon,
    brandMark,
    renderPlantArt,
    renderPlantSVG,
    render3DPlantWindow,
    render3DVolumetricPlant,
    renderTarotBackSVG,
    renderMagicCircleSVG
  };
})();
