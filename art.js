// 森屿花契 · 官方插画渲染器 + 塔罗装饰组件 + 极简线性 SVG 图标库

window.BotanicalArt = (function () {
  let svgUid = 0;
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
    flame: `<svg viewBox="0 0 24 24" class="ui-ico"><path d="M12 3c2.8 3.2 6 6.2 6 10.2a6 6 0 1 1-12 0c0-2.5 1.3-4.6 2.8-6.4.1 1.7 1.1 2.8 2.2 3.1C10.5 7.4 11 5.1 12 3z"/></svg>`,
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

  // UR Exclusive: Serene Celestial Astrolabe sitting BEHIND the plant cutout (supports crimson, glacial & gilded UR themes)
  function renderURAstrolabeSVG(plant) {
    const theme = (plant && plant.urTheme) || '';
    const isCrimson = theme === 'crimson';
    const isGlacial = theme === 'glacial';
    const isGilded = theme === 'gilded';
    const themeCls = theme ? `theme-${theme}` : '';
    const gid = `urRingGrad_${++svgUid}`;
    const c1 = isCrimson ? '#ffe0c0' : isGlacial ? '#f2faf8' : isGilded ? '#fff2c8' : '#f5ead2';
    const c2 = isCrimson ? '#ff6a78' : isGlacial ? '#9cd8eb' : isGilded ? '#e8bd64' : '#a8ece8';
    const c3 = isCrimson ? '#d62844' : isGlacial ? '#b6ace8' : isGilded ? '#74c69d' : '#cfc0f5';
    const dotFill = isCrimson ? '#ffe4c4' : isGlacial ? '#eef8fa' : isGilded ? '#fff3cc' : '#f7f2e4';
    const innerStroke = isCrimson ? '#ffb2b8' : isGlacial ? '#cceaf4' : isGilded ? '#f5dca0' : '#f2ead6';
    const dashStroke = isCrimson ? '#ff7c8a' : isGlacial ? '#9ad4ea' : isGilded ? '#8fd8b2' : '#b8f0ec';
    return `
      <div class="ur-aurora-veil ${themeCls}" aria-hidden="true"></div>
      <div class="ur-astro-backdrop ${themeCls}" aria-hidden="true">
        <svg viewBox="0 0 260 260" class="ur-astro-svg ur-astro-outer">
          <defs>
            <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="48%" stop-color="${c2}"/>
              <stop offset="100%" stop-color="${c3}"/>
            </linearGradient>
          </defs>
          <circle cx="130" cy="130" r="106" fill="none" stroke="url(#${gid})" stroke-width="0.85" stroke-dasharray="5 9" opacity="0.68"/>
          <circle cx="130" cy="130" r="94" fill="none" stroke="url(#${gid})" stroke-width="0.55" opacity="0.42"/>
          ${[0, 90, 180, 270].map((deg) => {
            const rad = deg * Math.PI / 180;
            const x = (130 + Math.cos(rad) * 106).toFixed(1);
            const y = (130 + Math.sin(rad) * 106).toFixed(1);
            return `<circle cx="${x}" cy="${y}" r="2.2" fill="${dotFill}" opacity="0.86"/>`;
          }).join('')}
        </svg>
        <svg viewBox="0 0 260 260" class="ur-astro-svg ur-astro-inner">
          <polygon points="130,50 142,118 210,130 142,142 130,210 118,142 50,130 118,118" fill="none" stroke="${innerStroke}" stroke-width="0.6" opacity="0.42"/>
          <circle cx="130" cy="130" r="68" fill="none" stroke="${dashStroke}" stroke-width="0.65" stroke-dasharray="2 6" opacity="0.48"/>
        </svg>
      </div>
    `;
  }

  // UR Exclusive: Haute-Joaillerie Double-Stepped Gemstone Facets + Cursor Caustic Optics + Crushed-Diamond Glitter (碎闪)
  function renderURFlashPatternHTML(plant) {
    const theme = (plant && plant.urTheme) || '';
    const isCrimson = theme === 'crimson';
    const isGlacial = theme === 'glacial';
    const isGilded = theme === 'gilded';
    const themeCls = theme ? `theme-${theme}` : '';
    const suf = `${isCrimson ? 'Cr' : isGlacial ? 'Gl' : isGilded ? 'Gd' : 'Mo'}_${++svgUid}`;
    const flecks = isCrimson ? [
      { l: 15, t: 20, s: 5.5, d: 0.2, dur: 3.4, c: '#fff0dc' },
      { l: 82, t: 18, s: 6.0, d: 1.3, dur: 3.8, c: '#ff9ca6' },
      { l: 86, t: 38, s: 4.0, d: 2.1, dur: 3.2, c: '#ffd6a8' },
      { l: 13, t: 48, s: 4.5, d: 2.6, dur: 3.6, c: '#ff8290' },
      { l: 81, t: 58, s: 4.5, d: 0.9, dur: 3.5, c: '#fff4e4' },
      { l: 24, t: 62, s: 4.0, d: 1.7, dur: 3.9, c: '#ffb8c0' }
    ] : isGlacial ? [
      { l: 16, t: 19, s: 5.5, d: 0.3, dur: 3.5, c: '#ffffff' },
      { l: 81, t: 18, s: 6.0, d: 1.4, dur: 3.9, c: '#cceef8' },
      { l: 85, t: 38, s: 4.0, d: 2.2, dur: 3.3, c: '#d0c8f8' },
      { l: 14, t: 48, s: 4.5, d: 2.7, dur: 3.6, c: '#dff5f0' },
      { l: 80, t: 58, s: 4.5, d: 0.8, dur: 3.4, c: '#ffffff' },
      { l: 24, t: 60, s: 4.0, d: 1.8, dur: 3.8, c: '#a8dcf0' }
    ] : isGilded ? [
      { l: 15, t: 20, s: 5.5, d: 0.2, dur: 3.5, c: '#fff5d4' },
      { l: 81, t: 18, s: 6.0, d: 1.3, dur: 3.8, c: '#9ae2be' },
      { l: 85, t: 38, s: 4.0, d: 2.1, dur: 3.3, c: '#f6d27a' },
      { l: 14, t: 48, s: 4.5, d: 2.6, dur: 3.6, c: '#fff8e2' },
      { l: 80, t: 58, s: 4.5, d: 0.9, dur: 3.4, c: '#b8ecd0' },
      { l: 24, t: 60, s: 4.0, d: 1.7, dur: 3.8, c: '#f2ca6e' }
    ] : [
      { l: 15, t: 20, s: 5.5, d: 0.2, dur: 3.4, c: '#ffffff' },
      { l: 81, t: 18, s: 6.0, d: 1.3, dur: 3.8, c: '#f7efd8' },
      { l: 85, t: 38, s: 4.0, d: 2.1, dur: 3.2, c: '#b8f2ee' },
      { l: 14, t: 48, s: 4.5, d: 2.6, dur: 3.6, c: '#dcd0fa' },
      { l: 80, t: 58, s: 4.5, d: 0.9, dur: 3.5, c: '#ffffff' },
      { l: 24, t: 62, s: 4.0, d: 1.7, dur: 3.9, c: '#f5ebd2' }
    ];
    const pA1 = isCrimson ? '#fff0e8' : isGlacial ? '#f6feff' : isGilded ? '#fff8e2' : '#fffef8';
    const pA2 = isCrimson ? '#e87684' : isGlacial ? '#98daf2' : isGilded ? '#e6bc66' : '#aaeee8';
    const pB1 = isCrimson ? '#f4c0b8' : isGlacial ? '#cbc6f8' : isGilded ? '#96dbb6' : '#dcd2fa';
    const pB2 = isCrimson ? '#520a16' : isGlacial ? '#142c44' : isGilded ? '#1a3628' : '#102e36';
    const pC1 = isCrimson ? '#ffe6cc' : isGlacial ? '#e6f8f6' : isGilded ? '#fce8b2' : '#faf0d6';
    const pDisp1 = isCrimson ? '#ff8b96' : isGlacial ? '#8ee2ff' : isGilded ? '#8be2b6' : '#8ef5ec';
    const pDisp2 = isCrimson ? '#ffd8a8' : isGlacial ? '#d2c2ff' : isGilded ? '#ffd982' : '#f7df9c';
    const bevelHi = isCrimson ? '#fff6f0' : isGlacial ? '#f6feff' : isGilded ? '#fff8e4' : '#ffffff';
    const bevelDark = isCrimson ? '#1e0308' : isGlacial ? '#061220' : isGilded ? '#0d1a12' : '#05141a';

    // 4 Unique Haute-Joaillerie Gemstone Cuts — one bespoke cut per UR card!
    let facetMarkup = '';
    if (isCrimson) {
      // 1. 彼岸花 · 绯红榄尖菱切 (Marquise & Lancet Diamond Cut)
      facetMarkup = `
        <g class="gem-flash-a">
          <polygon points="0,0 84,0 26,52 0,104" fill="url(#urGemHi${suf})"/>
          <polygon points="150,0 216,0 150,22 84,0" fill="url(#urGemFire${suf})" opacity="0.68"/>
          <polygon points="216,0 300,0 274,52" fill="url(#urGemHi${suf})" opacity="0.78"/>
          <polygon points="0,104 26,52 10,200 0,200" fill="url(#urGemFire${suf})" opacity="0.44"/>
          <polygon points="300,200 290,200 274,348 300,296" fill="url(#urGemFire${suf})" opacity="0.48"/>
          <polygon points="0,296 26,348 84,400 0,400" fill="url(#urGemHi${suf})" opacity="0.7"/>
        </g>
        <g class="gem-flash-b">
          <polygon points="300,0 300,104 274,52" fill="url(#urGemMid${suf})" opacity="0.8"/>
          <polygon points="84,0 150,22 26,52" fill="url(#urGemMid${suf})" opacity="0.52"/>
          <polygon points="216,0 274,52 150,22" fill="url(#urGemMid${suf})" opacity="0.48"/>
          <polygon points="300,104 300,200 290,200 274,52" fill="url(#urGemMid${suf})" opacity="0.42"/>
          <polygon points="0,200 10,200 26,348 0,296" fill="url(#urGemMid${suf})" opacity="0.44"/>
          <polygon points="274,348 300,296 300,400 216,400" fill="url(#urGemMid${suf})" opacity="0.74"/>
          <polygon points="84,400 150,382 216,400" fill="url(#urGemFire${suf})" opacity="0.56"/>
        </g>
        <g transform="translate(0.9 1.1)" fill="none" stroke="${bevelDark}" stroke-width="1.05" opacity="0.52">
          <polygon points="150,22 274,52 290,200 274,348 150,382 26,348 10,200 26,52"/>
        </g>
        <g fill="none" stroke="url(#urRidge${suf})" stroke-width="0.85" opacity="0.9">
          <polygon points="150,22 274,52 290,200 274,348 150,382 26,348 10,200 26,52"/>
          <line x1="0" y1="0" x2="26" y2="52"/><line x1="300" y1="0" x2="274" y2="52"/>
          <line x1="0" y1="400" x2="26" y2="348"/><line x1="300" y1="400" x2="274" y2="348"/>
          <line x1="84" y1="0" x2="150" y2="22"/><line x1="216" y1="0" x2="150" y2="22"/>
          <line x1="0" y1="104" x2="26" y2="52"/><line x1="300" y1="104" x2="274" y2="52"/>
          <line x1="0" y1="200" x2="10" y2="200"/><line x1="300" y1="200" x2="290" y2="200"/>
        </g>
        <g fill="${bevelHi}" class="gem-vertex-flare">
          <path d="M150 15.5 l1 5.5 5.5 1-5.5 1-1 5.5-1-5.5-5.5-1 5.5-1z"/>
          <path d="M26 46 l0.85 4.8 4.8 0.85-4.8 0.85-0.85 4.8-0.85-4.8-4.8-0.85 4.8-0.85z" opacity="0.8"/>
          <path d="M274 46 l0.85 4.8 4.8 0.85-4.8 0.85-0.85 4.8-0.85-4.8-4.8-0.85 4.8-0.85z" opacity="0.8"/>
        </g>`;
    } else if (isGlacial) {
      // 2. 雪莲 · 冰晶六角雪花切 (Hexagonal Alpine Crystal Cut)
      facetMarkup = `
        <g class="gem-flash-a">
          <polygon points="0,0 108,0 64,26 0,68" fill="url(#urGemHi${suf})"/>
          <polygon points="108,0 192,0 150,14" fill="url(#urGemFire${suf})" opacity="0.72"/>
          <polygon points="192,0 300,0 236,26" fill="url(#urGemHi${suf})" opacity="0.76"/>
          <polygon points="0,68 64,26 16,136 0,136" fill="url(#urGemFire${suf})" opacity="0.58"/>
          <polygon points="300,136 284,136 284,264 300,264" fill="url(#urGemHi${suf})" opacity="0.4"/>
          <polygon points="0,264 16,264 64,374 0,332" fill="url(#urGemFire${suf})" opacity="0.56"/>
          <polygon points="192,400 300,400 236,374" fill="url(#urGemHi${suf})" opacity="0.7"/>
        </g>
        <g class="gem-flash-b">
          <polygon points="300,0 300,68 236,26" fill="url(#urGemMid${suf})" opacity="0.78"/>
          <polygon points="300,68 300,136 284,136 236,26" fill="url(#urGemMid${suf})" opacity="0.56"/>
          <polygon points="0,136 16,136 16,264 0,264" fill="url(#urGemMid${suf})" opacity="0.4"/>
          <polygon points="300,264 300,332 236,374 284,264" fill="url(#urGemMid${suf})" opacity="0.58"/>
          <polygon points="0,332 64,374 108,400 0,400" fill="url(#urGemMid${suf})" opacity="0.72"/>
          <polygon points="108,0 150,14 64,26" fill="url(#urGemMid${suf})" opacity="0.46"/>
          <polygon points="192,0 236,26 150,14" fill="url(#urGemMid${suf})" opacity="0.46"/>
        </g>
        <g transform="translate(0.9 1.1)" fill="none" stroke="${bevelDark}" stroke-width="1.05" opacity="0.5">
          <polygon points="150,14 236,26 284,136 284,264 236,374 150,388 64,374 16,264 16,136 64,26"/>
        </g>
        <g fill="none" stroke="url(#urRidge${suf})" stroke-width="0.86" opacity="0.9">
          <polygon points="150,14 236,26 284,136 284,264 236,374 150,388 64,374 16,264 16,136 64,26"/>
          <line x1="0" y1="0" x2="64" y2="26"/><line x1="300" y1="0" x2="236" y2="26"/>
          <line x1="0" y1="68" x2="64" y2="26"/><line x1="300" y1="68" x2="236" y2="26"/>
          <line x1="0" y1="136" x2="16" y2="136"/><line x1="300" y1="136" x2="284" y2="136"/>
          <line x1="0" y1="264" x2="16" y2="264"/><line x1="300" y1="264" x2="284" y2="264"/>
          <line x1="0" y1="400" x2="64" y2="374"/><line x1="300" y1="400" x2="236" y2="374"/>
        </g>
        <g fill="${bevelHi}" class="gem-vertex-flare">
          <path d="M64 20 l0.9 5 5 0.9-5 0.9-0.9 5-0.9-5-5-0.9 5-0.9z"/>
          <path d="M236 20 l0.9 5 5 0.9-5 0.9-0.9 5-0.9-5-5-0.9 5-0.9z"/>
          <path d="M16 131 l0.8 4.2 4.2 0.8-4.2 0.8-0.8 4.2-0.8-4.2-4.2-0.8 4.2-0.8z" opacity="0.72"/>
          <path d="M284 131 l0.8 4.2 4.2 0.8-4.2 0.8-0.8 4.2-0.8-4.2-4.2-0.8 4.2-0.8z" opacity="0.72"/>
        </g>`;
    } else if (isGilded) {
      // 3. 世界树幼苗 · 皇家祖母绿双阶八角切 (Royal Emerald Octagonal Step-Cut)
      facetMarkup = `
        <g class="gem-flash-a">
          <polygon points="0,0 56,0 26,26 0,56" fill="url(#urGemHi${suf})"/>
          <polygon points="56,0 244,0 228,11 72,11" fill="url(#urGemFire${suf})" opacity="0.62"/>
          <polygon points="244,0 274,26 228,11" fill="url(#urGemHi${suf})" opacity="0.82"/>
          <polygon points="0,56 26,26 11,72" fill="url(#urGemFire${suf})" opacity="0.78"/>
          <polygon points="72,11 228,11 214,19 86,19" fill="url(#urGemHi${suf})" opacity="0.54"/>
          <polygon points="11,72 19,86 19,314 11,328" fill="url(#urGemMid${suf})" opacity="0.38"/>
          <polygon points="0,344 11,328 26,374 0,400" fill="url(#urGemFire${suf})" opacity="0.64"/>
          <polygon points="244,400 300,400 274,374" fill="url(#urGemHi${suf})" opacity="0.72"/>
        </g>
        <g class="gem-flash-b">
          <polygon points="244,0 300,0 300,56 274,26" fill="url(#urGemMid${suf})" opacity="0.76"/>
          <polygon points="56,0 72,11 26,26" fill="url(#urGemMid${suf})" opacity="0.8"/>
          <polygon points="300,56 289,72 274,26" fill="url(#urGemHi${suf})" opacity="0.76"/>
          <polygon points="300,56 300,344 289,328 289,72" fill="url(#urGemFire${suf})" opacity="0.4"/>
          <polygon points="289,72 281,86 281,314 289,328" fill="url(#urGemHi${suf})" opacity="0.34"/>
          <polygon points="0,344 0,400 26,374" fill="url(#urGemMid${suf})" opacity="0.7"/>
          <polygon points="300,344 300,400 274,374 289,328" fill="url(#urGemMid${suf})" opacity="0.72"/>
        </g>
        <g transform="translate(0.9 1.1)" fill="none" stroke="${bevelDark}" stroke-width="1.05" opacity="0.54">
          <polygon points="11,72 26,26 72,11 228,11 274,26 289,72 289,328 274,374 228,389 72,389 26,374 11,328"/>
          <polygon points="19,86 34,34 86,19 214,19 266,34 281,86 281,314 266,366 214,381 86,381 34,366 19,314" opacity="0.65"/>
        </g>
        <g fill="none" stroke="url(#urRidge${suf})" stroke-width="0.88" opacity="0.9">
          <polygon points="11,72 26,26 72,11 228,11 274,26 289,72 289,328 274,374 228,389 72,389 26,374 11,328"/>
          <polygon points="19,86 34,34 86,19 214,19 266,34 281,86 281,314 266,366 214,381 86,381 34,366 19,314" stroke-width="0.62" opacity="0.76"/>
          <line x1="0" y1="0" x2="34" y2="34"/><line x1="300" y1="0" x2="266" y2="34"/>
          <line x1="0" y1="400" x2="34" y2="366"/><line x1="300" y1="400" x2="266" y2="366"/>
          <line x1="56" y1="0" x2="86" y2="19"/><line x1="244" y1="0" x2="214" y2="19"/>
          <line x1="0" y1="56" x2="19" y2="86"/><line x1="300" y1="56" x2="281" y2="86"/>
        </g>
        <g fill="${bevelHi}" class="gem-vertex-flare">
          <path d="M26 20 l1 5 5 1-5 1-1 5-1-5-5-1 5-1z"/>
          <path d="M274 20 l1 5 5 1-5 1-1 5-1-5-5-1 5-1z"/>
          <path d="M26 369 l0.85 4.2 4.2 0.85-4.2 0.85-0.85 4.2-0.85-4.2-4.2-0.85 4.2-0.85z" opacity="0.78"/>
          <path d="M274 369 l0.85 4.2 4.2 0.85-4.2 0.85-0.85 4.2-0.85-4.2-4.2-0.85 4.2-0.85z" opacity="0.78"/>
        </g>`;
    } else {
      // 4. 月下昙 · 月穹拱形垫形切 (Celestial Cushion Arch Cabochon-Facet Cut)
      facetMarkup = `
        <g class="gem-flash-a">
          <path d="M0 0 L150 0 Q72 8 38 42 Q12 72 10 140 L0 140 Z" fill="url(#urGemHi${suf})" opacity="0.68"/>
          <path d="M300 260 L290 260 Q288 328 262 358 Q228 392 150 400 L300 400 Z" fill="url(#urGemFire${suf})" opacity="0.58"/>
          <polygon points="0,0 92,0 38,42" fill="url(#urGemFire${suf})" opacity="0.62"/>
          <polygon points="0,0 38,42 0,92" fill="url(#urGemHi${suf})" opacity="0.65"/>
        </g>
        <g class="gem-flash-b">
          <path d="M300 0 L150 0 Q228 8 262 42 Q288 72 290 140 L300 140 Z" fill="url(#urGemMid${suf})" opacity="0.68"/>
          <path d="M0 260 L10 260 Q12 328 38 358 Q72 392 150 400 L0 400 Z" fill="url(#urGemMid${suf})" opacity="0.6"/>
          <polygon points="300,0 208,0 262,42" fill="url(#urGemHi${suf})" opacity="0.65"/>
          <polygon points="300,0 262,42 300,92" fill="url(#urGemMid${suf})" opacity="0.62"/>
        </g>
        <g transform="translate(0.9 1.1)" fill="none" stroke="${bevelDark}" stroke-width="1.05" opacity="0.48">
          <path d="M150 12 Q226 14 260 44 Q288 74 288 150 L288 250 Q288 326 260 356 Q226 386 150 388 Q74 386 40 356 Q12 326 12 250 L12 150 Q12 74 40 44 Q74 14 150 12 Z"/>
        </g>
        <g fill="none" stroke="url(#urRidge${suf})" stroke-width="0.86" opacity="0.9">
          <path d="M150 12 Q226 14 260 44 Q288 74 288 150 L288 250 Q288 326 260 356 Q226 386 150 388 Q74 386 40 356 Q12 326 12 250 L12 150 Q12 74 40 44 Q74 14 150 12 Z"/>
          <path d="M150 22 Q220 24 252 52 Q278 80 278 150 L278 250 Q278 320 252 348 Q220 376 150 378 Q80 376 48 348 Q22 320 22 250 L22 150 Q22 80 48 52 Q80 24 150 22 Z" stroke-width="0.58" opacity="0.68"/>
          <line x1="0" y1="0" x2="48" y2="52"/><line x1="300" y1="0" x2="252" y2="52"/>
          <line x1="0" y1="400" x2="48" y2="348"/><line x1="300" y1="400" x2="252" y2="348"/>
          <line x1="150" y1="0" x2="150" y2="22"/><line x1="150" y1="378" x2="150" y2="400"/>
        </g>
        <g fill="${bevelHi}" class="gem-vertex-flare">
          <path d="M40 38 l0.9 5 5 0.9-5 0.9-0.9 5-0.9-5-5-0.9 5-0.9z"/>
          <path d="M260 38 l0.9 5 5 0.9-5 0.9-0.9 5-0.9-5-5-0.9 5-0.9z"/>
          <path d="M150 7 l0.85 4.4 4.4 0.85-4.4 0.85-0.85 4.4-0.85-4.4-4.4-0.85 4.4-0.85z" opacity="0.82"/>
        </g>`;
    }

    return `
      <div class="ur-gem-glass-ring ${themeCls}" aria-hidden="true"></div>
      <div class="ur-gem-dispersion ${themeCls}" aria-hidden="true"></div>
      <div class="ur-gem-caustic ${themeCls}" aria-hidden="true"></div>
      <svg viewBox="0 0 300 400" preserveAspectRatio="none" class="ur-prism-facets ${themeCls}" aria-hidden="true">
        <defs>
          <linearGradient id="urGemHi${suf}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${pA1}" stop-opacity="0.68"/>
            <stop offset="38%" stop-color="${pA2}" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="${pA1}" stop-opacity="0.04"/>
          </linearGradient>
          <linearGradient id="urGemMid${suf}" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${pB1}" stop-opacity="0.44"/>
            <stop offset="52%" stop-color="${pB2}" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="${pC1}" stop-opacity="0.32"/>
          </linearGradient>
          <linearGradient id="urGemFire${suf}" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="${pDisp1}" stop-opacity="0.4"/>
            <stop offset="48%" stop-color="${pA1}" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="${pDisp2}" stop-opacity="0.38"/>
          </linearGradient>
          <linearGradient id="urRidge${suf}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bevelHi}" stop-opacity="0.96"/>
            <stop offset="35%" stop-color="${pDisp1}" stop-opacity="0.6"/>
            <stop offset="68%" stop-color="${pDisp2}" stop-opacity="0.56"/>
            <stop offset="100%" stop-color="${bevelHi}" stop-opacity="0.88"/>
          </linearGradient>
        </defs>
        ${facetMarkup}
      </svg>
      <div class="ur-emboss-bevel ${themeCls}" aria-hidden="true"></div>
      <div class="ur-glitter-dust ${themeCls}" aria-hidden="true"></div>
      <div class="ur-glitter-stars" aria-hidden="true">
        ${flecks.map((f) => `<span class="ur-glitter-fleck" style="left:${f.l}%;top:${f.t}%;font-size:${f.s}px;color:${f.c};animation-duration:${f.dur}s;animation-delay:-${f.d}s;">✦</span>`).join('')}
      </div>
    `;
  }

  // Exclusive Bespoke Living Effects for each of the 4 UR Cards:
  // 1. 彼岸花 (spider_lily): Dancing Crimson Silk Petals (绯红花瓣飘舞)
  // 2. 雪莲 (snow_lotus): Drifting Crystalline Snowflakes (冰晶雪花飘落)
  // 3. 月下昙 (moon_epiphyllum): Rising Moonlit Golden Pollen & Fireflies (月华金粉与萤火浮升)
  // 4. 世界树幼苗 (world_tree): Swirling Gilded Antique-Gold Leaves (鎏金神叶回旋飘舞)
  function renderURPetalsHTML(plant) {
    if (!plant || plant.rarity !== 'UR') return '';

    if (plant.id === 'spider_lily') {
      const shapes = [
        {
          body: 'M2 13 C 8 5, 16 2, 26 4 C 31 5, 34 8, 36 6 C 32 12, 24 16, 15 15 C 9 14.5, 5 15, 2 13 Z',
          vein: 'M4 12.2 C 12 7.5, 22 6.5, 33 7.2',
          hi:   'M4 11.4 C 10 5.6, 18 3.6, 28 4.8'
        },
        {
          body: 'M3 8 C 9 2, 20 1, 29 7 C 33 9.5, 35 12, 33 14 C 26 11, 18 14, 10 13 C 6 12.5, 3 10.5, 3 8 Z',
          vein: 'M5 8.8 C 14 5.5, 23 6.5, 32 11.5',
          hi:   'M5 7.4 C 11 3, 21 2.4, 29 7.2'
        },
        {
          body: 'M2 11 C 7 6, 14 7, 21 3 C 26 0.5, 32 2, 35 6 C 29 11, 22 15, 13 14 C 7 13.5, 4 13, 2 11 Z',
          vein: 'M4 10.6 C 12 8.2, 22 6.5, 32 5.6',
          hi:   'M5 9.5 C 12 6.4, 20 3.2, 31 3.8'
        }
      ];
      const petals = [
        { l: 10, s: 22, d: 0.4, dur: 7.6, sway: 3.1, rot: -20, sh: 0, depth: 'fg' },
        { l: 26, s: 15, d: 3.2, dur: 9.4, sway: 3.8, rot: 26,  sh: 1, depth: 'mid' },
        { l: 44, s: 20, d: 1.7, dur: 8.2, sway: 3.3, rot: -14, sh: 2, depth: 'fg' },
        { l: 62, s: 13, d: 5.1, dur: 10.2, sway: 4.1, rot: 34, sh: 0, depth: 'far' },
        { l: 76, s: 23, d: 2.3, dur: 7.2, sway: 2.9, rot: -26, sh: 1, depth: 'fg' },
        { l: 88, s: 16, d: 6.2, dur: 8.8, sway: 3.5, rot: 18,  sh: 2, depth: 'mid' },
        { l: 34, s: 12, d: 4.5, dur: 10.6, sway: 4.3, rot: -8, sh: 0, depth: 'far' },
        { l: 55, s: 17, d: 1.0, dur: 8.5, sway: 3.4, rot: 22,  sh: 1, depth: 'mid' }
      ];
      const pUid = ++svgUid;
      return `
        <div class="ur-falling-petals" aria-hidden="true">
          ${petals.map((pt, idx) => {
            const sp = shapes[pt.sh];
            const pid = `upetC_${pUid}_${idx}`;
            return `
            <span class="ur-petal-wrap depth-${pt.depth}" style="left:${pt.l}%;animation-duration:${pt.dur}s;animation-delay:-${pt.d}s;">
              <svg viewBox="0 0 38 18" class="ur-petal-svg" style="width:${pt.s}px;animation-duration:${pt.sway}s;animation-delay:-${(pt.d * 0.7).toFixed(1)}s;--p-rot:${pt.rot}deg;">
                <defs>
                  <linearGradient id="${pid}" x1="0" y1="0" x2="1" y2="0.8">
                    <stop offset="0%" stop-color="#ff9a92"/>
                    <stop offset="28%" stop-color="#eb384a"/>
                    <stop offset="72%" stop-color="#b8162c"/>
                    <stop offset="100%" stop-color="#5e0715"/>
                  </linearGradient>
                </defs>
                <path d="${sp.body}" fill="url(#${pid})" stroke="#ffdcd2" stroke-opacity="0.56" stroke-width="0.55"/>
                <path d="${sp.vein}" fill="none" stroke="#ffd4c8" stroke-opacity="0.48" stroke-width="0.6" stroke-linecap="round"/>
                <path d="${sp.hi}" fill="none" stroke="#fff4ec" stroke-opacity="0.42" stroke-width="0.5" stroke-linecap="round"/>
              </svg>
            </span>`;
          }).join('')}
        </div>
      `;
    }

    if (plant.id === 'snow_lotus') {
      // 2. 雪莲 · 冰晶雪花轻盈飘落 (6-point crystalline snowflakes + tiny frost diamonds)
      const flakes = [
        { l: 12, s: 15, d: 0.6, dur: 9.2,  sway: 3.8, kind: 'hex',  depth: 'fg' },
        { l: 28, s: 10, d: 4.1, dur: 11.4, sway: 4.6, kind: 'star', depth: 'mid' },
        { l: 46, s: 14, d: 2.0, dur: 9.8,  sway: 4.1, kind: 'hex',  depth: 'fg' },
        { l: 64, s: 8,  d: 6.2, dur: 12.6, sway: 5.0, kind: 'dot',  depth: 'far' },
        { l: 78, s: 16, d: 1.4, dur: 8.8,  sway: 3.6, kind: 'hex',  depth: 'fg' },
        { l: 88, s: 11, d: 5.3, dur: 10.6, sway: 4.3, kind: 'star', depth: 'mid' },
        { l: 36, s: 8,  d: 7.4, dur: 13.0, sway: 5.2, kind: 'dot',  depth: 'far' },
        { l: 56, s: 12, d: 3.1, dur: 10.2, sway: 4.0, kind: 'star', depth: 'mid' }
      ];
      return `
        <div class="ur-falling-petals ur-snow-layer" aria-hidden="true">
          ${flakes.map((fl) => `
            <span class="ur-petal-wrap depth-${fl.depth}" style="left:${fl.l}%;animation-duration:${fl.dur}s;animation-delay:-${fl.d}s;">
              <svg viewBox="0 0 24 24" class="ur-snow-svg" style="width:${fl.s}px;animation-duration:${fl.sway}s;animation-delay:-${(fl.d * 0.6).toFixed(1)}s;">
                ${fl.kind === 'hex' ? `
                  <g stroke="#eefaff" stroke-width="1.25" stroke-linecap="round" fill="none" opacity="0.92">
                    <line x1="12" y1="2" x2="12" y2="22"/>
                    <line x1="3.3" y1="7" x2="20.7" y2="17"/>
                    <line x1="3.3" y1="17" x2="20.7" y2="7"/>
                    <polyline points="9.5,4.8 12,7 14.5,4.8"/>
                    <polyline points="9.5,19.2 12,17 14.5,19.2"/>
                    <polyline points="5.2,10.5 7.5,9.5 6.8,6.8"/>
                    <polyline points="18.8,13.5 16.5,14.5 17.2,17.2"/>
                    <polyline points="5.2,13.5 7.5,14.5 6.8,17.2"/>
                    <polyline points="18.8,10.5 16.5,9.5 17.2,6.8"/>
                  </g>
                  <circle cx="12" cy="12" r="2" fill="#ffffff" opacity="0.95"/>
                ` : fl.kind === 'star' ? `
                  <path d="M12 2 L13.8 9.2 L21 12 L13.8 14.8 L12 22 L10.2 14.8 L3 12 L10.2 9.2 Z" fill="#e6f8ff" stroke="#ffffff" stroke-width="0.6" opacity="0.9"/>
                  <circle cx="12" cy="12" r="2.2" fill="#ffffff"/>
                ` : `
                  <polygon points="12,4 18,12 12,20 6,12" fill="#d8f4ff" opacity="0.82"/>
                `}
              </svg>
            </span>
          `).join('')}
        </div>
      `;
    }

    if (plant.id === 'moon_epiphyllum') {
      // 3. 月下昙 · 月华金粉与萤火浮升 (Rising luminous golden pollen & moonlit fireflies)
      const motes = [
        { l: 18, s: 5.5, d: 0.3, dur: 6.8, c: '#fff8dc', glow: 'rgba(255,244,196,0.9)',  kind: 'orb' },
        { l: 30, s: 8.0, d: 2.4, dur: 8.2, c: '#fae298', glow: 'rgba(250,224,148,0.85)', kind: 'star' },
        { l: 44, s: 4.5, d: 1.2, dur: 7.4, c: '#d2faf4', glow: 'rgba(184,244,236,0.88)', kind: 'orb' },
        { l: 54, s: 6.0, d: 4.1, dur: 6.5, c: '#fff9e6', glow: 'rgba(255,248,214,0.92)', kind: 'orb' },
        { l: 66, s: 7.5, d: 2.9, dur: 8.6, c: '#fce6a6', glow: 'rgba(252,230,166,0.85)', kind: 'star' },
        { l: 76, s: 4.0, d: 5.0, dur: 7.9, c: '#ffffff', glow: 'rgba(255,255,255,0.9)',  kind: 'orb' },
        { l: 24, s: 3.5, d: 3.7, dur: 9.0, c: '#b8f4ec', glow: 'rgba(184,244,236,0.8)',  kind: 'orb' },
        { l: 60, s: 3.8, d: 0.9, dur: 8.4, c: '#ffe8a8', glow: 'rgba(255,232,168,0.85)', kind: 'orb' },
        { l: 82, s: 6.5, d: 1.8, dur: 7.6, c: '#fff5d4', glow: 'rgba(255,245,212,0.88)', kind: 'star' },
        { l: 40, s: 4.8, d: 4.8, dur: 7.1, c: '#fffdf2', glow: 'rgba(255,250,224,0.92)', kind: 'orb' }
      ];
      return `
        <div class="ur-falling-petals ur-moon-layer" aria-hidden="true">
          ${motes.map((m) => `
            <span class="ur-moon-mote ${m.kind === 'star' ? 'is-star' : ''}" style="left:${m.l}%;${m.kind === 'star' ? `font-size:${m.s}px;color:${m.c};text-shadow:0 0 8px ${m.glow};` : `width:${m.s}px;height:${m.s}px;background:${m.c};box-shadow:0 0 ${m.s * 2.4}px ${m.glow};`}animation-duration:${m.dur}s;animation-delay:-${m.d}s;">${m.kind === 'star' ? '✦' : ''}</span>
          `).join('')}
        </div>
      `;
    }

    if (plant.id === 'world_tree') {
      // 4. 世界树幼苗 · 鎏金神叶回旋飘舞 (Swirling gilded antique-gold & emerald leaves)
      const leaves = [
        { l: 14, s: 18, d: 0.5, dur: 8.4,  sway: 3.4, rot: -18, tone: 'gold',    depth: 'fg' },
        { l: 30, s: 13, d: 3.6, dur: 10.2, sway: 4.2, rot: 28,  tone: 'emerald', depth: 'mid' },
        { l: 48, s: 17, d: 1.9, dur: 8.8,  sway: 3.6, rot: -12, tone: 'gold',    depth: 'fg' },
        { l: 64, s: 12, d: 5.4, dur: 11.0, sway: 4.5, rot: 34,  tone: 'gold',    depth: 'far' },
        { l: 78, s: 19, d: 2.6, dur: 8.0,  sway: 3.2, rot: -24, tone: 'gold',    depth: 'fg' },
        { l: 86, s: 14, d: 6.5, dur: 9.6,  sway: 3.9, rot: 16,  tone: 'emerald', depth: 'mid' },
        { l: 38, s: 11, d: 4.8, dur: 11.4, sway: 4.7, rot: -8,  tone: 'gold',    depth: 'far' }
      ];
      const lUid = ++svgUid;
      return `
        <div class="ur-falling-petals ur-gilded-layer" aria-hidden="true">
          ${leaves.map((lf, idx) => {
            const lid = `uleafG_${lUid}_${idx}`;
            const isGold = lf.tone === 'gold';
            return `
            <span class="ur-petal-wrap depth-${lf.depth}" style="left:${lf.l}%;animation-duration:${lf.dur}s;animation-delay:-${lf.d}s;">
              <svg viewBox="0 0 32 18" class="ur-petal-svg" style="width:${lf.s}px;animation-duration:${lf.sway}s;animation-delay:-${(lf.d * 0.7).toFixed(1)}s;--p-rot:${lf.rot}deg;">
                <defs>
                  <linearGradient id="${lid}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${isGold ? '#fff5cc' : '#c4f2d4'}"/>
                    <stop offset="48%" stop-color="${isGold ? '#e4b24e' : '#58a87c'}"/>
                    <stop offset="100%" stop-color="${isGold ? '#784e14' : '#1e4a38'}"/>
                  </linearGradient>
                </defs>
                <path d="M2 10 C 8 2, 20 1, 30 8 C 22 16, 10 17, 2 10 Z" fill="url(#${lid})" stroke="${isGold ? '#fff4cc' : '#d8f8e4'}" stroke-opacity="0.55" stroke-width="0.55"/>
                <path d="M3 10 Q 16 7.5 28 8.2" fill="none" stroke="${isGold ? '#fff7d8' : '#e4fff0'}" stroke-opacity="0.5" stroke-width="0.6" stroke-linecap="round"/>
              </svg>
            </span>`;
          }).join('')}
        </div>
      `;
    }

    return '';
  }

  // Multi-layer parallax Tarot card window with distinct SR / SSR / UR dynamic flash & etched foil effects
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
    const themeCls = isUR && plant.urTheme ? `theme-${plant.urTheme}` : '';
    if (plant.artRaster) {
      return `
        <div class="depth-raster-layer">
          <img src="${plant.image}" alt="${alt}" class="plant-artwork-img ${lockCls}" loading="lazy" draggable="false" />
        </div>
        ${isUR ? renderURPetalsHTML(plant) : ''}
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
        ${isSR ? `<div class="holo-foil foil-sr"></div>` : ''}
        ${isSSR ? `<div class="holo-foil foil-ssr"></div><div class="holo-sparkles sparkles-gold"></div>` : ''}
        ${isUR ? `${renderURFlashPatternHTML(plant)}<div class="holo-foil foil-ur ${themeCls}"></div><div class="holo-prism-beam ${themeCls}"></div>` : ''}
        <div class="card-glare"></div>
      `;
    }
    return `
      <div class="depth-bg-layer">
        <img src="${bgSrc}" alt="" class="plant-artwork-img ${lockCls}" loading="lazy" draggable="false" />
      </div>
      ${isUR ? renderURAstrolabeSVG(plant) : ''}
      <div class="depth-plant-layer">
        ${isUR
          ? `<div class="ur-plant-bob ${themeCls}"><img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" loading="lazy" draggable="false" /></div>`
          : `<img src="${fgSrc}" alt="${alt}" class="plant-cutout-img ${lockCls}" loading="lazy" draggable="false" />`}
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
      ${isSR ? `<div class="holo-foil foil-sr"></div>` : ''}
      ${isSSR ? `<div class="holo-foil foil-ssr"></div><div class="holo-sparkles sparkles-gold"></div>` : ''}
      ${isUR ? `${renderURFlashPatternHTML(plant)}<div class="holo-foil foil-ur ${themeCls}"></div><div class="holo-prism-beam ${themeCls}"></div>` : ''}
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
