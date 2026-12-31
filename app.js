// 森屿花契 · 塔罗占卜 + 植物羁绊自走棋 + 月下花房 核心引擎

(function () {
  const SAVE_KEY = 'senyu_tarot_save_v2';
  const DATA = window.BOTANICAL_DATA;
  const ART = window.BotanicalArt;
  const AUDIO = window.BotanicalAudio;

  // --- State ---
  function createDefaultState() {
    return {
      dewdrops: 1200,
      pollen: 40,
      sunTickets: 3,
      activeBannerId: 'limited_moon',
      featuredPlantId: 'moon_epiphyllum',
      owned: {
        mint: { count: 1, stars: 1, obtainedAt: Date.now() },
        clover: { count: 1, stars: 1, obtainedAt: Date.now() },
        peach_succulent: { count: 1, stars: 1, obtainedAt: Date.now() }
      },
      planted: ['mint', 'clover', null, null, null, null],
      pendingDew: [6, 4, 0, 0, 0, 0],
      waterCooldownUntil: 0,
      pity: {
        limited_moon: { sr: 0, ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false },
        standard_seasons: { sr: 0, ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false },
        sprout_pollen: { sr: 0, ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false }
      },
      // Auto-chess progression & saved board placement
      selectedStageId: 1,
      clearedStages: [],
      chessFormation: [
        { plantId: 'peach_succulent', col: 1, row: 2 },
        { plantId: 'mint', col: 0, row: 3 },
        { plantId: 'clover', col: 2, row: 3 }
      ],
      chessSpeed: 1,
      history: [],
      stats: { totalPulls: 0, gardenDewCollected: 0, battlesWon: 0 },
      checkin: { streakDay: 0, lastDate: '' },
      claimedAchievements: [],
      muted: false,
      lastTickTs: Date.now()
    };
  }

  let state = loadState();
  let currentTab = 'summon';
  let almanacRarityFilter = 'ALL';
  let pickerSlotIndex = null;

  // Gacha reveal session
  let lastPullResults = [];
  let lastPullCount = 1;
  let lastBannerId = 'limited_moon';
  let ritualOpening = false;
  let revealSplashQueue = [];
  let revealedSet = new Set();
  let revealTimers = [];

  function clearRevealTimers() {
    revealTimers.forEach((id) => clearTimeout(id));
    revealTimers = [];
  }

  // Auto-chess runtime state
  let selectedBenchPlantId = null;
  let battleRunning = false;
  let battleTimer = null;
  let battleState = null;

  // --- Persistence ---
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const p = JSON.parse(raw);
      const base = createDefaultState();
      const merged = {
        ...base, ...p,
        owned: p.owned || base.owned,
        planted: Array.isArray(p.planted) && p.planted.length === 6 ? p.planted : base.planted,
        pendingDew: Array.isArray(p.pendingDew) && p.pendingDew.length === 6 ? p.pendingDew : base.pendingDew,
        pity: { ...base.pity, ...(p.pity || {}) },
        stats: { ...base.stats, ...(p.stats || {}) },
        checkin: { ...base.checkin, ...(p.checkin || {}) },
        clearedStages: Array.isArray(p.clearedStages) ? p.clearedStages : [],
        chessFormation: Array.isArray(p.chessFormation) ? p.chessFormation : base.chessFormation,
        history: Array.isArray(p.history) ? p.history : [],
        claimedAchievements: Array.isArray(p.claimedAchievements) ? p.claimedAchievements : []
      };
      // Offline greenhouse growth (up to 4h)
      const now = Date.now();
      const elapsedSec = Math.min(4 * 3600, Math.max(0, (now - (merged.lastTickTs || now)) / 1000));
      if (elapsedSec > 5) {
        merged.planted.forEach((pid, idx) => {
          if (!pid || !merged.owned[pid]) return;
          const pl = DATA.getPlantById(pid);
          if (!pl) return;
          const rate = DATA.getDewRateForOwned(pl, merged.owned[pid]);
          const cap = Math.max(60, rate * 20);
          merged.pendingDew[idx] = Math.min(cap, (merged.pendingDew[idx] || 0) + (rate / 60) * elapsedSec);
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
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }

  // --- Helpers ---
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function showToast(msg) {
    const box = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.28s, transform 0.28s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      setTimeout(() => el.remove(), 300);
    }, 2300);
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

  function bumpEl(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('res-bump');
    void el.offsetWidth;
    el.classList.add('res-bump');
  }

  function getActiveBanner() {
    return DATA.BANNERS.find((b) => b.id === state.activeBannerId) || DATA.BANNERS[0];
  }

  function getActiveStage() {
    return DATA.STAGES.find((s) => s.id === state.selectedStageId) || DATA.STAGES[0];
  }

  function getTotalGardenRate() {
    return state.planted.reduce((sum, pid) => {
      if (!pid || !state.owned[pid]) return sum;
      return sum + DATA.getDewRateForOwned(DATA.getPlantById(pid), state.owned[pid]);
    }, 0);
  }

  function getStarUpgradeCost(plant, currentStars) {
    return Math.round(DATA.RARITY_CONFIG[plant.rarity].starCostBase * (currentStars * 0.85));
  }

  // Interactive 3D parallax depth + holographic foil pointer tracking
  function bind3DTilt(el, maxTilt = 14) {
    if (!el || el.dataset.tiltBound) return;
    el.dataset.tiltBound = '1';
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width;  // 0..1
      const ny = (e.clientY - r.top) / r.height;  // 0..1
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      el.style.setProperty('--rx', `${(-dy * maxTilt).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(dx * maxTilt).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
      el.style.setProperty('--px', `${(dx * 12).toFixed(2)}px`);
      el.style.setProperty('--py', `${(dy * 12).toFixed(2)}px`);
    });
    el.addEventListener('mouseleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
    });
  }

  function hydrateIcons() {
    document.getElementById('brandMarkMount').innerHTML = ART.brandMark();
    document.querySelectorAll('[data-ico]').forEach((el) => {
      el.innerHTML = ART.icon(el.dataset.ico);
    });
    document.getElementById('resetBtn').innerHTML = ART.icon('reset');
  }

  function initFireflies() {
    const wrap = document.getElementById('bgFireflies');
    if (!wrap) return;
    wrap.innerHTML = Array.from({ length: 11 }, (_, i) => {
      const left = 6 + ((i * 19 + 7) % 88);
      const top = 12 + ((i * 23 + 11) % 76);
      const size = 2 + (i % 4);
      const delay = -(i * 0.72).toFixed(2);
      const dur = 6 + (i % 4) * 1.4;
      return `<span class="firefly" style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
    }).join('');
  }

  function renderTopBar() {
    document.getElementById('dewCount').textContent = Math.floor(state.dewdrops);
    document.getElementById('pollenCount').textContent = Math.floor(state.pollen);
    document.getElementById('ticketCount').textContent = state.sunTickets;
    document.getElementById('soundToggleBtn').innerHTML = ART.icon(state.muted ? 'soundOff' : 'soundOn');

    document.getElementById('almanacProgressChip').textContent = `${Object.keys(state.owned).length}/${DATA.PLANTS.length}`;
    document.getElementById('chessBadge').textContent = `${state.clearedStages.length}/${DATA.STAGES.length}`;

    const totalPending = state.pendingDew.reduce((a, b) => a + Math.floor(b || 0), 0);
    document.getElementById('gardenBadge').classList.toggle('hidden', totalPending < 10);

    const canCheckin = state.checkin.lastDate !== todayKey();
    const hasReadyAch = DATA.ACHIEVEMENTS.some((a) => !state.claimedAchievements.includes(a.id) && a.check(state));
    document.getElementById('marketBadge').classList.toggle('hidden', !canCheckin && !hasReadyAch);
  }

  function switchTab(tab) {
    if (battleRunning && tab !== 'chess') {
      stopBattleLoop();
    }
    currentTab = tab;
    AUDIO.playClick();
    document.querySelectorAll('.nav-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.tab === tab));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
    if (tab === 'summon') renderSummonTab();
    if (tab === 'chess') renderChessTab();
    if (tab === 'garden') renderGardenTab();
    if (tab === 'almanac') renderAlmanacTab();
    if (tab === 'market') renderMarketTab();
  }

  // === TAB 1: COURTYARD / TAROT GACHA ===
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
    const pity = state.pity[banner.id] || { sr: 0, ssr: 0, ur: 0, guaranteedUR: false, guaranteedSSR: false };
    const displayPlant = (banner.featuredUR && banner.featuredUR.length)
      ? DATA.getPlantById(banner.featuredUR[0])
      : (banner.featuredSSR.length ? DATA.getPlantById(banner.featuredSSR[0]) : (DATA.getPlantById(state.featuredPlantId) || DATA.getPlantById('moon_epiphyllum')));

    const useT1 = banner.ticketAllowed && state.sunTickets >= 1;
    const useT10 = banner.ticketAllowed && state.sunTickets >= 10;
    const unitLabel = banner.currency === 'pollen' ? '花粉' : '晨露';
    const cost1Text = useT1 ? '星契 ×1' : `${unitLabel} ×${banner.costSingle}`;
    const cost10Text = useT10 ? '星契 ×10' : `${unitLabel} ×${banner.costTen}`;

    const upPlants = [...(banner.featuredUR || []), ...banner.featuredSSR, ...banner.featuredSR].map((id) => DATA.getPlantById(id)).filter(Boolean);

    document.getElementById('summonStage').innerHTML = `
      <div>
        <p class="eyebrow">${banner.tag} · CELESTIAL TAROT</p>
        <h2 class="hero-title">${banner.name} · <em>月下占卜</em></h2>
        <p class="hero-sub">${banner.subtitle}${pity.guaranteedUR && banner.id === 'limited_moon' ? ' · 下次 UR 必中 UP！' : (pity.guaranteedSSR && banner.id === 'limited_moon' ? ' · 下次 SSR 必中 UP！' : '')}</p>
        <p class="hero-desc">${banner.description}</p>

        ${upPlants.length ? `
          <div class="up-strip">
            ${upPlants.map((p) => `
              <button class="up-chip" data-inspect="${p.id}">
                <span class="rarity-pill ${p.rarity}">${p.rarity}</span>
                <span>${p.roman} · ${p.name}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}

        ${banner.pityUR > 0 ? `
          <div class="pity-card">
            <div class="pity-row">
              <span class="pity-label">SSR 神木保底</span>
              <div class="pity-bar"><div class="pity-fill ssr" style="width:${Math.min(100, ((pity.ssr || 0) / banner.pitySSR) * 100)}%"></div></div>
              <span class="pity-num">${pity.ssr || 0}/${banner.pitySSR}</span>
            </div>
            <div class="pity-row">
              <span class="pity-label">UR 星穹保底</span>
              <div class="pity-bar"><div class="pity-fill ur" style="width:${Math.min(100, ((pity.ur || 0) / banner.pityUR) * 100)}%"></div></div>
              <span class="pity-num">${pity.ur || 0}/${banner.pityUR}</span>
            </div>
          </div>
        ` : ''}

        <div class="pull-actions">
          <button class="btn-ghost pull-btn-lg" id="pullOneBtn">
            <span>启封单抽 ×1</span>
            <span class="pull-btn-sub">${cost1Text}</span>
          </button>
          <button class="btn-gold pull-btn-lg" id="pullTenBtn">
            <span>✦ 十连星阵 ×10</span>
            <span class="pull-btn-sub">${cost10Text}</span>
          </button>
        </div>

        <div class="stage-links">
          <button class="text-btn" id="openRatesBtn">查看概率公示与保底法则</button>
          <button class="text-btn" id="openHistoryBtn">占卜星轨记录</button>
        </div>
      </div>

      <div class="hero-arch-stage">
        <div class="celestial-ring ring-a"></div>
        <div class="celestial-ring ring-b"></div>
        <span class="float-tag float-tag-1">✦ 羁绊 · ${displayPlant.habitat}</span>
        <span class="float-tag float-tag-2">技能 · ${displayPlant.skillName}</span>
        <div class="hero-arch rarity-${displayPlant.rarity}" id="heroArchCard" title="点击赏鉴 3D 塔罗卡面与技能">
          <div class="hero-arch-inner">
            ${ART.render3DPlantWindow(displayPlant, { showPills: false })}
            <div class="hero-arch-overlay" style="z-index:7;">
              <div class="hero-arch-roman">ARCANA ${displayPlant.roman}</div>
              <div class="hero-arch-name">${displayPlant.name}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Quick status strip
    const ownedCount = Object.keys(state.owned).length;
    const totalPending = state.pendingDew.reduce((a, b) => a + Math.floor(b || 0), 0);
    document.getElementById('quickStrip').innerHTML = `
      <div class="quick-card" data-jump="chess">
        <div>
          <div class="quick-card-lbl">花影棋局 · 植物自走棋</div>
          <div class="quick-card-val">${state.clearedStages.length} / ${DATA.STAGES.length} 关</div>
        </div>
        <span style="color:var(--gold);font-size:12px;">前往布阵 →</span>
      </div>
      <div class="quick-card" data-jump="garden">
        <div>
          <div class="quick-card-lbl">月下花房 · 待采集晨露</div>
          <div class="quick-card-val">${totalPending} 露</div>
        </div>
        <span style="color:var(--gold);font-size:12px;">${getTotalGardenRate()} 露/分 →</span>
      </div>
      <div class="quick-card" data-jump="almanac">
        <div>
          <div class="quick-card-lbl">塔罗图鉴 · 已点亮花契</div>
          <div class="quick-card-val">${ownedCount} / ${DATA.PLANTS.length}</div>
        </div>
        <span style="color:var(--gold);font-size:12px;">翻阅图鉴 →</span>
      </div>
    `;

    document.getElementById('pullOneBtn').addEventListener('click', () => executePull(1));
    document.getElementById('pullTenBtn').addEventListener('click', () => executePull(10));
    document.getElementById('openRatesBtn').addEventListener('click', () => openRatesModal(banner));
    document.getElementById('openHistoryBtn').addEventListener('click', openHistoryModal);
    const heroArch = document.getElementById('heroArchCard');
    bind3DTilt(heroArch, 12);
    heroArch.addEventListener('click', () => openDetailModal(displayPlant.id));
    document.querySelectorAll('[data-inspect]').forEach((el) => el.addEventListener('click', () => openDetailModal(el.dataset.inspect)));
    document.querySelectorAll('[data-jump]').forEach((el) => el.addEventListener('click', () => switchTab(el.dataset.jump)));
  }

  // --- Gacha Engine ---
  function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function rollSinglePlant(banner, forceMinSR = false) {
    const pity = state.pity[banner.id];
    pity.ur = pity.ur || 0;
    pity.ssr = pity.ssr || 0;
    pity.sr = pity.sr || 0;
    let rarity = 'N';

    if (banner.pityUR > 0 && pity.ur >= banner.pityUR - 1) {
      rarity = 'UR';
    } else if (banner.pitySSR > 0 && pity.ssr >= banner.pitySSR - 1) {
      rarity = Math.random() < 0.14 ? 'UR' : 'SSR';
    } else if (banner.pitySR > 0 && pity.sr >= banner.pitySR - 1) {
      const r2 = Math.random();
      rarity = r2 < 0.02 ? 'UR' : r2 < 0.09 ? 'SSR' : 'SR';
    } else {
      const r = Math.random();
      let acc = 0;
      for (const code of ['UR', 'SSR', 'SR', 'R', 'N']) {
        acc += banner.rates[code] || 0;
        if (r < acc) { rarity = code; break; }
      }
      if (forceMinSR && (rarity === 'R' || rarity === 'N')) rarity = 'SR';
    }

    let plant = null;
    let isUpHit = false;
    if (banner.id === 'limited_moon' && rarity === 'UR' && banner.featuredUR.length) {
      if (pity.guaranteedUR || Math.random() < 0.5) {
        plant = DATA.getPlantById(pickRandom(banner.featuredUR));
        pity.guaranteedUR = false;
        isUpHit = true;
      } else {
        const off = DATA.getPlantsByRarity('UR').filter((p) => !banner.featuredUR.includes(p.id));
        plant = pickRandom(off.length ? off : DATA.getPlantsByRarity('UR'));
        pity.guaranteedUR = true;
      }
    } else if (banner.id === 'limited_moon' && rarity === 'SSR' && banner.featuredSSR.length) {
      if (pity.guaranteedSSR || Math.random() < 0.5) {
        plant = DATA.getPlantById(pickRandom(banner.featuredSSR));
        pity.guaranteedSSR = false;
        isUpHit = true;
      } else {
        const off = DATA.getPlantsByRarity('SSR').filter((p) => !banner.featuredSSR.includes(p.id));
        plant = pickRandom(off.length ? off : DATA.getPlantsByRarity('SSR'));
        pity.guaranteedSSR = true;
      }
    } else if (banner.id === 'limited_moon' && rarity === 'SR' && banner.featuredSR.length) {
      if (Math.random() < 0.5) {
        plant = DATA.getPlantById(pickRandom(banner.featuredSR));
        isUpHit = true;
      } else {
        plant = pickRandom(DATA.getPlantsByRarity('SR'));
      }
    } else {
      plant = pickRandom(DATA.getPlantsByRarity(rarity));
    }

    if (banner.pityUR > 0) {
      if (rarity === 'UR') { pity.ur = 0; pity.ssr = 0; pity.sr = 0; }
      else if (rarity === 'SSR') { pity.ur += 1; pity.ssr = 0; pity.sr = 0; }
      else if (rarity === 'SR') { pity.ur += 1; pity.ssr += 1; pity.sr = 0; }
      else { pity.ur += 1; pity.ssr += 1; pity.sr += 1; }
    }

    const isNew = !state.owned[plant.id];
    let pollenGained = 0;
    if (isNew) {
      state.owned[plant.id] = { count: 1, stars: 1, obtainedAt: Date.now() };
      const emptySlot = state.planted.indexOf(null);
      if (emptySlot !== -1 && state.planted.filter(Boolean).length < 4) state.planted[emptySlot] = plant.id;
    } else {
      state.owned[plant.id].count += 1;
      pollenGained = DATA.RARITY_CONFIG[plant.rarity].pollenValue;
      state.pollen += pollenGained;
    }

    state.stats.totalPulls += 1;
    state.history.unshift({
      ts: Date.now(), bannerName: banner.name, plantId: plant.id, plantName: plant.name,
      rarity: plant.rarity, roman: plant.roman, isUpHit, isNew
    });
    if (state.history.length > 60) state.history.length = 60;

    return { plant, isNew, pollenGained, isUpHit };
  }

  function executePull(count) {
    const banner = getActiveBanner();
    const isTen = count === 10;

    if (banner.ticketAllowed && state.sunTickets >= count) {
      state.sunTickets -= count;
      bumpEl('ticketCount');
    } else if (banner.currency === 'dew') {
      const cost = isTen ? banner.costTen : banner.costSingle;
      if (state.dewdrops < cost) {
        showToast(`晨露不足，还需要 ${Math.ceil(cost - state.dewdrops)} 晨露，去花影棋局或月下花房获取吧`);
        return;
      }
      state.dewdrops -= cost;
      bumpEl('dewCount');
    } else {
      const cost = isTen ? banner.costTen : banner.costSingle;
      if (state.pollen < cost) {
        showToast(`花粉不足，还需要 ${Math.ceil(cost - state.pollen)} 花粉`);
        return;
      }
      state.pollen -= cost;
      bumpEl('pollenCount');
    }

    const results = [];
    for (let i = 0; i < count; i++) {
      const needSR = isTen && i === count - 1 && banner.pityUR > 0 && !results.some((r) => ['SR', 'SSR', 'UR'].includes(r.plant.rarity));
      results.push(rollSinglePlant(banner, needSR));
    }

    saveState();
    renderTopBar();
    renderSummonTab();

    lastPullResults = results;
    lastPullCount = count;
    lastBannerId = banner.id;
    openRevealOverlay(results);
  }

  // --- Dramatic Tarot Gacha Ceremony ---
  function getHighestRarity(results) {
    for (const code of DATA.RARITY_ORDER) {
      if (results.some((r) => r.plant.rarity === code)) return code;
    }
    return 'N';
  }

  function openRevealOverlay(results) {
    const overlay = document.getElementById('revealOverlay');
    const ritualPhase = document.getElementById('ritualPhase');
    const cardsPhase = document.getElementById('cardsPhase');
    const splash = document.getElementById('splashShowcase');
    const fan = document.getElementById('tarotFan');

    revealedSet = new Set();
    revealSplashQueue = [];
    ritualOpening = false;

    const highest = getHighestRarity(results);
    const cfg = DATA.RARITY_CONFIG[highest];

    overlay.className = 'draw-overlay';
    if (highest === 'UR') overlay.classList.add('has-ur');
    else if (highest === 'SSR') overlay.classList.add('has-ssr');
    else if (highest === 'SR') overlay.classList.add('has-sr');

    document.getElementById('magicCircleMount').innerHTML = ART.renderMagicCircleSVG(cfg.color);
    fan.innerHTML = [-28, -14, 0, 14, 28].map((deg, idx) => `
      <div class="fan-card shuffle" style="--rot:${deg}deg;transform:rotate(${deg}deg);animation-delay:${idx * 0.08}s">
        ${ART.renderTarotBackSVG()}
      </div>
    `).join('');

    document.getElementById('ritualHint').textContent =
      highest === 'UR' ? '✦ 虹彩星穹降临 · 传说级大阿卡纳苏醒！' :
      highest === 'SSR' ? '✦ 金色星轨降临 · 塔罗回应了神木的呼唤！' :
      highest === 'SR' ? '✦ 紫罗兰星辉凝聚 · 珍蕊牌面正在苏醒' :
      '✦ 星阵凝聚中 · 轻触牌阵启封命运';

    ritualPhase.classList.remove('hidden', 'opening');
    cardsPhase.classList.add('hidden');
    splash.classList.add('hidden');
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    AUDIO.playPullStart();
    startRevealParticles(cfg.color);
  }

  function triggerRitualOpen() {
    if (ritualOpening) return;
    ritualOpening = true;
    const highest = getHighestRarity(lastPullResults);
    const color = DATA.RARITY_CONFIG[highest].color;
    document.getElementById('ritualPhase').classList.add('opening');
    AUDIO.playSeedOpen(highest);

    if (highest === 'UR' || highest === 'SSR' || highest === 'SR') {
      const flash = document.getElementById('ssrFlash');
      flash.classList.remove('fire');
      void flash.offsetWidth;
      flash.classList.add('fire');
    }
    burstParticles(window.innerWidth / 2, window.innerHeight / 2, color, highest === 'UR' ? 115 : highest === 'SSR' ? 88 : 48);

    revealTimers.push(setTimeout(() => {
      document.getElementById('ritualPhase').classList.add('hidden');
      showRevealCards();
    }, 520));
  }

  function showRevealCards() {
    const cardsPhase = document.getElementById('cardsPhase');
    const grid = document.getElementById('revealCardsGrid');
    cardsPhase.classList.remove('hidden');
    grid.className = `draw-grid ${lastPullResults.length === 1 ? 'single' : ''}`;
    document.getElementById('flipAllBtn').classList.toggle('hidden', lastPullResults.length === 1);
    document.getElementById('pullAgainBtn').textContent = lastPullResults.length === 10 ? '再占十连' : '再次占卜';
    const banner = DATA.BANNERS.find((b) => b.id === lastBannerId) || getActiveBanner();
    document.getElementById('revealTitle').textContent = `${banner.name} · 启示结果 (${lastPullResults.length})`;

    grid.innerHTML = lastPullResults.map((res, idx) => {
      const p = res.plant;
      const syn = DATA.SYNERGIES[p.habitat];
      return `
        <div class="draw-card" data-idx="${idx}" style="--i:${idx}">
          <div class="draw-inner">
            <div class="draw-face draw-back glow-${p.rarity}">
              ${ART.renderTarotBackSVG()}
            </div>
            <div class="draw-face draw-front rarity-${p.rarity}">
              <div class="draw-front-crest">
                <span>${p.roman} · ${p.arcana}</span>
                ${res.isNew ? `<span class="new-tag">NEW</span>` : `<span class="dupe-tag">+${res.pollenGained}花粉</span>`}
              </div>
              <div class="draw-front-art">
                ${ART.render3DPlantWindow(p)}
              </div>
              <div class="draw-front-foot">
                <div class="draw-front-name">${p.name}</div>
                <div class="draw-front-sub">${p.rarity} · ✦ ${p.skillName}${res.isUpHit ? ' · UP' : ''} · 点击看技能</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.draw-card').forEach((card) => {
      card.addEventListener('click', () => flipRevealCard(Number(card.dataset.idx), card, true));
      const front = card.querySelector('.draw-front');
      if (front) bind3DTilt(front, 12);
    });

    if (lastPullResults.length === 1) {
      revealTimers.push(setTimeout(() => {
        const c = grid.querySelector('.draw-card');
        if (c) flipRevealCard(0, c, true);
      }, 240));
    }
  }

  function updateFlipAllBtnVisibility() {
    const allFlipped = revealedSet.size >= lastPullResults.length;
    document.getElementById('flipAllBtn').classList.toggle('hidden', allFlipped);
  }

  function flipRevealCard(idx, cardEl, allowSplash) {
    if (revealedSet.has(idx)) {
      openDetailModal(lastPullResults[idx].plant.id);
      return;
    }
    revealedSet.add(idx);
    cardEl.classList.add('flipped');
    updateFlipAllBtnVisibility();
    const res = lastPullResults[idx];
    const p = res.plant;
    AUDIO.playCardFlip(p.rarity);

    const rect = cardEl.getBoundingClientRect();
    if (p.rarity === 'UR' || p.rarity === 'SSR' || p.rarity === 'SR') {
      burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, DATA.RARITY_CONFIG[p.rarity].color, p.rarity === 'UR' ? 75 : p.rarity === 'SSR' ? 50 : 28);
    }
    if (allowSplash && (p.rarity === 'UR' || p.rarity === 'SSR' || (p.rarity === 'SR' && res.isNew))) {
      enqueueSplash(p);
    }
  }

  function flipAllRevealCards() {
    const cards = Array.from(document.querySelectorAll('#revealCardsGrid .draw-card'));
    const unflipped = cards.filter((c) => !revealedSet.has(Number(c.dataset.idx)));
    if (!unflipped.length) return;
    document.getElementById('flipAllBtn').classList.add('hidden');
    unflipped.forEach((card, order) => {
      revealTimers.push(setTimeout(() => {
        flipRevealCard(Number(card.dataset.idx), card, false);
        if (order === unflipped.length - 1) {
          const hits = lastPullResults.filter((r) => r.plant.rarity === 'UR' || r.plant.rarity === 'SSR' || (r.plant.rarity === 'SR' && r.isNew))
            .sort((a, b) => DATA.RARITY_ORDER.indexOf(a.plant.rarity) - DATA.RARITY_ORDER.indexOf(b.plant.rarity));
          if (hits.length) revealTimers.push(setTimeout(() => enqueueSplash(hits[0].plant), 380));
        }
      }, order * 115));
    });
  }

  function enqueueSplash(p) {
    revealSplashQueue.push(p);
    if (document.getElementById('splashShowcase').classList.contains('hidden')) showNextSplash();
  }

  function showNextSplash() {
    const splash = document.getElementById('splashShowcase');
    if (!revealSplashQueue.length) { splash.classList.add('hidden'); return; }
    const p = revealSplashQueue.shift();
    const cfg = DATA.RARITY_CONFIG[p.rarity];
    const badge = document.getElementById('splashRarityBadge');
    badge.className = `rarity-pill ${p.rarity}`;
    badge.textContent = `${p.rarity} · ${cfg.label}`;
    document.getElementById('splashRoman').textContent = `${p.roman} · ${p.arcana}`;
    document.getElementById('splashArtMount').innerHTML = ART.renderPlantArt(p);
    document.getElementById('splashName').textContent = p.name;
    document.getElementById('splashEn').textContent = p.en;
    document.getElementById('splashQuote').textContent = `“${p.flowerLanguage}”`;
    splash.classList.remove('hidden');
    burstParticles(window.innerWidth / 2, window.innerHeight / 2, cfg.color, 72);
  }

  function closeRevealOverlay() {
    clearRevealTimers();
    revealSplashQueue = [];
    document.getElementById('revealOverlay').classList.add('hidden');
    document.getElementById('splashShowcase').classList.add('hidden');
    document.body.style.overflow = '';
    renderTopBar();
    if (currentTab === 'almanac') renderAlmanacTab();
    if (currentTab === 'garden') renderGardenTab();
    if (currentTab === 'chess') renderChessTab();
    if (currentTab === 'market') renderMarketTab();
  }

  // === TAB 2: AUTO-CHESS (3 STAGES + PLANT SYNERGIES) ===
  function renderChessTab() {
    const stage = getActiveStage();
    // Clean invalid formation entries
    state.chessFormation = state.chessFormation.filter((f) => state.owned[f.plantId]);
    if (state.chessFormation.length > stage.maxUnits) {
      state.chessFormation = state.chessFormation.slice(0, stage.maxUnits);
    }

    // Stage selector pills
    const sel = document.getElementById('chessStageSelector');
    sel.innerHTML = DATA.STAGES.map((s) => {
      const cleared = state.clearedStages.includes(s.id);
      const locked = s.id > 1 && !state.clearedStages.includes(s.id - 1);
      return `
        <button class="stage-pill ${s.id === stage.id ? 'active' : ''} ${cleared ? 'cleared' : ''} ${locked ? 'locked' : ''}" data-stage="${s.id}">
          <span>${s.roman} · ${s.name}${s.isBoss ? ' (BOSS)' : ''}</span>
        </button>
      `;
    }).join('');
    sel.querySelectorAll('[data-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (battleRunning) return;
        const id = Number(btn.dataset.stage);
        if (id > 1 && !state.clearedStages.includes(id - 1)) {
          showToast(`请先通关第 ${id - 1} 关解锁此关卡`);
          return;
        }
        AUDIO.playClick();
        state.selectedStageId = id;
        saveState();
        renderChessTab();
      });
    });

    document.getElementById('arenaStageRoman').textContent = stage.roman;
    document.getElementById('arenaStageName').textContent = stage.name;
    document.getElementById('arenaStageSub').textContent = stage.subtitle;
    document.getElementById('deployCount').textContent = state.chessFormation.length;
    document.getElementById('deployCap').textContent = stage.maxUnits;
    document.getElementById('chessSpeedBtn').textContent = `${state.chessSpeed}× 速度`;

    const isCleared = state.clearedStages.includes(stage.id);
    const rwd = isCleared ? stage.rewardRepeat : stage.rewardFirst;
    document.getElementById('chessRewardPreview').textContent = isCleared
      ? `重复奖励：晨露 +${rwd.dew} · 花粉 +${rwd.pollen}`
      : `首通奖励：晨露 +${rwd.dew} · 星契 +${rwd.ticket} · 花粉 +${rwd.pollen}`;

    renderSynergyPanel();
    renderChessBoard();
    renderChessBench();
    updateChessControls();
  }

  function updateChessControls() {
    document.getElementById('chessAutoDeployBtn').disabled = battleRunning;
    document.getElementById('chessClearBtn').disabled = battleRunning;
    const startBtn = document.getElementById('chessStartBtn');
    startBtn.textContent = battleRunning ? '战斗进行中…' : '开始对局';
    startBtn.disabled = battleRunning;
  }

  function renderSynergyPanel() {
    const deployedPlants = state.chessFormation.map((f) => DATA.getPlantById(f.plantId)).filter(Boolean);
    const syns = DATA.computeSynergies(deployedPlants);
    document.getElementById('synergyList').innerHTML = syns.map((s) => `
      <div class="syn-item ${s.activeTier > 0 ? 'is-active' : ''}">
        <div class="syn-top">
          <span class="syn-name" style="color:${s.color}">
            <span class="nav-ico">${ART.icon(s.icon)}</span>
            ${s.name} (${s.count})
          </span>
          <span class="syn-tiers">
            ${s.thresholds.map((t) => `<span class="syn-tier ${s.count >= t ? 'lit' : ''}">${t}</span>`).join('')}
          </span>
        </div>
        <div class="syn-desc">${s.activeTier > 0 ? s.effects[s.activeTier] : s.summary}</div>
      </div>
    `).join('');
  }

  function renderChessBoard() {
    const stage = getActiveStage();
    const board = document.getElementById('chessBoard');
    board.innerHTML = '';

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const isEnemySide = row < 2;
        const tile = document.createElement('div');
        tile.className = `chess-tile ${isEnemySide ? 'enemy-side' : 'player-side'}`;
        tile.dataset.row = row;
        tile.dataset.col = col;
        if (!isEnemySide && selectedBenchPlantId && !battleRunning) {
          tile.classList.add('drop-highlight');
        }
        tile.innerHTML = `<span class="tile-tag">${isEnemySide ? 'ENEMY' : 'ALLY'}</span>`;

        if (battleRunning && battleState) {
          const u = battleState.units.find((x) => x.col === col && x.row === row);
          if (u) tile.appendChild(createUnitDOM(u));
        } else if (isEnemySide) {
          const e = stage.enemies.find((x) => x.col === col && x.row === row);
          if (e) {
            const p = DATA.getPlantById(e.plantId);
            const stats = DATA.getUnitStats(p, e.stars, e.hpScale, e.atkScale);
            const uNode = createUnitDOM({
              id: `e_${col}_${row}`, side: 'enemy', plant: p,
              name: e.displayName || p.name, stars: e.stars, isBoss: !!e.isBoss,
              hp: stats.maxHp, maxHp: stats.maxHp, shield: 0, mp: 0
            });
            uNode.style.cursor = 'pointer';
            uNode.addEventListener('click', () => renderChessSkillPreview(p, e.stars, true, e.displayName));
            tile.appendChild(uNode);
          }
        } else {
          const f = state.chessFormation.find((x) => x.col === col && x.row === row);
          if (f && state.owned[f.plantId]) {
            const p = DATA.getPlantById(f.plantId);
            const stars = state.owned[f.plantId].stars;
            const stats = DATA.getUnitStats(p, stars);
            tile.appendChild(createUnitDOM({
              id: `p_${col}_${row}`, side: 'player', plant: p,
              name: p.name, stars, hp: stats.maxHp, maxHp: stats.maxHp, shield: 0, mp: 0
            }));
          }
          tile.addEventListener('click', () => handlePlayerTileClick(col, row));
        }

        board.appendChild(tile);
      }
    }
  }

  function createUnitDOM(u) {
    const node = document.createElement('div');
    node.id = `unit-${u.id}`;
    node.title = `${u.name}（${u.plant.habitat}·${u.plant.role}）\n技能「${u.plant.skillName}」：${DATA.getSkillDesc(u.plant)}`;
    node.className = `unit-node ${u.side} rarity-${u.plant.rarity} ${u.isBoss ? 'is-boss' : ''} ${u.hp <= 0 ? 'dead' : ''}`;
    const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
    const shPct = Math.max(0, Math.min(100, ((u.shield || 0) / u.maxHp) * 100));
    const mpPct = Math.max(0, Math.min(100, u.mp || 0));
    node.innerHTML = `
      <div class="unit-art">
        ${ART.renderPlantArt(u.plant)}
        <span class="unit-stars">${'★'.repeat(u.stars)}</span>
        <span class="unit-hab-badge">${u.plant.habitat}</span>
        <div class="unit-name-bar">${u.name}</div>
      </div>
      <div class="unit-bars">
        <div class="hp-track">
          <div class="hp-fill" style="width:${hpPct}%"></div>
          <div class="shield-fill" style="width:${shPct}%"></div>
        </div>
        <div class="mp-track"><div class="mp-fill" style="width:${mpPct}%"></div></div>
      </div>
    `;
    return node;
  }

  function renderChessBench() {
    const bench = document.getElementById('chessBench');
    const rarityRank = { UR: 5, SSR: 4, SR: 3, R: 2, N: 1 };
    const ownedIds = Object.keys(state.owned).sort((a, b) => {
      const pa = DATA.getPlantById(a), pb = DATA.getPlantById(b);
      return (rarityRank[pb.rarity] - rarityRank[pa.rarity]) || (state.owned[b].stars - state.owned[a].stars);
    });

    bench.innerHTML = ownedIds.map((pid) => {
      const p = DATA.getPlantById(pid);
      const o = state.owned[pid];
      const st = DATA.getUnitStats(p, o.stars);
      const deployed = state.chessFormation.some((f) => f.plantId === pid);
      const selected = selectedBenchPlantId === pid;
      return `
        <div class="bench-card rarity-${p.rarity} ${selected ? 'selected' : ''} ${deployed ? 'deployed' : ''}" data-bench="${pid}" title="${p.name}（${p.habitat}·${p.role}） 血${st.maxHp} 攻${st.atk}\n技能「${p.skillName}」：${DATA.getSkillDesc(p)}">
          ${deployed ? `<span class="bench-deployed-tag">上阵</span>` : ''}
          <div class="bench-art">
            <span class="bench-roman">${p.roman}</span>
            ${ART.renderPlantArt(p)}
            <span class="bench-role-pill">${p.role}</span>
          </div>
          <div class="bench-name">${p.name}</div>
          <div class="bench-meta">${p.habitat} · ${'★'.repeat(o.stars)}</div>
          <div class="bench-meta" style="color:var(--gold);margin-top:1px;">✦ ${p.skillName}</div>
        </div>
      `;
    }).join('');

    bench.querySelectorAll('[data-bench]').forEach((card) => {
      card.addEventListener('click', () => {
        if (battleRunning) return;
        const pid = card.dataset.bench;
        AUDIO.playClick();
        selectedBenchPlantId = selectedBenchPlantId === pid ? null : pid;
        if (selectedBenchPlantId) {
          const p = DATA.getPlantById(pid);
          renderChessSkillPreview(p, state.owned[pid].stars, false);
        } else {
          document.getElementById('chessSkillPreview').classList.add('hidden');
        }
        renderChessBench();
        renderChessBoard();
      });
    });
  }

  function renderChessSkillPreview(plant, stars, isEnemy, customName) {
    const box = document.getElementById('chessSkillPreview');
    if (!box || !plant) return;
    const st = DATA.getUnitStats(plant, stars);
    box.classList.remove('hidden');
    box.innerHTML = `
      <div>
        <strong>${isEnemy ? '[敌方] ' : ''}${customName || plant.name}</strong>
        <span style="color:var(--gold);margin:0 6px;">${plant.habitat} · ${plant.role} · ${'★'.repeat(stars)}</span>
        <span class="chess-skill-preview-desc">血 ${st.maxHp} · 攻 ${st.atk} ｜ <strong>✦ ${plant.skillName}</strong>：${DATA.getSkillDesc(plant)}</span>
      </div>
      <button class="btn-ghost btn-sm" id="previewDetailBtn">查看 3D 卡面</button>
    `;
    const btn = document.getElementById('previewDetailBtn');
    if (btn) btn.addEventListener('click', () => openDetailModal(plant.id));
  }

  function handlePlayerTileClick(col, row) {
    if (battleRunning) return;
    const stage = getActiveStage();
    const existingIdx = state.chessFormation.findIndex((f) => f.col === col && f.row === row);

    if (selectedBenchPlantId) {
      const alreadyIdx = state.chessFormation.findIndex((f) => f.plantId === selectedBenchPlantId);
      if (alreadyIdx !== -1) {
        // Move existing unit to this tile (swap if occupied)
        if (existingIdx !== -1) {
          const oldPos = { col: state.chessFormation[alreadyIdx].col, row: state.chessFormation[alreadyIdx].row };
          state.chessFormation[existingIdx].col = oldPos.col;
          state.chessFormation[existingIdx].row = oldPos.row;
        }
        state.chessFormation[alreadyIdx].col = col;
        state.chessFormation[alreadyIdx].row = row;
      } else if (existingIdx !== -1) {
        // Replace tile unit
        state.chessFormation[existingIdx].plantId = selectedBenchPlantId;
      } else {
        if (state.chessFormation.length >= stage.maxUnits) {
          showToast(`本关最多上阵 ${stage.maxUnits} 株植物，请先撤下或替换`);
          return;
        }
        state.chessFormation.push({ plantId: selectedBenchPlantId, col, row });
      }
      selectedBenchPlantId = null;
      AUDIO.playClick();
    } else if (existingIdx !== -1) {
      // Remove unit back to bench
      state.chessFormation.splice(existingIdx, 1);
      AUDIO.playClick();
    } else {
      showToast('请先从下方备战花架选择一张植物牌面');
      return;
    }

    saveState();
    renderChessTab();
  }

  function autoDeployBestSquad() {
    if (battleRunning) return;
    const stage = getActiveStage();
    const rScore = { UR: 560, SSR: 400, SR: 260, R: 160, N: 90 };
    const candidates = Object.keys(state.owned).map((pid) => {
      const p = DATA.getPlantById(pid);
      const o = state.owned[pid];
      return { pid, p, power: rScore[p.rarity] + o.stars * 85 };
    }).sort((a, b) => b.power - a.power).slice(0, stage.maxUnits);

    // Put tanks/strikers on front row (row 2), ranged/healers on back row (row 3)
    const frontSlots = [[1, 2], [2, 2], [0, 2], [3, 2]];
    const backSlots = [[1, 3], [2, 3], [0, 3], [3, 3]];
    const formation = [];
    const frontUnits = candidates.filter((c) => c.p.roleType === 'tank' || c.p.roleType === 'striker');
    const backUnits = candidates.filter((c) => !frontUnits.includes(c));

    frontUnits.forEach((c) => {
      const slot = frontSlots.shift() || backSlots.shift();
      if (slot) formation.push({ plantId: c.pid, col: slot[0], row: slot[1] });
    });
    backUnits.forEach((c) => {
      const slot = backSlots.shift() || frontSlots.shift();
      if (slot) formation.push({ plantId: c.pid, col: slot[0], row: slot[1] });
    });

    state.chessFormation = formation;
    selectedBenchPlantId = null;
    AUDIO.playClick();
    saveState();
    renderChessTab();
    showToast(`已为你自动布置最强 ${formation.length} 人阵容！`);
  }

  // --- Auto-Chess Real-Time Combat Simulation ---
  function startBattle() {
    if (battleRunning) return;
    if (!state.chessFormation.length) {
      showToast('请至少上阵 1 株植物再开始对局！');
      return;
    }
    const stage = getActiveStage();
    selectedBenchPlantId = null;

    // Build player & enemy teams
    const playerPlants = state.chessFormation.map((f) => DATA.getPlantById(f.plantId)).filter(Boolean);
    const enemyPlants = stage.enemies.map((e) => DATA.getPlantById(e.plantId)).filter(Boolean);
    const pSynMap = Object.fromEntries(DATA.computeSynergies(playerPlants).map((s) => [s.key, s.activeTier]));
    const eSynMap = Object.fromEntries(DATA.computeSynergies(enemyPlants).map((s) => [s.key, s.activeTier]));

    function buildUnit(plant, col, row, stars, side, synMap, extra = {}) {
      const st = DATA.getUnitStats(plant, stars, extra.hpScale || 1, extra.atkScale || 1);
      let maxHp = st.maxHp;
      let atk = st.atk;
      let speed = st.speed;
      let crit = st.crit;
      let critDmg = 1.65;
      let dmgRed = 0;
      let thorns = 0;
      let dodge = 0;
      let lifesteal = 0;
      let mpGain = 1;
      let skillBonus = 1;
      let slowOnHit = 0;
      let burnOnHit = 0;
      let shield = 0;

      // Apply synergy buffs
      if (synMap['草木'] >= 2) {
        speed *= synMap['草木'] >= 4 ? 1.42 : 1.22;
        if (plant.habitat === '草木') dodge = synMap['草木'] >= 4 ? 0.28 : 0.15;
      }
      if (synMap['荒漠'] >= 2) {
        if (synMap['荒漠'] >= 3) {
          dmgRed += 0.26; thorns = 0.36; atk *= 1.2;
        } else if (plant.habitat === '荒漠') {
          dmgRed += 0.22; thorns = 0.2;
        }
      }
      if (synMap['幽夜'] >= 2) {
        if (synMap['幽夜'] >= 4) {
          crit += 0.32; critDmg += 0.45; lifesteal = 0.15;
        } else if (plant.habitat === '幽夜') {
          crit += 0.26;
        }
        shield = Math.round(maxHp * 0.18);
      }
      if (synMap['水泽'] >= 3) slowOnHit = 0.24;
      if (synMap['林冠'] >= 2) {
        atk *= synMap['林冠'] >= 4 ? 1.36 : 1.18;
        mpGain = synMap['林冠'] >= 4 ? 1.55 : 1.28;
        if (synMap['林冠'] >= 4) skillBonus = 1.35;
      }
      if (synMap['炽焰'] >= 1) {
        atk *= 1.12;
        if (plant.habitat === '炽焰') burnOnHit = 0.045;
      }

      return {
        id: `${side}_${col}_${row}`, side, plant, name: extra.displayName || plant.name,
        stars, isBoss: !!extra.isBoss, col, row,
        hp: Math.round(maxHp), maxHp: Math.round(maxHp), shield,
        atk: Math.round(atk), def: st.def, speed, crit, critDmg,
        dmgRed, thorns, dodge, lifesteal, mpGain, skillBonus, slowOnHit, burnOnHit,
        mp: 20, atkTimer: 0.4 + Math.random() * 0.35, slowedUntil: 0,
        burnUntil: 0, burnPct: 0, burnSource: null,
        dmgDealt: 0, healDone: 0
      };
    }

    const units = [
      ...state.chessFormation.map((f) => buildUnit(DATA.getPlantById(f.plantId), f.col, f.row, state.owned[f.plantId].stars, 'player', pSynMap)),
      ...stage.enemies.map((e) => buildUnit(DATA.getPlantById(e.plantId), e.col, e.row, e.stars, 'enemy', eSynMap, e))
    ];

    battleRunning = true;
    battleState = { stage, units, pSynMap, eSynMap, elapsed: 0, tideTimer: 0, windTimer: 0, burnTimer: 0 };
    document.getElementById('chessFxLayer').innerHTML = '';
    document.getElementById('chessFloatLayer').innerHTML = '';
    updateChessControls();
    renderChessBoard();
    AUDIO.playClick();

    const tickMs = 100;
    battleTimer = setInterval(() => stepBattle((tickMs / 1000) * state.chessSpeed), tickMs);
  }

  function stopBattleLoop() {
    if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
    battleRunning = false;
  }

  function unitCenterPct(u) {
    return { x: (u.col + 0.5) * 25, y: (u.row + 0.5) * 25 };
  }

  function showBattleFloat(u, text, cls = 'dmg') {
    const layer = document.getElementById('chessFloatLayer');
    if (!layer) return;
    const pos = unitCenterPct(u);
    const el = document.createElement('div');
    el.className = `battle-float ${cls}`;
    el.style.left = `${pos.x + (Math.random() - 0.5) * 6}%`;
    el.style.top = `${Math.max(6, pos.y - 6)}%`;
    el.textContent = text;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }

  function showProjectile(from, to, color = '#f3c65f') {
    const svg = document.getElementById('chessFxLayer');
    if (!svg) return;
    const a = unitCenterPct(from);
    const b = unitCenterPct(to);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    line.setAttribute('stroke', color);
    line.setAttribute('stroke-width', '1.2');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('opacity', '0.92');
    svg.appendChild(line);
    setTimeout(() => line.remove(), 220);
  }

  function showSkillBanner(text) {
    const b = document.getElementById('chessSkillBanner');
    if (!b) return;
    b.textContent = text;
    b.classList.remove('hidden');
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    setTimeout(() => b.classList.add('hidden'), 1050);
  }

  function syncUnitDOM(u) {
    const node = document.getElementById(`unit-${u.id}`);
    if (!node) return;
    node.classList.toggle('dead', u.hp <= 0);
    node.classList.toggle('is-burning', !!(battleState && u.hp > 0 && u.burnUntil > battleState.elapsed));
    const hp = node.querySelector('.hp-fill');
    const sh = node.querySelector('.shield-fill');
    const mp = node.querySelector('.mp-fill');
    if (hp) hp.style.width = `${Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100))}%`;
    if (sh) sh.style.width = `${Math.max(0, Math.min(100, (u.shield / u.maxHp) * 100))}%`;
    if (mp) mp.style.width = `${Math.max(0, Math.min(100, u.mp))}%`;
  }

  function pulseUnitClass(u, cls) {
    const node = document.getElementById(`unit-${u.id}`);
    if (!node) return;
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }

  function applyDamage(attacker, target, rawDmg, isSkill = false) {
    if (target.hp <= 0) return;
    if (!isSkill && Math.random() < target.dodge) {
      showBattleFloat(target, '闪避', 'shield');
      return;
    }
    const isCrit = Math.random() < (attacker.crit || 0);
    let dmg = rawDmg * (isCrit ? attacker.critDmg : 1);
    dmg = dmg * (100 / (100 + target.def)) * (1 - (target.dmgRed || 0));
    dmg = Math.max(8, Math.round(dmg));

    let remain = dmg;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, remain);
      target.shield -= absorbed;
      remain -= absorbed;
    }
    target.hp = Math.max(0, target.hp - remain);
    attacker.dmgDealt += dmg;

    if (attacker.lifesteal > 0 && attacker.hp > 0) {
      const heal = Math.round(dmg * attacker.lifesteal);
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
      attacker.healDone += heal;
    }

    if (target.thorns > 0 && attacker.hp > 0 && !isSkill) {
      const reflect = Math.max(5, Math.round(dmg * target.thorns));
      attacker.hp = Math.max(0, attacker.hp - reflect);
      showBattleFloat(attacker, `-${reflect}`, 'dmg');
      syncUnitDOM(attacker);
    }

    pulseUnitClass(target, 'hit-flash');
    showBattleFloat(target, isCrit ? `暴击 -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'dmg');
    AUDIO.playAttack(isCrit);
    syncUnitDOM(target);
  }

  function stepBattle(dt) {
    if (!battleState) return;
    battleState.elapsed += dt;
    battleState.tideTimer += dt;
    battleState.windTimer += dt;
    battleState.burnTimer = (battleState.burnTimer || 0) + dt;

    // Periodic Burn (彼岸燃烧) DoT tick every 1.0s
    if (battleState.burnTimer >= 1.0) {
      battleState.burnTimer = 0;
      for (const u of battleState.units) {
        if (u.hp > 0 && u.burnUntil > battleState.elapsed && u.burnPct > 0) {
          const burnDmg = Math.max(12, Math.round(u.maxHp * u.burnPct));
          u.hp = Math.max(0, u.hp - burnDmg);
          if (u.burnSource) u.burnSource.dmgDealt += burnDmg;
          showBattleFloat(u, `灼烧 -${burnDmg}`, 'burn');
          syncUnitDOM(u);
        } else if (u.hp > 0 && u.burnUntil > 0 && u.burnUntil <= battleState.elapsed) {
          u.burnUntil = 0;
          syncUnitDOM(u);
        }
      }
    }

    const allies = battleState.units.filter((u) => u.side === 'player' && u.hp > 0);
    const enemies = battleState.units.filter((u) => u.side === 'enemy' && u.hp > 0);

    // Synergy periodic effects: 水泽 heal every 2.2s
    if (battleState.tideTimer >= 2.2) {
      battleState.tideTimer = 0;
      if (battleState.pSynMap['水泽'] >= 2) {
        const pct = battleState.pSynMap['水泽'] >= 3 ? 0.16 : 0.09;
        allies.forEach((u) => {
          const h = Math.round(u.maxHp * pct);
          u.hp = Math.min(u.maxHp, u.hp + h);
          showBattleFloat(u, `+${h}`, 'heal');
          syncUnitDOM(u);
        });
        AUDIO.playHeal();
      }
      if (battleState.eSynMap['水泽'] >= 2) {
        const pct = battleState.eSynMap['水泽'] >= 3 ? 0.14 : 0.08;
        enemies.forEach((u) => {
          const h = Math.round(u.maxHp * pct);
          u.hp = Math.min(u.maxHp, u.hp + h);
          syncUnitDOM(u);
        });
      }
    }

    // 草木 (4) periodic wind blade
    if (battleState.windTimer >= 3.0 && battleState.pSynMap['草木'] >= 4 && enemies.length && allies.length) {
      battleState.windTimer = 0;
      const t = enemies[Math.floor(Math.random() * enemies.length)];
      const caster = allies[0];
      showProjectile(caster, t, '#83b99a');
      applyDamage(caster, t, 55, true);
    }

    for (const u of battleState.units) {
      if (u.hp <= 0) continue;
      const foes = u.side === 'player' ? enemies : allies;
      const team = u.side === 'player' ? allies : enemies;
      if (!foes.length) break;

      const effSpeed = u.speed * (battleState.elapsed < u.slowedUntil ? 0.76 : 1);
      u.atkTimer -= dt * effSpeed;
      if (u.atkTimer > 0) continue;
      u.atkTimer = 1.15;

      // Nearest living target
      const target = [...foes].sort((a, b) =>
        (Math.abs(a.col - u.col) + Math.abs(a.row - u.row)) -
        (Math.abs(b.col - u.col) + Math.abs(b.row - u.row))
      )[0];

      pulseUnitClass(u, u.side === 'player' ? 'lunge-up' : 'lunge-down');

      // Cast skill at 100 mana
      if (u.mp >= 100) {
        u.mp = 0;
        const p = u.plant;
        const mult = (p.skillMult || 1.5) * u.skillBonus;
        if (u.side === 'player') showSkillBanner(`✦ ${u.name} · ${p.skillName}`);
        AUDIO.playSkill();

        if (p.skillType === 'healAll') {
          team.forEach((a) => {
            const h = Math.round(u.atk * mult * 1.1);
            a.hp = Math.min(a.maxHp, a.hp + h);
            u.healDone += h;
            showBattleFloat(a, `+${h}`, 'heal');
            syncUnitDOM(a);
          });
          AUDIO.playHeal();
        } else if (p.skillType === 'shield') {
          const sh = Math.round(u.maxHp * 0.24 * u.skillBonus);
          team.forEach((a) => {
            a.shield = Math.min(a.maxHp * 0.6, a.shield + sh);
            showBattleFloat(a, `盾+${sh}`, 'shield');
            syncUnitDOM(a);
          });
        } else if (p.skillType === 'burnAoe') {
          foes.slice(0, 3).forEach((f) => {
            showProjectile(u, f, '#f25864');
            applyDamage(u, f, u.atk * mult * 0.82, true);
            if (f.hp > 0) {
              f.burnUntil = battleState.elapsed + 4.0;
              f.burnPct = Math.max(f.burnPct || 0, 0.06);
              f.burnSource = u;
              syncUnitDOM(f);
            }
          });
        } else if (p.skillType === 'frostHeal') {
          team.forEach((a) => {
            const h = Math.round(u.atk * mult * 1.05);
            const sh = Math.round(a.maxHp * 0.18 * u.skillBonus);
            a.hp = Math.min(a.maxHp, a.hp + h);
            a.shield = Math.min(a.maxHp * 0.6, a.shield + sh);
            u.healDone += h;
            showBattleFloat(a, `+${h}`, 'heal');
            syncUnitDOM(a);
          });
          foes.forEach((f) => { f.slowedUntil = Math.max(f.slowedUntil || 0, battleState.elapsed + 2.8); });
          AUDIO.playHeal();
        } else if (p.skillType === 'aoe') {
          foes.slice(0, 3).forEach((f) => {
            showProjectile(u, f, DATA.RARITY_CONFIG[p.rarity].color);
            applyDamage(u, f, u.atk * mult * 0.78, true);
          });
        } else if (p.skillType === 'multi') {
          foes.slice(0, 2).forEach((f) => {
            showProjectile(u, f, '#f3c65f');
            applyDamage(u, f, u.atk * mult * 0.92, true);
          });
        } else if (p.skillType === 'drain') {
          showProjectile(u, target, '#e39a8b');
          applyDamage(u, target, u.atk * mult, true);
          const h = Math.round(u.atk * 0.95);
          u.hp = Math.min(u.maxHp, u.hp + h);
          u.healDone += h;
          showBattleFloat(u, `+${h}`, 'heal');
        } else {
          // snipe highest atk or lowest hp
          const snipeTarget = [...foes].sort((a, b) => a.hp - b.hp)[0] || target;
          showProjectile(u, snipeTarget, '#c9a8f2');
          applyDamage(u, snipeTarget, u.atk * mult, true);
        }
        syncUnitDOM(u);
      } else {
        // Basic attack
        showProjectile(u, target, u.side === 'player' ? '#e8c987' : '#e39a8b');
        applyDamage(u, target, u.atk, false);
        if (u.slowOnHit > 0) target.slowedUntil = battleState.elapsed + 2.2;
        if (u.burnOnHit > 0 && target.hp > 0) {
          target.burnUntil = battleState.elapsed + 4.0;
          target.burnPct = Math.max(target.burnPct || 0, u.burnOnHit);
          target.burnSource = u;
          syncUnitDOM(target);
        }
        u.mp = Math.min(100, u.mp + 26 * u.mpGain);
        syncUnitDOM(u);
      }
    }

    const aliveAllies = battleState.units.filter((u) => u.side === 'player' && u.hp > 0);
    const aliveEnemies = battleState.units.filter((u) => u.side === 'enemy' && u.hp > 0);

    if (!aliveEnemies.length || !aliveAllies.length) {
      const won = aliveAllies.length > 0;
      finishBattle(won);
    }
  }

  function finishBattle(won) {
    stopBattleLoop();
    const stage = battleState.stage;
    const isFirst = won && !state.clearedStages.includes(stage.id);
    const reward = won ? (isFirst ? stage.rewardFirst : stage.rewardRepeat) : null;

    if (won) {
      AUDIO.playVictory();
      state.stats.battlesWon += 1;
      if (isFirst) state.clearedStages.push(stage.id);
      if (reward.dew) state.dewdrops += reward.dew;
      if (reward.ticket) state.sunTickets += reward.ticket;
      if (reward.pollen) state.pollen += reward.pollen;
      saveState();
      renderTopBar();
    } else {
      AUDIO.playDefeat();
    }

    const mvp = [...battleState.units].filter((u) => u.side === 'player').sort((a, b) => (b.dmgDealt + b.healDone) - (a.dmgDealt + a.healDone))[0];
    const nextStage = DATA.STAGES.find((s) => s.id === stage.id + 1);

    document.getElementById('resultContent').innerHTML = `
      <p class="eyebrow">${won ? 'VICTORY' : 'DEFEAT'}</p>
      <h2 class="view-title" style="margin-bottom:8px;">${won ? `<em>${stage.roman} · ${stage.name} 通关！</em>` : '月影暂歇 · 再试一次'}</h2>
      <p class="view-desc" style="margin:0 auto 16px;">${won ? (isFirst ? '首次通关此关卡，已获丰厚星契与晨露奖励！' : '再次凯旋，收获重复挑战奖励！') : '试试调整前排守御站位、激活羁绊或去图鉴为植物升星吧。'}</p>
      ${mvp ? `<div class="rates-note" style="margin-bottom:16px;">本场 MVP：<strong>${mvp.name}</strong>（输出 ${mvp.dmgDealt} · 治疗 ${mvp.healDone}）</div>` : ''}
      ${reward ? `<div class="rates-note" style="margin-bottom:18px;color:var(--gold-hi);">获得：晨露 +${reward.dew || 0}${reward.ticket ? ` · 星契 +${reward.ticket}` : ''} · 花粉 +${reward.pollen || 0}</div>` : ''}
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button class="btn-ghost" id="resCloseBtn">返回布阵</button>
        ${won && nextStage ? `<button class="btn-gold" id="resNextBtn">挑战第 ${nextStage.id} 关 →</button>` : ''}
        ${!won ? `<button class="btn-gold" id="resPullBtn">前往占卜增强阵容</button>` : ''}
      </div>
    `;
    document.getElementById('battleResultModal').classList.remove('hidden');
    document.getElementById('resCloseBtn').addEventListener('click', () => {
      closeModal('battleResultModal');
      renderChessTab();
    });
    const nextBtn = document.getElementById('resNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        closeModal('battleResultModal');
        state.selectedStageId = nextStage.id;
        saveState();
        renderChessTab();
      });
    }
    const pullBtn = document.getElementById('resPullBtn');
    if (pullBtn) {
      pullBtn.addEventListener('click', () => {
        closeModal('battleResultModal');
        switchTab('summon');
      });
    }
  }

  // === TAB 3: GREENHOUSE ===
  function renderGardenTab() {
    document.getElementById('gardenTotalRate').textContent = getTotalGardenRate();
    const grid = document.getElementById('gardenGrid');
    grid.innerHTML = '';

    state.planted.forEach((pid, idx) => {
      const card = document.createElement('div');
      if (!pid || !state.owned[pid]) {
        card.className = 'slot-card empty';
        card.innerHTML = `<div class="empty-plus">+</div><div style="font-size:13px;color:var(--muted);">安置植物塔罗</div>`;
        card.addEventListener('click', () => openPickerModal(idx));
      } else {
        const p = DATA.getPlantById(pid);
        const o = state.owned[pid];
        const rate = DATA.getDewRateForOwned(p, o);
        const dewReady = Math.floor(state.pendingDew[idx] || 0);
        card.className = 'slot-card';
        card.innerHTML = `
          ${dewReady >= 2 ? `<button class="dew-bubble" data-collect="${idx}">+${dewReady} 露</button>` : ''}
          <div class="slot-art" data-detail="${pid}">${ART.renderPlantArt(p)}</div>
          <div class="slot-info">
            <div class="slot-name">${p.roman} · ${p.name}</div>
            <div class="slot-meta">${p.habitat} · ${'★'.repeat(o.stars)} · ${rate} 露/分</div>
          </div>
        `;
        const b = card.querySelector('[data-collect]');
        if (b) b.addEventListener('click', (e) => { e.stopPropagation(); collectSlotDew(idx, e.clientX, e.clientY); });
        card.querySelector('[data-detail]').addEventListener('click', () => openDetailModal(pid, idx));
      }
      grid.appendChild(card);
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
    state.pendingDew.forEach((v, i) => {
      const n = Math.floor(v || 0);
      if (n > 0) { total += n; state.pendingDew[i] -= n; }
    });
    if (total <= 0) { showToast('花房露珠尚未凝结，稍后再来看看吧'); return; }
    state.dewdrops += total;
    state.stats.gardenDewCollected += total;
    AUDIO.playDewPop();
    showToast(`收获了 ${total} 滴晨露！`);
    saveState();
    renderTopBar();
    renderGardenTab();
  }

  function waterAllPlants() {
    const now = Date.now();
    if (now < state.waterCooldownUntil) {
      showToast(`花房湿润中，请 ${Math.ceil((state.waterCooldownUntil - now) / 1000)} 秒后再试`);
      return;
    }
    const rate = getTotalGardenRate();
    if (rate <= 0) { showToast('请先安置植物再浇水'); return; }
    const bonus = Math.max(25, Math.round(rate * 2));
    state.dewdrops += bonus;
    state.stats.gardenDewCollected += bonus;
    state.waterCooldownUntil = now + 30000;
    AUDIO.playWater();
    showToast(`晨雾降临，额外凝结了 +${bonus} 晨露！`);
    saveState();
    renderTopBar();
    updateWaterCooldownUI();
  }

  function updateWaterCooldownUI() {
    const btn = document.getElementById('waterAllBtn');
    if (!btn) return;
    const rem = Math.ceil((state.waterCooldownUntil - Date.now()) / 1000);
    btn.disabled = rem > 0;
    btn.textContent = rem > 0 ? `湿润中 (${rem}s)` : '晨雾浇水';
  }

  function openPickerModal(slotIdx) {
    pickerSlotIndex = slotIdx;
    const grid = document.getElementById('pickerGrid');
    grid.innerHTML = Object.keys(state.owned).map((pid) => {
      const p = DATA.getPlantById(pid);
      const o = state.owned[pid];
      return `
        <div class="tarot-codex-card rarity-${p.rarity}" style="padding:7px;" data-pick="${pid}">
          <div class="codex-art-frame">${ART.renderPlantArt(p)}</div>
          <div class="codex-name" style="font-size:13px;text-align:center;">${p.name}</div>
          <div class="codex-en" style="text-align:center;">${'★'.repeat(o.stars)} · ${DATA.getDewRateForOwned(p, o)}/分</div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-pick]').forEach((card) => {
      card.addEventListener('click', () => {
        const pid = card.dataset.pick;
        const exist = state.planted.indexOf(pid);
        if (exist !== -1 && exist !== pickerSlotIndex) state.planted[exist] = state.planted[pickerSlotIndex];
        state.planted[pickerSlotIndex] = pid;
        AUDIO.playClick();
        closeModal('pickerModal');
        saveState();
        renderGardenTab();
      });
    });
    document.getElementById('pickerModal').classList.remove('hidden');
  }

  // === TAB 4: TAROT CODEX ===
  function renderAlmanacTab() {
    const ownedCount = Object.keys(state.owned).length;
    const total = DATA.PLANTS.length;
    const pct = Math.round((ownedCount / total) * 100);
    document.getElementById('collectionCountText').textContent = `${ownedCount}/${total}`;
    document.getElementById('collectionPctText').textContent = `${pct}%`;
    document.getElementById('completionRing').style.background = `conic-gradient(var(--gold) ${pct * 3.6}deg, rgba(255,255,255,0.08) 0deg)`;

    const rf = document.getElementById('rarityFilters');
    rf.innerHTML = ['ALL', ...DATA.RARITY_ORDER].map((c) => `
      <button class="filter-pill ${almanacRarityFilter === c ? 'active' : ''}" data-rf="${c}">${c === 'ALL' ? '全部' : `${c} · ${DATA.RARITY_CONFIG[c].label}`}</button>
    `).join('');
    rf.querySelectorAll('[data-rf]').forEach((btn) => btn.addEventListener('click', () => {
      AUDIO.playClick(); almanacRarityFilter = btn.dataset.rf; renderAlmanacTab();
    }));

    const hab = document.getElementById('habitatFilter').value;
    const own = document.getElementById('ownedFilter').value;
    const list = DATA.PLANTS.filter((p) => {
      if (almanacRarityFilter !== 'ALL' && p.rarity !== almanacRarityFilter) return false;
      if (hab !== 'ALL' && p.habitat !== hab) return false;
      const isOwned = !!state.owned[p.id];
      if (own === 'OWNED' && !isOwned) return false;
      if (own === 'MISSING' && isOwned) return false;
      return true;
    });

    const grid = document.getElementById('almanacGrid');
    grid.innerHTML = list.map((p) => {
      const o = state.owned[p.id];
      const syn = DATA.SYNERGIES[p.habitat];
      const st = DATA.getUnitStats(p, o ? o.stars : 1);
      const dew = o ? DATA.getDewRateForOwned(p, o) : p.dewRate;
      return `
        <div class="tarot-codex-card rarity-${p.rarity} ${p.urTheme ? 'theme-' + p.urTheme : ''}" data-detail="${p.id}">
          <div class="codex-card-surface">
            ${ART.render3DPlantWindow(p, { locked: !o, showPills: false })}
            <div class="codex-top-bar">
              <span class="codex-roman-pill">${p.roman} · ${p.arcana}</span>
              <span class="rarity-pill ${p.rarity} ${p.urTheme ? 'theme-' + p.urTheme : ''}">${p.rarity} · ${DATA.RARITY_CONFIG[p.rarity].label}</span>
            </div>
            <div class="codex-face-overlay">
              <div class="codex-face-pills">
                <span class="art-mini-pill" style="color:${syn.color}">${ART.icon(syn.icon)}${p.habitat}</span>
                <span class="codex-stars">${o ? '★'.repeat(o.stars) : `NO.${p.no}`}</span>
              </div>
              <div class="codex-row">
                <span class="codex-name">${o ? p.name : '未收录花契'}</span>
                <span class="art-mini-pill">${p.role}</span>
              </div>
              <p class="codex-face-desc">${o ? p.description : `“${p.flowerLanguage}” · 栖息于${p.habitat}`}</p>
              <div class="codex-face-meta">
                <span>血 <strong>${st.maxHp}</strong> · 攻 <strong>${st.atk}</strong></span>
                <span><strong>${dew}</strong> 露/分</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-detail]').forEach((card) => {
      bind3DTilt(card, 14);
      card.addEventListener('click', () => openDetailModal(card.dataset.detail));
    });
  }

  // --- Plant Detail Modal (2D Layered Parallax & Holographic Flash Tarot Card) ---
  function openDetailModal(plantId, fromGardenSlot = null) {
    const p = DATA.getPlantById(plantId);
    if (!p) return;
    const o = state.owned[plantId];
    const cfg = DATA.RARITY_CONFIG[p.rarity];
    const stats = DATA.getUnitStats(p, o ? o.stars : 1);
    const upgradeCost = o ? getStarUpgradeCost(p, o.stars) : 0;
    const isPlanted = state.planted.includes(plantId);
    const isFeatured = state.featuredPlantId === plantId;

    document.getElementById('detailContent').innerHTML = `
      <div class="tilt-stage">
        <div class="tilt-tarot rarity-${p.rarity} ${p.urTheme ? 'theme-' + p.urTheme : ''}" id="tiltCardEl" style="background:${cfg.bg};border-color:${cfg.border};">
          <div class="codex-card-surface" style="width:100%;height:100%;">${ART.render3DPlantWindow(p, { locked: !o })}</div>
        </div>
        <div class="tilt-drag-hint">✦ 移动光标欣赏分层景深与 ${p.rarity === 'UR' ? 'UR 星穹动态棱镜闪卡' : p.rarity === 'SSR' ? 'SSR 鎏金星砂闪卡' : p.rarity === 'SR' ? 'SR 紫晶丝绸闪卡' : '塔罗卡面'}</div>
      </div>
      <div>
        <div class="detail-roman">ARCANA ${p.roman} · ${p.arcana} · ${p.habitat}</div>
        <h2 style="margin:0;font-family:var(--font-serif);font-size:28px;color:var(--gold-hi);">${o ? p.name : '未收录植物'}</h2>
        <p class="detail-en">${p.en} · ${p.rarity} ${cfg.label}</p>
        <blockquote class="detail-quote">“${p.flowerLanguage}”</blockquote>
        <p class="detail-desc">${o ? p.description : '在星庭占卜中抽中此植物后，即可解锁完整插画与自走棋参战权限。'}</p>

        <div class="detail-stats">
          <div class="stat-box"><div class="stat-box-lbl">生命</div><div class="stat-box-val">${stats.maxHp}</div></div>
          <div class="stat-box"><div class="stat-box-lbl">攻击</div><div class="stat-box-val">${stats.atk}</div></div>
          <div class="stat-box"><div class="stat-box-lbl">定位</div><div class="stat-box-val">${p.role}</div></div>
          <div class="stat-box"><div class="stat-box-lbl">产露</div><div class="stat-box-val">${o ? DATA.getDewRateForOwned(p, o) : p.dewRate}/分</div></div>
        </div>
        <div class="detail-skill-card">
          <div class="detail-skill-head">✦ 秘仪技能 · ${p.skillName}</div>
          <div class="detail-skill-body">${DATA.getSkillDesc(p)}（满能量时自动释放，受林冠羁绊技能威力加成）</div>
        </div>

        ${o ? `
          <div class="detail-actions">
            ${o.stars < 5 ? `<button class="btn-gold btn-sm" id="starUpBtn">升星突破 (${upgradeCost} 花粉)</button>` : `<span class="rarity-pill SSR">已达满星</span>`}
            <button class="btn-ghost btn-sm" id="togglePlantBtn">${isPlanted ? '移出花房' : '移入花房'}</button>
            <button class="btn-ghost btn-sm" id="setFeaturedBtn">${isFeatured ? '✓ 当前看板' : '设为看板'}</button>
            ${fromGardenSlot !== null ? `<button class="btn-ghost btn-sm" id="swapSlotBtn">更换</button>` : ''}
          </div>
          <p style="font-size:11.5px;color:var(--faint);margin-top:10px;">已相遇 ${o.count} 次 · 重复转化 ${cfg.pollenValue} 花粉</p>
        ` : ''}
      </div>
    `;

    const tilt = document.getElementById('tiltCardEl');
    if (tilt) bind3DTilt(tilt, 18);

    if (o) {
      const sBtn = document.getElementById('starUpBtn');
      if (sBtn) sBtn.addEventListener('click', () => {
        if (state.pollen < upgradeCost) { showToast(`花粉不足，还差 ${upgradeCost - state.pollen}`); return; }
        state.pollen -= upgradeCost;
        o.stars += 1;
        AUDIO.playLevelUp();
        showToast(`${p.name} 突破至 ${o.stars}★！战力与产露大幅提升`);
        saveState(); renderTopBar();
        if (currentTab === 'almanac') renderAlmanacTab();
        if (currentTab === 'garden') renderGardenTab();
        if (currentTab === 'chess') renderChessTab();
        openDetailModal(p.id, fromGardenSlot);
      });
      document.getElementById('togglePlantBtn').addEventListener('click', () => {
        if (isPlanted) {
          state.planted[state.planted.indexOf(p.id)] = null;
        } else {
          const empty = state.planted.indexOf(null);
          if (empty === -1) { showToast('月下花房已满 6 盆，请先移出一株'); return; }
          state.planted[empty] = p.id;
        }
        AUDIO.playClick(); saveState();
        if (currentTab === 'garden') renderGardenTab();
        openDetailModal(p.id, fromGardenSlot);
      });
      document.getElementById('setFeaturedBtn').addEventListener('click', () => {
        state.featuredPlantId = p.id; AUDIO.playClick(); saveState();
        showToast(`已将「${p.name}」设为常驻温室看板`);
        openDetailModal(p.id, fromGardenSlot);
      });
      const swapBtn = document.getElementById('swapSlotBtn');
      if (swapBtn) swapBtn.addEventListener('click', () => { closeModal('detailModal'); openPickerModal(fromGardenSlot); });
    }
    document.getElementById('detailModal').classList.remove('hidden');
  }

  // === TAB 5: MARKET, CHECK-IN & ACHIEVEMENTS ===
  function renderMarketTab() {
    const canClaim = state.checkin.lastDate !== todayKey();
    const nextIdx = state.checkin.streakDay % 7;
    const claimBtn = document.getElementById('claimCheckinBtn');
    claimBtn.disabled = !canClaim;
    claimBtn.textContent = canClaim ? '领取今日花信' : '今日已签到';

    document.getElementById('checkinGrid').innerHTML = DATA.CHECKIN_REWARDS.map((r, i) => {
      const claimed = canClaim ? i < nextIdx : i <= (state.checkin.streakDay - 1 + 7) % 7;
      const isToday = canClaim && i === nextIdx;
      const ico = r.type === 'dew' ? 'drop' : r.type === 'ticket' ? 'moon' : r.type === 'pollen' ? 'sparkle' : 'crown';
      return `
        <div class="checkin-day ${claimed ? 'claimed' : ''} ${isToday ? 'today' : ''}">
          ${claimed ? `<span class="stamp-mark">✦</span>` : ''}
          <div class="checkin-day-num">第 ${r.day} 夜</div>
          <div class="checkin-day-ico">${ART.icon(ico)}</div>
          <div class="checkin-day-lbl">${r.label}</div>
        </div>
      `;
    }).join('');

    document.getElementById('shopGrid').innerHTML = DATA.SHOP_ITEMS.map((item) => `
      <div class="shop-card">
        <div class="shop-top">
          <div class="shop-ico">${ART.icon(item.icon)}</div>
          <div>
            <h4 class="shop-name">${item.name}</h4>
            <p class="shop-desc">${item.desc}</p>
          </div>
        </div>
        <button class="btn-ghost btn-sm" style="width:100%;" data-shop="${item.id}">${item.cost} 花粉兑换</button>
      </div>
    `).join('');
    document.querySelectorAll('[data-shop]').forEach((b) => b.addEventListener('click', () => buyShopItem(b.dataset.shop)));

    document.getElementById('achievementList').innerHTML = DATA.ACHIEVEMENTS.map((a) => {
      const claimed = state.claimedAchievements.includes(a.id);
      const ready = !claimed && a.check(state);
      const rText = a.rewardType === 'dew' ? `晨露 ${a.amount}` : a.rewardType === 'ticket' ? `星契 ${a.amount}` : `花粉 ${a.amount}`;
      return `
        <div class="ach-row ${claimed ? 'done' : ''} ${ready ? 'ready' : ''}">
          <div>
            <div class="ach-title">${a.name}</div>
            <div class="ach-desc">${a.desc}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="ach-reward">${rText}</span>
            ${claimed ? `<span style="font-size:11px;color:var(--faint);">已领</span>`
              : ready ? `<button class="btn-gold btn-sm" data-ach="${a.id}">领取</button>`
              : `<span style="font-size:11px;color:var(--faint);">未完成</span>`}
          </div>
        </div>
      `;
    }).join('');
    document.querySelectorAll('[data-ach]').forEach((b) => b.addEventListener('click', () => claimAchievement(b.dataset.ach)));
  }

  function claimDailyCheckin() {
    if (state.checkin.lastDate === todayKey()) return;
    const r = DATA.CHECKIN_REWARDS[state.checkin.streakDay % 7];
    if (r.type === 'dew') state.dewdrops += r.amount;
    if (r.type === 'ticket') state.sunTickets += r.amount;
    if (r.type === 'pollen') state.pollen += r.amount;
    if (r.type === 'bundle') { state.dewdrops += r.dew; state.sunTickets += r.ticket; }
    state.checkin.lastDate = todayKey();
    state.checkin.streakDay = (state.checkin.streakDay + 1) % 7;
    AUDIO.playCoin(); showToast(`签到成功，获得 ${r.label}`);
    saveState(); renderTopBar(); renderMarketTab();
  }

  function buyShopItem(id) {
    const item = DATA.SHOP_ITEMS.find((x) => x.id === id);
    if (!item) return;
    if (state.pollen < item.cost) { showToast(`花粉不足，还差 ${item.cost - state.pollen}`); return; }
    state.pollen -= item.cost;
    if (item.rewardType === 'dew') { state.dewdrops += item.amount; showToast(`兑换成功：晨露 +${item.amount}`); }
    else if (item.rewardType === 'ticket') { state.sunTickets += item.amount; showToast(`兑换成功：星契 ×${item.amount}`); }
    else if (item.rewardType === 'plant') {
      const p = DATA.getPlantById(item.plantId);
      if (!state.owned[p.id]) {
        state.owned[p.id] = { count: 1, stars: 1, obtainedAt: Date.now() };
        showToast(`成功领养「${p.name}」并点亮塔罗图鉴！`);
      } else {
        const refund = DATA.RARITY_CONFIG[p.rarity].pollenValue;
        state.owned[p.id].count += 1; state.pollen += refund;
        showToast(`已拥有「${p.name}」，返还 ${refund} 花粉`);
      }
    }
    AUDIO.playCoin(); saveState(); renderTopBar(); renderMarketTab();
  }

  function claimAchievement(id) {
    const a = DATA.ACHIEVEMENTS.find((x) => x.id === id);
    if (!a || state.claimedAchievements.includes(id) || !a.check(state)) return;
    state.claimedAchievements.push(id);
    if (a.rewardType === 'dew') state.dewdrops += a.amount;
    if (a.rewardType === 'ticket') state.sunTickets += a.amount;
    if (a.rewardType === 'pollen') state.pollen += a.amount;
    AUDIO.playLevelUp(); showToast(`达成「${a.name}」奖励已领取！`);
    saveState(); renderTopBar(); renderMarketTab();
  }

  // --- Modals ---
  function openRatesModal(banner) {
    document.getElementById('ratesModalTitle').textContent = `${banner.name} · 概率公示`;
    const rows = DATA.RARITY_ORDER.filter((c) => (banner.rates[c] || 0) > 0).map((c) => `
      <tr>
        <td><span class="rarity-pill ${c}">${c} · ${DATA.RARITY_CONFIG[c].label}</span></td>
        <td><strong>${(banner.rates[c] * 100).toFixed(1)}%</strong></td>
        <td style="font-size:12px;color:var(--muted);">${DATA.getPlantsByRarity(c).map((p) => p.name).join('、')}</td>
      </tr>
    `).join('');
    document.getElementById('ratesModalContent').innerHTML = `
      <table class="rates-table"><thead><tr><th>稀有度</th><th>基础概率</th><th>包含植物</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="rates-note">${banner.pityUR > 0 ? '十连必出 SR 珍蕊以上；最多 40 抽必出 SSR 神木以上；最多 80 抽必出 UR 星穹；限定池享 50/50 UP 保护，歪一次下次必中当期 UP。' : '花粉池用于快速扩充与升星基础植物。'}</div>
    `;
    document.getElementById('ratesModal').classList.remove('hidden');
  }

  function openHistoryModal() {
    const m = document.getElementById('historyModalContent');
    m.innerHTML = state.history.length ? state.history.map((h) => {
      const d = new Date(h.ts);
      const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      return `<div class="history-row"><div style="display:flex;gap:8px;align-items:center;"><span class="rarity-pill ${h.rarity}">${h.rarity}</span><span>${h.roman || ''} ${h.plantName}</span>${h.isNew ? '<span class="new-tag">NEW</span>' : ''}</div><span style="font-size:11.5px;color:var(--faint);">${h.bannerName} · ${t}</span></div>`;
    }).join('') : `<p style="text-align:center;color:var(--muted);padding:20px;">尚无占卜记录</p>`;
    document.getElementById('historyModal').classList.remove('hidden');
  }

  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

  // --- Ambient & Reveal Particles ---
  function initPollenCanvas() {
    const c = document.getElementById('pollenCanvas');
    const ctx = c.getContext('2d');
    let w = (c.width = window.innerWidth), h = (c.height = window.innerHeight);
    const motes = Array.from({ length: 28 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2,
      vx: -0.14 + Math.random() * 0.28, vy: -0.12 - Math.random() * 0.22, a: 0.16 + Math.random() * 0.38
    }));
    window.addEventListener('resize', () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; });
    (function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx; m.y += m.vy;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 224, 155, ${m.a})`; ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }

  const rCanvas = document.getElementById('revealParticleCanvas');
  const rCtx = rCanvas.getContext('2d');
  let rParticles = [], rLoopOn = false;
  function startRevealParticles(color) {
    rCanvas.width = window.innerWidth; rCanvas.height = window.innerHeight;
    rParticles = Array.from({ length: 28 }, () => ({
      x: Math.random() * rCanvas.width, y: Math.random() * rCanvas.height,
      vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.8,
      r: 2 + Math.random() * 3, color, life: 999, maxLife: 999, ambient: true
    }));
    if (!rLoopOn) { rLoopOn = true; requestAnimationFrame(revealLoop); }
  }
  function burstParticles(x, y, color, count = 40) {
    rCanvas.width = window.innerWidth; rCanvas.height = window.innerHeight;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, spd = 2.5 + Math.random() * 8;
      rParticles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 1.5,
        r: 2 + Math.random() * 4, color: i % 3 === 0 ? '#fff6dd' : color,
        life: 44 + Math.random() * 30, maxLife: 74, ambient: false
      });
    }
    if (!rLoopOn) { rLoopOn = true; requestAnimationFrame(revealLoop); }
  }
  function revealLoop() {
    const open = !document.getElementById('revealOverlay').classList.contains('hidden');
    rCtx.clearRect(0, 0, rCanvas.width, rCanvas.height);
    rParticles = rParticles.filter((p) => {
      p.x += p.vx; p.y += p.vy;
      if (!p.ambient) { p.vy += 0.13; p.life -= 1; }
      else if (p.y < -10) { p.y = rCanvas.height + 10; p.x = Math.random() * rCanvas.width; }
      rCtx.globalAlpha = p.ambient ? 0.48 : Math.max(0, p.life / p.maxLife);
      rCtx.fillStyle = p.color;
      rCtx.beginPath(); rCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); rCtx.fill();
      return p.ambient ? open : p.life > 0;
    });
    rCtx.globalAlpha = 1;
    if (rParticles.length && open) requestAnimationFrame(revealLoop); else rLoopOn = false;
  }

  // Real-time greenhouse tick
  setInterval(() => {
    let changed = false;
    state.planted.forEach((pid, i) => {
      if (!pid || !state.owned[pid]) return;
      const p = DATA.getPlantById(pid);
      const rate = DATA.getDewRateForOwned(p, state.owned[pid]);
      const cap = Math.max(60, rate * 20);
      const prev = Math.floor(state.pendingDew[i] || 0);
      state.pendingDew[i] = Math.min(cap, (state.pendingDew[i] || 0) + rate / 60);
      if (Math.floor(state.pendingDew[i]) !== prev) changed = true;
    });
    if (changed) {
      if (currentTab === 'garden') renderGardenTab();
      renderTopBar();
    } else if (currentTab === 'garden') updateWaterCooldownUI();
  }, 1000);
  setInterval(saveState, 15000);

  // --- Init ---
  function init() {
    hydrateIcons();
    initFireflies();
    initPollenCanvas();

    document.querySelectorAll('.nav-btn').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      state.muted = !state.muted; AUDIO.setMuted(state.muted); saveState(); renderTopBar();
    });
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (confirm('确定要清空所有森屿花契存档并重新开始吗？')) {
        localStorage.removeItem(SAVE_KEY);
        stopBattleLoop();
        state = createDefaultState();
        AUDIO.setMuted(false);
        renderTopBar();
        switchTab('summon');
        showToast('已重置存档，欢迎重返月下花庭');
      }
    });

    // Chess buttons
    document.getElementById('chessAutoDeployBtn').addEventListener('click', autoDeployBestSquad);
    document.getElementById('chessClearBtn').addEventListener('click', () => {
      if (battleRunning) return;
      state.chessFormation = []; selectedBenchPlantId = null; saveState(); renderChessTab();
    });
    document.getElementById('chessSpeedBtn').addEventListener('click', () => {
      state.chessSpeed = state.chessSpeed === 1 ? 2 : 1;
      document.getElementById('chessSpeedBtn').textContent = `${state.chessSpeed}× 速度`;
      saveState();
    });
    document.getElementById('chessStartBtn').addEventListener('click', startBattle);

    // Garden & Market
    document.getElementById('waterAllBtn').addEventListener('click', waterAllPlants);
    document.getElementById('collectAllBtn').addEventListener('click', collectAllDew);
    document.getElementById('habitatFilter').addEventListener('change', renderAlmanacTab);
    document.getElementById('ownedFilter').addEventListener('change', renderAlmanacTab);
    document.getElementById('claimCheckinBtn').addEventListener('click', claimDailyCheckin);

    // Reveal overlay
    document.getElementById('ritualTriggerBtn').addEventListener('click', triggerRitualOpen);
    document.getElementById('tarotFan').addEventListener('click', triggerRitualOpen);
    document.getElementById('flipAllBtn').addEventListener('click', flipAllRevealCards);
    document.getElementById('pullAgainBtn').addEventListener('click', () => { state.activeBannerId = lastBannerId; executePull(lastPullCount); });
    document.getElementById('closeRevealBtn').addEventListener('click', closeRevealOverlay);
    document.getElementById('closeSplashBtn').addEventListener('click', showNextSplash);

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd && bd.id !== 'battleResultModal') bd.classList.add('hidden'); }));
    window.addEventListener('beforeunload', saveState);

    renderTopBar();
    renderSummonTab();
  }

  init();
})();
