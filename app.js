// 植遇手账 · Botanical Gacha Core Engine & UI Controller

(function () {
  const SAVE_KEY = 'botanical_gacha_save_v1';
  const DATA = window.BOTANICAL_DATA;
  const ART = window.BotanicalArt;
  const AUDIO = window.BotanicalAudio;

  // --- State ---
  function createDefaultState() {
    return {
      dewdrops: 1200,
      pollen: 30,
      sunTickets: 2,
      activeBannerId: 'limited_moon',
      featuredPlantId: 'moon_epiphyllum',
      owned: {
        daisy: { count: 1, stars: 1, obtainedAt: Date.now() }
      },
      planted: ['daisy', null, null, null, null, null],
      pendingDew: [4, 0, 0, 0, 0, 0],
      waterCooldownUntil: 0,
      pity: {
        limited_moon: { ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false },
        standard_seasons: { ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false },
        sprout_pollen: { ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false }
      },
      history: [],
      stats: {
        totalPulls: 0,
        gardenDewCollected: 0
      },
      checkin: {
        streakDay: 0, // 0..6 index completed
        lastDate: ''
      },
      claimedAchievements: [],
      muted: false,
      lastTickTs: Date.now()
    };
  }

  let state = loadState();
  let currentTab = 'summon';
  let almanacRarityFilter = 'ALL';
  let pickerSlotIndex = null;

  // Reveal session state
  let lastPullResults = [];
  let lastPullCount = 1;
  let lastBannerId = 'limited_moon';
  let seedOpening = false;
  let revealSplashQueue = [];
  let revealedSet = new Set();

  // --- Persistence ---
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      const merged = {
        ...base,
        ...parsed,
        owned: parsed.owned || base.owned,
        planted: Array.isArray(parsed.planted) && parsed.planted.length === 6 ? parsed.planted : base.planted,
        pendingDew: Array.isArray(parsed.pendingDew) && parsed.pendingDew.length === 6 ? parsed.pendingDew : base.pendingDew,
        pity: { ...base.pity, ...(parsed.pity || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        checkin: { ...base.checkin, ...(parsed.checkin || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : [],
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : []
      };
      // Apply offline garden growth (capped at 4 hours)
      const now = Date.now();
      const elapsedSec = Math.min(4 * 3600, Math.max(0, (now - (merged.lastTickTs || now)) / 1000));
      if (elapsedSec > 5) {
        merged.planted.forEach((pid, idx) => {
          if (!pid || !merged.owned[pid]) return;
          const plant = DATA.getPlantById(pid);
          if (!plant) return;
          const perSec = DATA.getDewRateForOwned(plant, merged.owned[pid]) / 60;
          const maxCap = Math.max(60, Math.round(DATA.getDewRateForOwned(plant, merged.owned[pid]) * 20));
          merged.pendingDew[idx] = Math.min(maxCap, (merged.pendingDew[idx] || 0) + perSec * elapsedSec);
        });
      }
      merged.lastTickTs = now;
      AUDIO.setMuted(!!merged.muted);
      return merged;
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    state.lastTickTs = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  // --- Helpers ---
  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function showToast(msg) {
    const box = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.3s, transform 0.3s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      setTimeout(() => el.remove(), 320);
    }, 2200);
  }

  function spawnFloatPop(text, x, y) {
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  function getActiveBanner() {
    return DATA.BANNERS.find((b) => b.id === state.activeBannerId) || DATA.BANNERS[0];
  }

  function getTotalGardenRate() {
    let total = 0;
    state.planted.forEach((pid) => {
      if (!pid || !state.owned[pid]) return;
      total += DATA.getDewRateForOwned(DATA.getPlantById(pid), state.owned[pid]);
    });
    return total;
  }

  function starString(n) {
    return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
  }

  function getStarUpgradeCost(plant, currentStars) {
    const base = DATA.RARITY_CONFIG[plant.rarity].starCostBase;
    return Math.round(base * (currentStars * 0.85));
  }

  // --- Resource & Badge Rendering ---
  function renderTopBar() {
    document.getElementById('dewCount').textContent = Math.floor(state.dewdrops);
    document.getElementById('pollenCount').textContent = Math.floor(state.pollen);
    document.getElementById('ticketCount').textContent = state.sunTickets;
    document.getElementById('soundToggleBtn').textContent = state.muted ? '🔇' : '🔊';

    const ownedCount = Object.keys(state.owned).length;
    document.getElementById('almanacProgressChip').textContent = `${ownedCount}/${DATA.PLANTS.length}`;

    // Garden dot if >= 10 dew waiting
    const totalPending = state.pendingDew.reduce((a, b) => a + Math.floor(b || 0), 0);
    document.getElementById('gardenBadge').classList.toggle('hidden', totalPending < 10);

    // Market dot if check-in available or achievement ready
    const canCheckin = state.checkin.lastDate !== todayKey();
    const hasReadyAch = DATA.ACHIEVEMENTS.some(
      (a) => !state.claimedAchievements.includes(a.id) && a.check(state)
    );
    document.getElementById('marketBadge').classList.toggle('hidden', !canCheckin && !hasReadyAch);
  }

  // --- Navigation ---
  function switchTab(tab) {
    currentTab = tab;
    AUDIO.playClick();
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tab}`);
    });
    if (tab === 'summon') renderSummonTab();
    if (tab === 'garden') renderGardenTab();
    if (tab === 'almanac') renderAlmanacTab();
    if (tab === 'market') renderMarketTab();
  }

  // --- TAB 1: SUMMON CONSERVATORY ---
  function renderSummonTab() {
    const sel = document.getElementById('bannerSelector');
    sel.innerHTML = DATA.BANNERS.map((b) => `
      <button class="banner-pill ${b.id === state.activeBannerId ? 'active' : ''}" data-banner="${b.id}">
        <div>
          <div class="banner-pill-title">${b.name}</div>
          <div class="banner-pill-sub">${b.subtitle}</div>
        </div>
        <span class="banner-pill-tag">${b.tag}</span>
      </button>
    `).join('');

    sel.querySelectorAll('.banner-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        AUDIO.playClick();
        state.activeBannerId = btn.dataset.banner;
        saveState();
        renderSummonTab();
      });
    });

    const banner = getActiveBanner();
    const pity = state.pity[banner.id] || { ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false };
    const stage = document.getElementById('summonStage');
    stage.className = `summon-stage ${banner.themeClass}`;

    // Determine featured showcase plant
    let displayPlant = null;
    if (banner.featuredUR.length > 0) {
      displayPlant = DATA.getPlantById(banner.featuredUR[0]);
    } else if (state.owned[state.featuredPlantId]) {
      displayPlant = DATA.getPlantById(state.featuredPlantId);
    } else {
      displayPlant = DATA.getPlantById('lily_of_valley');
    }

    const canUseTicket1 = banner.ticketAllowed && state.sunTickets >= 1;
    const canUseTicket10 = banner.ticketAllowed && state.sunTickets >= 10;
    const currencyIcon = banner.currency === 'pollen' ? '✨' : '💧';
    const currencyName = banner.currency === 'pollen' ? '花粉' : '晨露';

    const singleCostText = canUseTicket1 ? '🎫 日光券 ×1' : `${currencyIcon} ${currencyName} ×${banner.costSingle}`;
    const tenCostText = canUseTicket10 ? '🎫 日光券 ×10' : `${currencyIcon} ${currencyName} ×${banner.costTen}`;

    const upChips = [
      ...banner.featuredUR.map((id) => DATA.getPlantById(id)),
      ...banner.featuredSSR.map((id) => DATA.getPlantById(id))
    ].filter(Boolean);

    stage.innerHTML = `
      <div class="stage-info">
        <div class="stage-badge-row">
          <span class="stage-badge">${banner.tag}</span>
          ${banner.id === 'limited_moon' && pity.guaranteedUR ? `<span class="stage-guarantee-badge">下次 UR 必中当期 UP！</span>` : ''}
          ${banner.id === 'limited_moon' && pity.guaranteedSSR ? `<span class="stage-guarantee-badge">下次 SSR 必中 UP！</span>` : ''}
        </div>
        <h2 class="stage-title">${banner.name}</h2>
        <div class="stage-subtitle">${banner.subtitle}</div>
        <p class="stage-desc">${banner.description}</p>

        ${upChips.length ? `
          <div class="up-strip">
            ${upChips.map((p) => `
              <button class="up-chip" data-inspect="${p.id}">
                <span class="up-chip-r ${p.rarity}">${p.rarity}</span>
                <span>${p.name}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}

        ${banner.pityUR > 0 ? `
          <div class="pity-box">
            <div class="pity-row">
              <span class="pity-row-label">SSR 瑰丽保底</span>
              <div class="pity-bar"><div class="pity-fill ssr" style="width:${Math.min(100, (pity.ssr / banner.pitySSR) * 100)}%"></div></div>
              <span class="pity-num">${pity.ssr} / ${banner.pitySSR}</span>
            </div>
            <div class="pity-row">
              <span class="pity-row-label">UR 传说保底</span>
              <div class="pity-bar"><div class="pity-fill ur" style="width:${Math.min(100, (pity.ur / banner.pityUR) * 100)}%"></div></div>
              <span class="pity-num">${pity.ur} / ${banner.pityUR}</span>
            </div>
          </div>
        ` : `
          <div class="pity-box">
            <div class="pity-row">
              <span style="color:var(--ink-soft);font-size:12.5px;">✨ 花粉祈愿池：每 10 抽可轻松获取大量 R/N 与珍稀 SR 种苗，适合快速升星提升花房产露。</span>
            </div>
          </div>
        `}

        <div class="pull-buttons">
          <button class="btn-pull btn-pull-single" id="pullOneBtn">
            <span class="btn-pull-main">播种 ×1</span>
            <span class="btn-pull-cost">${singleCostText}</span>
          </button>
          <button class="btn-pull btn-pull-ten" id="pullTenBtn">
            <span class="btn-pull-main">十连绽放 ×10</span>
            <span class="btn-pull-cost">${tenCostText}</span>
          </button>
        </div>

        <div class="stage-links">
          <button class="btn btn-subtle" id="openRatesBtn">📊 概率公示与保底说明</button>
          <button class="btn btn-subtle" id="openHistoryBtn">📜 抽卡记录</button>
        </div>
      </div>

      <div class="stage-visual">
        <div class="stage-pedestal">
          <div class="pedestal-halo"></div>
          <div class="pedestal-ring"></div>
          <div class="stage-plant-wrap" id="stageShowcasePlant" title="点击查看植物详情">
            ${ART.renderPlantSVG(displayPlant)}
          </div>
          <div class="stage-caption">
            ${DATA.RARITY_CONFIG[displayPlant.rarity].code} · ${displayPlant.name}
          </div>
        </div>
      </div>
    `;

    document.getElementById('pullOneBtn').addEventListener('click', () => executePull(1));
    document.getElementById('pullTenBtn').addEventListener('click', () => executePull(10));
    document.getElementById('openRatesBtn').addEventListener('click', () => openRatesModal(banner));
    document.getElementById('openHistoryBtn').addEventListener('click', openHistoryModal);
    document.getElementById('stageShowcasePlant').addEventListener('click', () => openDetailModal(displayPlant.id));

    stage.querySelectorAll('[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => openDetailModal(el.dataset.inspect));
    });
  }

  // --- Gacha Core Algorithm ---
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function rollSinglePlant(banner, forceMinSR = false) {
    const pity = state.pity[banner.id];
    let rarity = 'N';

    if (banner.pityUR > 0 && pity.ur >= banner.pityUR - 1) {
      rarity = 'UR';
    } else if (banner.pitySSR > 0 && pity.ssr >= banner.pitySSR - 1) {
      rarity = Math.random() < 0.14 ? 'UR' : 'SSR';
    } else {
      const r = Math.random();
      let acc = 0;
      for (const code of ['UR', 'SSR', 'SR', 'R', 'N']) {
        acc += banner.rates[code] || 0;
        if (r < acc) {
          rarity = code;
          break;
        }
      }
      if (forceMinSR && (rarity === 'R' || rarity === 'N')) {
        rarity = 'SR';
      }
    }

    // Select plant inside rarity pool (with 50/50 UP logic for limited_moon)
    let plant = null;
    let isUpHit = false;
    if (banner.id === 'limited_moon' && rarity === 'UR') {
      if (pity.guaranteedUR || Math.random() < 0.5) {
        plant = DATA.getPlantById(pickRandom(banner.featuredUR));
        pity.guaranteedUR = false;
        isUpHit = true;
      } else {
        const offPool = DATA.getPlantsByRarity('UR').filter((p) => !banner.featuredUR.includes(p.id));
        plant = pickRandom(offPool.length ? offPool : DATA.getPlantsByRarity('UR'));
        pity.guaranteedUR = true;
      }
    } else if (banner.id === 'limited_moon' && rarity === 'SSR') {
      if (pity.guaranteedSSR || Math.random() < 0.5) {
        plant = DATA.getPlantById(pickRandom(banner.featuredSSR));
        pity.guaranteedSSR = false;
        isUpHit = true;
      } else {
        const offPool = DATA.getPlantsByRarity('SSR').filter((p) => !banner.featuredSSR.includes(p.id));
        plant = pickRandom(offPool.length ? offPool : DATA.getPlantsByRarity('SSR'));
        pity.guaranteedSSR = true;
      }
    } else {
      plant = pickRandom(DATA.getPlantsByRarity(rarity));
    }

    // Update pity counters
    if (banner.pityUR > 0) {
      if (rarity === 'UR') {
        pity.ur = 0;
        pity.ssr = 0;
      } else if (rarity === 'SSR') {
        pity.ur += 1;
        pity.ssr = 0;
      } else {
        pity.ur += 1;
        pity.ssr += 1;
      }
    }

    // Grant plant or convert duplicate into Pollen
    const isNew = !state.owned[plant.id];
    let pollenGained = 0;
    if (isNew) {
      state.owned[plant.id] = { count: 1, stars: 1, obtainedAt: Date.now() };
      // Auto-plant if empty slot exists and user has < 3 planted early game
      const emptyIdx = state.planted.indexOf(null);
      if (emptyIdx !== -1 && state.planted.filter(Boolean).length < 3) {
        state.planted[emptyIdx] = plant.id;
      }
    } else {
      state.owned[plant.id].count += 1;
      pollenGained = DATA.RARITY_CONFIG[plant.rarity].pollenValue;
      state.pollen += pollenGained;
    }

    state.stats.totalPulls += 1;
    state.history.unshift({
      ts: Date.now(),
      bannerName: banner.name,
      plantId: plant.id,
      plantName: plant.name,
      rarity: plant.rarity,
      isUpHit,
      isNew
    });
    if (state.history.length > 60) state.history.length = 60;

    return { plant, isNew, pollenGained, isUpHit };
  }

  // Cleanly handle pull request with 10-pull SR guarantee
  function executePull(count) {
    const banner = getActiveBanner();
    const isTen = count === 10;

    if (banner.ticketAllowed && state.sunTickets >= count) {
      state.sunTickets -= count;
    } else if (banner.currency === 'dew') {
      const cost = isTen ? banner.costTen : banner.costSingle;
      if (state.dewdrops < cost) {
        showToast(`晨露不足！还需要 ${Math.ceil(cost - state.dewdrops)} 晨露，去花房收集或领成就吧～`);
        return;
      }
      state.dewdrops -= cost;
    } else {
      const cost = isTen ? banner.costTen : banner.costSingle;
      if (state.pollen < cost) {
        showToast(`花粉不足！还需要 ${Math.ceil(cost - state.pollen)} 花粉`);
        return;
      }
      state.pollen -= cost;
    }

    const results = [];
    for (let i = 0; i < count; i++) {
      const needSRGuarantee =
        isTen &&
        i === count - 1 &&
        banner.pityUR > 0 &&
        !results.some((r) => ['SR', 'SSR', 'UR'].includes(r.plant.rarity));
      results.push(rollSinglePlant(banner, needSRGuarantee));
    }

    saveState();
    renderTopBar();
    renderSummonTab();

    lastPullResults = results;
    lastPullCount = count;
    lastBannerId = banner.id;
    openRevealOverlay(results);
  }

  // --- Reveal Overlay & Seed Ceremony ---
  function getHighestRarity(results) {
    for (const code of DATA.RARITY_ORDER) {
      if (results.some((r) => r.plant.rarity === code)) return code;
    }
    return 'N';
  }

  function openRevealOverlay(results) {
    const overlay = document.getElementById('revealOverlay');
    const seedPhase = document.getElementById('seedPhase');
    const cardsPhase = document.getElementById('cardsPhase');
    const splash = document.getElementById('splashShowcase');
    const seedBtn = document.getElementById('seedTriggerBtn');

    revealedSet = new Set();
    revealSplashQueue = [];
    seedOpening = false;

    const highest = getHighestRarity(results);
    const highestCfg = DATA.RARITY_CONFIG[highest];

    document.getElementById('seedArtMount').innerHTML = ART.renderSeedPodSVG(highestCfg.accent);
    document.getElementById('seedHintText').textContent =
      highest === 'UR' ? '✨ 虹彩星芒涌动 · 轻触唤醒传说！' :
      highest === 'SSR' ? '🌟 鎏金花信闪烁 · 轻触唤醒瑰丽！' :
      highest === 'SR' ? '💜 紫罗兰微光 · 轻触唤醒珍稀！' :
      '🌱 轻触种子 · 唤醒绽放';

    seedBtn.classList.remove('opening');
    seedPhase.classList.remove('hidden');
    cardsPhase.classList.add('hidden');
    splash.classList.add('hidden');
    overlay.classList.remove('hidden');

    AUDIO.playPullStart();
    startRevealParticles(highestCfg.accent);
  }

  function triggerSeedOpen() {
    if (seedOpening) return;
    seedOpening = true;
    const highest = getHighestRarity(lastPullResults);
    const seedBtn = document.getElementById('seedTriggerBtn');
    seedBtn.classList.add('opening');
    AUDIO.playSeedOpen(highest);
    burstParticles(window.innerWidth / 2, window.innerHeight / 2, DATA.RARITY_CONFIG[highest].accent, highest === 'UR' ? 75 : 42);

    setTimeout(() => {
      document.getElementById('seedPhase').classList.add('hidden');
      showRevealCards();
    }, 480);
  }

  function showRevealCards() {
    const cardsPhase = document.getElementById('cardsPhase');
    const grid = document.getElementById('revealCardsGrid');
    const flipAllBtn = document.getElementById('flipAllBtn');
    const pullAgainBtn = document.getElementById('pullAgainBtn');

    cardsPhase.classList.remove('hidden');
    grid.className = `reveal-cards-grid ${lastPullResults.length === 1 ? 'single' : ''}`;
    flipAllBtn.classList.toggle('hidden', lastPullResults.length === 1);

    const banner = DATA.BANNERS.find((b) => b.id === lastBannerId) || getActiveBanner();
    pullAgainBtn.textContent = lastPullResults.length === 10 ? '再抽十连' : '再抽一次';
    document.getElementById('revealTitle').textContent = `${banner.name} · 本次相遇 (${lastPullResults.length})`;

    grid.innerHTML = lastPullResults.map((res, idx) => {
      const p = res.plant;
      const isHolo = p.rarity === 'UR' || p.rarity === 'SSR';
      return `
        <div class="flip-card" data-idx="${idx}">
          <div class="flip-inner">
            <div class="flip-face flip-back glow-${p.rarity}">
              <div style="font-size:28px;">🌿</div>
              <div style="font-size:12px;letter-spacing:2px;font-family:var(--serif);">${DATA.RARITY_CONFIG[p.rarity].code}</div>
            </div>
            <div class="flip-face flip-front rarity-${p.rarity} ${isHolo ? 'holo-sheen' : ''}">
              <div class="card-top-row">
                <span class="rarity-tag ${p.rarity}">${p.rarity}</span>
                ${res.isNew
                  ? `<span class="new-badge">NEW</span>`
                  : `<span class="dupe-badge">+${res.pollenGained}花粉</span>`}
              </div>
              <div class="reveal-card-art">${ART.renderPlantSVG(p)}</div>
              <div style="text-align:center;">
                <div class="reveal-card-name">${p.name}</div>
                <div class="reveal-card-sub">${p.habitat} · ${p.season}${res.isUpHit ? ' · UP!' : ''}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.flip-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.idx);
        flipSingleRevealCard(idx, card, true);
      });
    });

    // If single pull, auto-flip right away for instant gratification
    if (lastPullResults.length === 1) {
      setTimeout(() => {
        const card = grid.querySelector('.flip-card');
        if (card) flipSingleRevealCard(0, card, true);
      }, 180);
    }
  }

  function flipSingleRevealCard(idx, cardEl, allowSplash) {
    if (revealedSet.has(idx)) {
      openDetailModal(lastPullResults[idx].plant.id);
      return;
    }
    revealedSet.add(idx);
    cardEl.classList.add('flipped');
    const res = lastPullResults[idx];
    const p = res.plant;
    AUDIO.playCardFlip(p.rarity);

    const rect = cardEl.getBoundingClientRect();
    if (p.rarity === 'UR' || p.rarity === 'SSR' || p.rarity === 'SR') {
      burstParticles(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        DATA.RARITY_CONFIG[p.rarity].accent,
        p.rarity === 'UR' ? 45 : 24
      );
    }

    if (allowSplash && (p.rarity === 'UR' || (p.rarity === 'SSR' && res.isNew))) {
      enqueueSplash(p);
    }
  }

  function flipAllRevealCards() {
    const cards = Array.from(document.querySelectorAll('#revealCardsGrid .flip-card'));
    const unflipped = cards.filter((c) => !revealedSet.has(Number(c.dataset.idx)));
    if (!unflipped.length) return;
    unflipped.forEach((card, order) => {
      setTimeout(() => {
        const idx = Number(card.dataset.idx);
        flipSingleRevealCard(idx, card, false);
        if (order === unflipped.length - 1) {
          // After cascade, show splash for highest rare newly pulled
          const rares = lastPullResults
            .filter((r) => r.plant.rarity === 'UR' || (r.plant.rarity === 'SSR' && r.isNew))
            .sort((a, b) => DATA.RARITY_ORDER.indexOf(a.plant.rarity) - DATA.RARITY_ORDER.indexOf(b.plant.rarity));
          if (rares.length) {
            setTimeout(() => enqueueSplash(rares[0].plant), 360);
          }
        }
      }, order * 115);
    });
  }

  function enqueueSplash(plant) {
    revealSplashQueue.push(plant);
    if (document.getElementById('splashShowcase').classList.contains('hidden')) {
      showNextSplash();
    }
  }

  function showNextSplash() {
    const splash = document.getElementById('splashShowcase');
    if (!revealSplashQueue.length) {
      splash.classList.add('hidden');
      return;
    }
    const p = revealSplashQueue.shift();
    document.getElementById('splashRarityBadge').textContent = `${p.rarity} · ${DATA.RARITY_CONFIG[p.rarity].label}`;
    document.getElementById('splashArtMount').innerHTML = ART.renderPlantSVG(p);
    document.getElementById('splashName').textContent = p.name;
    document.getElementById('splashLatin').textContent = p.latinName;
    document.getElementById('splashQuote').textContent = `“${p.flowerLanguage}”`;
    splash.classList.remove('hidden');
    burstParticles(window.innerWidth / 2, window.innerHeight / 2, p.rarity === 'UR' ? '#fde047' : '#f59e0b', 65);
  }

  function closeRevealOverlay() {
    document.getElementById('revealOverlay').classList.add('hidden');
    document.getElementById('splashShowcase').classList.add('hidden');
    renderTopBar();
    if (currentTab === 'almanac') renderAlmanacTab();
    if (currentTab === 'garden') renderGardenTab();
    if (currentTab === 'market') renderMarketTab();
  }

  // --- TAB 2: INTERACTIVE GREENHOUSE ---
  function renderGardenTab() {
    document.getElementById('gardenTotalRate').textContent = getTotalGardenRate();
    const top = document.getElementById('shelfRowTop');
    const bottom = document.getElementById('shelfRowBottom');
    top.innerHTML = '';
    bottom.innerHTML = '';

    state.planted.forEach((pid, idx) => {
      const targetRow = idx < 3 ? top : bottom;
      const slot = document.createElement('div');
      if (!pid || !state.owned[pid]) {
        slot.className = 'garden-slot empty';
        slot.innerHTML = `
          <div class="empty-plus">+</div>
          <div class="empty-label">安置植物</div>
        `;
        slot.addEventListener('click', () => openPickerModal(idx));
      } else {
        const plant = DATA.getPlantById(pid);
        const owned = state.owned[pid];
        const rate = DATA.getDewRateForOwned(plant, owned);
        const dewReady = Math.floor(state.pendingDew[idx] || 0);
        slot.className = 'garden-slot';
        slot.innerHTML = `
          ${dewReady >= 2 ? `<button class="dew-bubble" data-collect="${idx}" title="点击采集晨露">💧 +${dewReady}</button>` : ''}
          <button class="garden-plant-btn" data-detail="${pid}" title="点击查看详情或更换">
            ${ART.renderPlantSVG(plant)}
          </button>
          <div class="garden-plate">
            <span>${plant.name}</span>
            <span class="card-stars" style="font-size:10px;">${'★'.repeat(owned.stars)}</span>
            <span class="garden-plate-rate">${rate}/分</span>
          </div>
        `;
        const bubble = slot.querySelector('[data-collect]');
        if (bubble) {
          bubble.addEventListener('click', (e) => {
            e.stopPropagation();
            collectSlotDew(idx, e.clientX, e.clientY);
          });
        }
        slot.querySelector('[data-detail]').addEventListener('click', () => openDetailModal(pid, idx));
      }
      targetRow.appendChild(slot);
    });

    updateWaterCooldownUI();
  }

  function collectSlotDew(idx, x, y) {
    const amount = Math.floor(state.pendingDew[idx] || 0);
    if (amount <= 0) return;
    state.pendingDew[idx] -= amount;
    state.dewdrops += amount;
    state.stats.gardenDewCollected += amount;
    AUDIO.playDewPop();
    spawnFloatPop(`+${amount} 晨露`, x, y);
    saveState();
    renderTopBar();
    renderGardenTab();
  }

  function collectAllDew() {
    let total = 0;
    state.pendingDew.forEach((v, idx) => {
      const n = Math.floor(v || 0);
      if (n > 0) {
        total += n;
        state.pendingDew[idx] -= n;
      }
    });
    if (total <= 0) {
      showToast('叶片上还没有凝结足够的晨露，再等一会儿吧～');
      return;
    }
    state.dewdrops += total;
    state.stats.gardenDewCollected += total;
    AUDIO.playDewPop();
    showToast(`💧 收获了 ${total} 滴新鲜晨露！`);
    saveState();
    renderTopBar();
    renderGardenTab();
  }

  function waterAllPlants() {
    const now = Date.now();
    if (now < state.waterCooldownUntil) {
      const wait = Math.ceil((state.waterCooldownUntil - now) / 1000);
      showToast(`花房湿润中，请 ${wait} 秒后再浇水～`);
      return;
    }
    const rate = getTotalGardenRate();
    if (rate <= 0) {
      showToast('请先在花房里种下植物吧！');
      return;
    }
    // Grant 2 minutes of dew bonus instantly!
    const bonus = Math.max(25, Math.round(rate * 2));
    state.dewdrops += bonus;
    state.stats.gardenDewCollected += bonus;
    state.waterCooldownUntil = now + 30000;
    AUDIO.playWater();
    showToast(`🚿 晨雾洒满玻璃花房！额外凝结了 +${bonus} 晨露`);
    saveState();
    renderTopBar();
    updateWaterCooldownUI();
  }

  function updateWaterCooldownUI() {
    const btn = document.getElementById('waterAllBtn');
    if (!btn) return;
    const rem = Math.ceil((state.waterCooldownUntil - Date.now()) / 1000);
    if (rem > 0) {
      btn.disabled = true;
      btn.textContent = `🚿 湿润中 (${rem}s)`;
    } else {
      btn.disabled = false;
      btn.textContent = '🚿 晨雾浇水';
    }
  }

  function openPickerModal(slotIdx) {
    pickerSlotIndex = slotIdx;
    const ownedIds = Object.keys(state.owned);
    const grid = document.getElementById('pickerGrid');
    grid.innerHTML = ownedIds.map((pid) => {
      const p = DATA.getPlantById(pid);
      const o = state.owned[pid];
      const plantedIdx = state.planted.indexOf(pid);
      return `
        <div class="specimen-card rarity-${p.rarity}" data-pick="${pid}">
          <div class="card-top-row">
            <span class="rarity-tag ${p.rarity}">${p.rarity}</span>
            <span class="card-stars">${'★'.repeat(o.stars)}</span>
          </div>
          <div class="card-art-box" style="width:96px;height:96px;">${ART.renderPlantSVG(p)}</div>
          <div class="card-name" style="font-size:13px;">${p.name}</div>
          <div class="card-meta">${DATA.getDewRateForOwned(p, o)} 晨露/分</div>
          ${plantedIdx !== -1 ? `<span class="card-planted-flag">已种</span>` : ''}
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-pick]').forEach((card) => {
      card.addEventListener('click', () => {
        const pid = card.dataset.pick;
        // If already planted elsewhere, swap cleanly
        const existingIdx = state.planted.indexOf(pid);
        if (existingIdx !== -1 && existingIdx !== pickerSlotIndex) {
          state.planted[existingIdx] = state.planted[pickerSlotIndex];
        }
        state.planted[pickerSlotIndex] = pid;
        AUDIO.playClick();
        closeModal('pickerModal');
        saveState();
        renderGardenTab();
        showToast(`已将「${DATA.getPlantById(pid).name}」移入花房～`);
      });
    });

    document.getElementById('pickerModal').classList.remove('hidden');
  }

  // --- TAB 3: BOTANICAL ALMANAC ---
  function renderAlmanacTab() {
    const ownedCount = Object.keys(state.owned).length;
    const totalCount = DATA.PLANTS.length;
    document.getElementById('collectionCountText').textContent = `${ownedCount} / ${totalCount}`;
    document.getElementById('collectionBarFill').style.width = `${(ownedCount / totalCount) * 100}%`;

    const rFilters = document.getElementById('rarityFilters');
    rFilters.innerHTML = ['ALL', ...DATA.RARITY_ORDER].map((code) => `
      <button class="filter-pill ${almanacRarityFilter === code ? 'active' : ''}" data-rf="${code}">
        ${code === 'ALL' ? '全部' : code}
      </button>
    `).join('');
    rFilters.querySelectorAll('[data-rf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AUDIO.playClick();
        almanacRarityFilter = btn.dataset.rf;
        renderAlmanacTab();
      });
    });

    const habFilter = document.getElementById('habitatFilter').value;
    const ownFilter = document.getElementById('ownedFilter').value;

    const list = DATA.PLANTS.filter((p) => {
      if (almanacRarityFilter !== 'ALL' && p.rarity !== almanacRarityFilter) return false;
      if (habFilter !== 'ALL' && p.habitat !== habFilter) return false;
      const isOwned = !!state.owned[p.id];
      if (ownFilter === 'OWNED' && !isOwned) return false;
      if (ownFilter === 'MISSING' && isOwned) return false;
      return true;
    });

    const grid = document.getElementById('almanacGrid');
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:42px;color:var(--ink-muted);">没有符合条件的植物，换个筛选试试看～</div>`;
      return;
    }

    grid.innerHTML = list.map((p) => {
      const owned = state.owned[p.id];
      const isPlanted = state.planted.includes(p.id);
      if (!owned) {
        return `
          <div class="specimen-card unowned" data-detail="${p.id}">
            <div class="card-top-row">
              <span class="rarity-tag ${p.rarity}">${p.rarity}</span>
              <span class="card-meta">未收录</span>
            </div>
            <div class="card-art-box">${ART.renderPlantSVG(p, { silhouette: true })}</div>
            <div class="card-name" style="color:var(--ink-muted);">？？？</div>
            <div class="card-meta">栖息于 ${p.habitat} · ${p.season}</div>
          </div>
        `;
      }
      return `
        <div class="specimen-card rarity-${p.rarity}" data-detail="${p.id}">
          <div class="card-top-row">
            <span class="rarity-tag ${p.rarity}">${p.rarity}</span>
            <span class="card-stars">${'★'.repeat(owned.stars)}</span>
          </div>
          <div class="card-art-box">${ART.renderPlantSVG(p)}</div>
          <div class="card-name">${p.name}</div>
          <div class="card-meta">${p.habitat} · ${DATA.getDewRateForOwned(p, owned)}/分</div>
          ${isPlanted ? `<span class="card-planted-flag">花房中</span>` : ''}
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-detail]').forEach((card) => {
      card.addEventListener('click', () => openDetailModal(card.dataset.detail));
    });
  }

  // --- Plant Detail Modal with 3D Holo Tilt ---
  function openDetailModal(plantId, fromGardenSlot = null) {
    const p = DATA.getPlantById(plantId);
    if (!p) return;
    const owned = state.owned[plantId];
    const cfg = DATA.RARITY_CONFIG[p.rarity];
    const isPlanted = state.planted.includes(plantId);
    const isFeatured = state.featuredPlantId === plantId;
    const upgradeCost = owned ? getStarUpgradeCost(p, owned.stars) : 0;

    const mount = document.getElementById('detailContent');
    mount.innerHTML = `
      <div class="tilt-card-stage">
        <div class="tilt-card ${owned && (p.rarity === 'UR' || p.rarity === 'SSR') ? 'holo-sheen' : ''}" id="tiltCardEl" style="background:${cfg.bg};border-color:${cfg.border};">
          <div class="card-top-row" style="margin-bottom:6px;">
            <span class="rarity-tag ${p.rarity}">${p.rarity} · ${cfg.label}</span>
            <span class="card-stars">${owned ? starString(owned.stars) : '未收录'}</span>
          </div>
          <div class="tilt-card-art">
            ${ART.renderPlantSVG(p, { silhouette: !owned })}
          </div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:6px;">${cfg.badgeText}</div>
        </div>
      </div>

      <div>
        <h2 style="margin:0;font-family:var(--serif);font-size:28px;color:var(--ink);">${owned ? p.name : '未收录植物'}</h2>
        <p class="detail-latin">${owned ? p.latinName : `线索：栖息于${p.habitat}的神秘物种`}</p>
        <blockquote class="detail-quote">“${p.flowerLanguage}”</blockquote>
        <p class="detail-desc">${owned ? p.description : '在抽卡温室中遇见这株植物后，即可解锁完整植物志与培养权限。'}</p>

        <div class="detail-stats">
          <div class="stat-box">
            <div class="stat-box-label">生境</div>
            <div class="stat-box-val">${p.habitat}</div>
          </div>
          <div class="stat-box">
            <div class="stat-box-label">花期</div>
            <div class="stat-box-val">${p.season}</div>
          </div>
          <div class="stat-box">
            <div class="stat-box-label">花房产率</div>
            <div class="stat-box-val">${owned ? DATA.getDewRateForOwned(p, owned) : p.dewRate}/分</div>
          </div>
        </div>

        ${owned ? `
          <div class="detail-actions">
            ${owned.stars < 5 ? `
              <button class="btn btn-gold" id="starUpBtn">
                ✨ 培育突破 (${upgradeCost} 花粉)
              </button>
            ` : `<span class="stage-guarantee-badge">★ 已达满星觉醒</span>`}
            <button class="btn btn-primary" id="togglePlantBtn">
              ${isPlanted ? '移出花房' : '移入花房'}
            </button>
            <button class="btn btn-secondary" id="setFeaturedBtn">
              ${isFeatured ? '✓ 当前看板' : '设为看板'}
            </button>
            ${fromGardenSlot !== null ? `
              <button class="btn btn-subtle" id="swapSlotBtn">更换此盆植物</button>
            ` : ''}
          </div>
          <p style="font-size:12px;color:var(--ink-muted);margin-top:10px;">
            已遇见 <strong>${owned.count}</strong> 次 · 每次重复获取自动转化为 <strong>${cfg.pollenValue}</strong> 花粉
          </p>
        ` : ''}
      </div>
    `;

    // Bind 3D holographic tilt
    const tiltCard = document.getElementById('tiltCardEl');
    if (tiltCard) {
      tiltCard.addEventListener('mousemove', (e) => {
        const r = tiltCard.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tiltCard.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 16}deg)`;
      });
      tiltCard.addEventListener('mouseleave', () => {
        tiltCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    if (owned) {
      const starBtn = document.getElementById('starUpBtn');
      if (starBtn) {
        starBtn.addEventListener('click', () => {
          if (state.pollen < upgradeCost) {
            showToast(`花粉不足！还需要 ${upgradeCost - state.pollen} 花粉`);
            return;
          }
          state.pollen -= upgradeCost;
          owned.stars += 1;
          AUDIO.playLevelUp();
          showToast(`✨「${p.name}」突破至 ${owned.stars}★！产率提升！`);
          saveState();
          renderTopBar();
          if (currentTab === 'garden') renderGardenTab();
          if (currentTab === 'almanac') renderAlmanacTab();
          openDetailModal(p.id, fromGardenSlot);
        });
      }

      document.getElementById('togglePlantBtn').addEventListener('click', () => {
        if (isPlanted) {
          const i = state.planted.indexOf(p.id);
          if (i !== -1) state.planted[i] = null;
          showToast(`已将「${p.name}」移出花房`);
        } else {
          const empty = state.planted.indexOf(null);
          if (empty === -1) {
            showToast('花房 6 个花盆已摆满，请先移出一盆植物～');
            return;
          }
          state.planted[empty] = p.id;
          showToast(`已将「${p.name}」移入花房！`);
        }
        AUDIO.playClick();
        saveState();
        renderTopBar();
        if (currentTab === 'garden') renderGardenTab();
        if (currentTab === 'almanac') renderAlmanacTab();
        openDetailModal(p.id, fromGardenSlot);
      });

      document.getElementById('setFeaturedBtn').addEventListener('click', () => {
        state.featuredPlantId = p.id;
        AUDIO.playClick();
        showToast(`已将「${p.name}」设为温室看板植物`);
        saveState();
        openDetailModal(p.id, fromGardenSlot);
      });

      const swapBtn = document.getElementById('swapSlotBtn');
      if (swapBtn) {
        swapBtn.addEventListener('click', () => {
          closeModal('detailModal');
          openPickerModal(fromGardenSlot);
        });
      }
    }

    document.getElementById('detailModal').classList.remove('hidden');
  }

  // --- TAB 4: MARKET, CHECK-IN & ACHIEVEMENTS ---
  function renderMarketTab() {
    // 7-day check-in
    const canClaimToday = state.checkin.lastDate !== todayKey();
    const nextIdx = state.checkin.streakDay % 7;
    const claimBtn = document.getElementById('claimCheckinBtn');
    claimBtn.disabled = !canClaimToday;
    claimBtn.textContent = canClaimToday ? '领取今日花信' : '今日已签到';

    document.getElementById('checkinGrid').innerHTML = DATA.CHECKIN_REWARDS.map((r, i) => {
      const claimed = canClaimToday ? i < nextIdx : i <= (state.checkin.streakDay - 1 + 7) % 7;
      const isToday = canClaimToday && i === nextIdx;
      const icon = r.type === 'dew' ? '💧' : r.type === 'ticket' ? '🎫' : r.type === 'pollen' ? '✨' : '🎁';
      return `
        <div class="checkin-day ${claimed ? 'claimed' : ''} ${isToday ? 'today' : ''}">
          ${claimed ? '<span class="stamp-mark">💮</span>' : ''}
          <div class="checkin-day-num">第 ${r.day} 天</div>
          <div class="checkin-day-icon">${icon}</div>
          <div class="checkin-day-label">${r.label}</div>
        </div>
      `;
    }).join('');

    // Shop items
    const shopGrid = document.getElementById('shopGrid');
    shopGrid.innerHTML = DATA.SHOP_ITEMS.map((item) => {
      const plantInfo = item.rewardType === 'plant' ? DATA.getPlantById(item.plantId) : null;
      const ownedTag = plantInfo && state.owned[plantInfo.id] ? '（已拥有 · 购买转化为花粉）' : '';
      return `
        <div class="shop-card">
          <div class="shop-card-top">
            <div class="shop-icon">${item.icon}</div>
            <div>
              <h4 class="shop-name">${item.name}</h4>
              <p class="shop-desc">${item.desc}${ownedTag}</p>
            </div>
          </div>
          <button class="btn btn-secondary shop-buy-btn" data-shop="${item.id}">
            ✨ ${item.cost} 花粉兑换
          </button>
        </div>
      `;
    }).join('');

    shopGrid.querySelectorAll('[data-shop]').forEach((btn) => {
      btn.addEventListener('click', () => buyShopItem(btn.dataset.shop));
    });

    // Achievements
    const achList = document.getElementById('achievementList');
    achList.innerHTML = DATA.ACHIEVEMENTS.map((a) => {
      const claimed = state.claimedAchievements.includes(a.id);
      const ready = !claimed && a.check(state);
      const rLabel = a.rewardType === 'dew' ? `💧 ${a.amount}` : a.rewardType === 'ticket' ? `🎫 ${a.amount}` : `✨ ${a.amount}`;
      return `
        <div class="ach-row ${claimed ? 'done' : ''} ${ready ? 'ready' : ''}">
          <div>
            <div class="ach-title">${a.name}</div>
            <div class="ach-desc">${a.desc}</div>
          </div>
          <div class="ach-right">
            <span class="ach-reward">${rLabel}</span>
            ${claimed
              ? `<span style="font-size:12px;color:var(--ink-muted);">已领取</span>`
              : ready
                ? `<button class="btn btn-gold" style="padding:6px 14px;font-size:12px;" data-ach="${a.id}">领取</button>`
                : `<span style="font-size:12px;color:var(--ink-muted);">进行中</span>`}
          </div>
        </div>
      `;
    }).join('');

    achList.querySelectorAll('[data-ach]').forEach((btn) => {
      btn.addEventListener('click', () => claimAchievement(btn.dataset.ach));
    });
  }

  function claimDailyCheckin() {
    if (state.checkin.lastDate === todayKey()) return;
    const idx = state.checkin.streakDay % 7;
    const r = DATA.CHECKIN_REWARDS[idx];
    if (r.type === 'dew') state.dewdrops += r.amount;
    if (r.type === 'ticket') state.sunTickets += r.amount;
    if (r.type === 'pollen') state.pollen += r.amount;
    if (r.type === 'bundle') {
      state.dewdrops += r.dew;
      state.sunTickets += r.ticket;
    }
    state.checkin.lastDate = todayKey();
    state.checkin.streakDay = (state.checkin.streakDay + 1) % 7;
    AUDIO.playCoin();
    showToast(`💮 签到成功！获得 ${r.label}`);
    saveState();
    renderTopBar();
    renderMarketTab();
  }

  function buyShopItem(id) {
    const item = DATA.SHOP_ITEMS.find((x) => x.id === id);
    if (!item) return;
    if (state.pollen < item.cost) {
      showToast(`花粉不足！还需要 ${item.cost - state.pollen} 花粉`);
      return;
    }
    state.pollen -= item.cost;
    if (item.rewardType === 'dew') {
      state.dewdrops += item.amount;
      showToast(`兑换成功！获得 ${item.amount} 晨露`);
    } else if (item.rewardType === 'ticket') {
      state.sunTickets += item.amount;
      showToast(`兑换成功！获得日光券 ×${item.amount}`);
    } else if (item.rewardType === 'plant') {
      const p = DATA.getPlantById(item.plantId);
      if (!state.owned[p.id]) {
        state.owned[p.id] = { count: 1, stars: 1, obtainedAt: Date.now() };
        showToast(`🌿 成功领养「${p.name}」！已收录进图鉴！`);
      } else {
        state.owned[p.id].count += 1;
        const refund = DATA.RARITY_CONFIG[p.rarity].pollenValue;
        state.pollen += refund;
        showToast(`已拥有「${p.name}」，遇见次数 +1 并返还 ${refund} 花粉`);
      }
    }
    AUDIO.playCoin();
    saveState();
    renderTopBar();
    renderMarketTab();
  }

  function claimAchievement(id) {
    const a = DATA.ACHIEVEMENTS.find((x) => x.id === id);
    if (!a || state.claimedAchievements.includes(id) || !a.check(state)) return;
    state.claimedAchievements.push(id);
    if (a.rewardType === 'dew') state.dewdrops += a.amount;
    if (a.rewardType === 'ticket') state.sunTickets += a.amount;
    if (a.rewardType === 'pollen') state.pollen += a.amount;
    AUDIO.playLevelUp();
    showToast(`🏆 达成「${a.name}」！已领取奖励`);
    saveState();
    renderTopBar();
    renderMarketTab();
  }

  // --- Rates & History Modals ---
  function openRatesModal(banner) {
    document.getElementById('ratesModalTitle').textContent = `${banner.name} · 概率公示`;
    const rows = DATA.RARITY_ORDER.filter((code) => (banner.rates[code] || 0) > 0).map((code) => {
      const cfg = DATA.RARITY_CONFIG[code];
      const names = DATA.getPlantsByRarity(code).map((p) => p.name).join('、');
      return `
        <tr>
          <td><span class="rarity-tag ${code}">${code}</span> ${cfg.label}</td>
          <td><strong>${((banner.rates[code] || 0) * 100).toFixed(1)}%</strong></td>
          <td style="font-size:12px;color:var(--ink-soft);">${names}</td>
        </tr>
      `;
    }).join('');

    document.getElementById('ratesModalContent').innerHTML = `
      <table class="rates-table">
        <thead><tr><th>稀有度</th><th>基础概率</th><th>卡池植物</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="rates-note">
        ${banner.pityUR > 0 ? `
          <strong>保底与 UP 规则：</strong><br/>
          • <strong>十连保底</strong>：连续进行十连时，至少必出 1 株 SR 或以上植物。<br/>
          • <strong>小保底 (40抽)</strong>：最多 40 抽必出 SSR 或 UR。<br/>
          • <strong>大保底 (80抽)</strong>：最多 80 抽必出传说 UR。<br/>
          • ${banner.id === 'limited_moon' ? '<strong>当期 UP 50/50</strong>：本池获得 UR/SSR 时有 50% 概率为当期 UP，若未中 UP，下次同类必为当期 UP！' : '<strong>常驻卡池</strong>：所有同稀有度植物均等概率获取。'}
        ` : '花粉礼盒无保底限制，用于消耗多余花粉补充 R/N 与 SR 植物。'}
      </div>
    `;
    document.getElementById('ratesModal').classList.remove('hidden');
  }

  function openHistoryModal() {
    const mount = document.getElementById('historyModalContent');
    if (!state.history.length) {
      mount.innerHTML = `<p style="text-align:center;color:var(--ink-muted);padding:24px;">还没有抽卡记录，快去播种第一颗种子吧！</p>`;
    } else {
      mount.innerHTML = state.history.map((h) => {
        const d = new Date(h.ts);
        const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        return `
          <div class="history-row">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="rarity-tag ${h.rarity}">${h.rarity}</span>
              <strong>${h.plantName}</strong>
              ${h.isUpHit ? '<span class="new-badge" style="background:#d97706;">UP</span>' : ''}
              ${h.isNew ? '<span class="new-badge">NEW</span>' : ''}
            </div>
            <div style="font-size:12px;color:var(--ink-muted);">${h.bannerName} · ${timeStr}</div>
          </div>
        `;
      }).join('');
    }
    document.getElementById('historyModal').classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // --- Ambient Pollen Particles ---
  function initPollenCanvas() {
    const canvas = document.getElementById('pollenCanvas');
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.4 + Math.random() * 2.6,
      vx: -0.15 + Math.random() * 0.3,
      vy: -0.12 - Math.random() * 0.25,
      a: 0.2 + Math.random() * 0.45
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 206, 120, ${m.a})`;
        ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  // --- Reveal Burst Particles ---
  const rCanvas = document.getElementById('revealParticleCanvas');
  const rCtx = rCanvas.getContext('2d');
  let rParticles = [];
  let rLoopRunning = false;

  function resizeRevealCanvas() {
    rCanvas.width = window.innerWidth;
    rCanvas.height = window.innerHeight;
  }

  function startRevealParticles(color) {
    resizeRevealCanvas();
    rParticles = [];
    for (let i = 0; i < 24; i++) {
      rParticles.push({
        x: Math.random() * rCanvas.width,
        y: Math.random() * rCanvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.3 - Math.random() * 0.8,
        r: 2 + Math.random() * 3,
        color,
        life: 999,
        maxLife: 999,
        ambient: true
      });
    }
    if (!rLoopRunning) {
      rLoopRunning = true;
      requestAnimationFrame(revealParticleLoop);
    }
  }

  function burstParticles(x, y, color, count = 35) {
    resizeRevealCanvas();
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 7.5;
      rParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        r: 2.5 + Math.random() * 4,
        color: i % 3 === 0 ? '#ffffff' : color,
        life: 40 + Math.random() * 28,
        maxLife: 68,
        ambient: false
      });
    }
    if (!rLoopRunning) {
      rLoopRunning = true;
      requestAnimationFrame(revealParticleLoop);
    }
  }

  function revealParticleLoop() {
    const overlayOpen = !document.getElementById('revealOverlay').classList.contains('hidden');
    rCtx.clearRect(0, 0, rCanvas.width, rCanvas.height);

    rParticles = rParticles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (!p.ambient) {
        p.vy += 0.14;
        p.life -= 1;
      } else if (p.y < -10) {
        p.y = rCanvas.height + 10;
        p.x = Math.random() * rCanvas.width;
      }
      const alpha = p.ambient ? 0.45 : Math.max(0, p.life / p.maxLife);
      rCtx.beginPath();
      rCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      rCtx.fillStyle = p.color;
      rCtx.globalAlpha = alpha;
      rCtx.fill();
      return p.ambient ? overlayOpen : p.life > 0;
    });
    rCtx.globalAlpha = 1;

    if (rParticles.length > 0 && overlayOpen) {
      requestAnimationFrame(revealParticleLoop);
    } else {
      rLoopRunning = false;
    }
  }

  // --- Greenhouse Real-time Tick ---
  setInterval(() => {
    let anyChanged = false;
    state.planted.forEach((pid, idx) => {
      if (!pid || !state.owned[pid]) return;
      const plant = DATA.getPlantById(pid);
      if (!plant) return;
      const rate = DATA.getDewRateForOwned(plant, state.owned[pid]);
      const maxCap = Math.max(60, rate * 20);
      const prev = Math.floor(state.pendingDew[idx] || 0);
      state.pendingDew[idx] = Math.min(maxCap, (state.pendingDew[idx] || 0) + rate / 60);
      if (Math.floor(state.pendingDew[idx]) !== prev) anyChanged = true;
    });
    state.lastTickTs = Date.now();
    if (anyChanged) {
      if (currentTab === 'garden') renderGardenTab();
      renderTopBar();
    } else if (currentTab === 'garden') {
      updateWaterCooldownUI();
    }
  }, 1000);

  // Periodic save
  setInterval(saveState, 15000);

  // --- Wire Event Listeners ---
  function init() {
    initPollenCanvas();

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      state.muted = !state.muted;
      AUDIO.setMuted(state.muted);
      saveState();
      renderTopBar();
      showToast(state.muted ? '已静音' : '已开启温室音效');
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
      if (confirm('确定要清空手账存档并重新开始吗？')) {
        localStorage.removeItem(SAVE_KEY);
        state = createDefaultState();
        AUDIO.setMuted(false);
        renderTopBar();
        switchTab('summon');
        showToast('已重置存档，欢迎重新踏入玻璃花房！');
      }
    });

    document.getElementById('waterAllBtn').addEventListener('click', waterAllPlants);
    document.getElementById('collectAllBtn').addEventListener('click', collectAllDew);
    document.getElementById('habitatFilter').addEventListener('change', renderAlmanacTab);
    document.getElementById('ownedFilter').addEventListener('change', renderAlmanacTab);
    document.getElementById('claimCheckinBtn').addEventListener('click', claimDailyCheckin);

    // Reveal overlay controls
    document.getElementById('seedTriggerBtn').addEventListener('click', triggerSeedOpen);
    document.getElementById('seedPhase').addEventListener('click', (e) => {
      if (e.target.id === 'seedPhase' || e.target.classList.contains('seed-sub-tip')) {
        triggerSeedOpen();
      }
    });
    document.getElementById('flipAllBtn').addEventListener('click', flipAllRevealCards);
    document.getElementById('pullAgainBtn').addEventListener('click', () => {
      state.activeBannerId = lastBannerId;
      executePull(lastPullCount);
    });
    document.getElementById('closeRevealBtn').addEventListener('click', closeRevealOverlay);
    document.getElementById('closeSplashBtn').addEventListener('click', showNextSplash);

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    window.addEventListener('resize', resizeRevealCanvas);
    window.addEventListener('beforeunload', saveState);

    renderTopBar();
    renderSummonTab();
  }

  init();
})();
