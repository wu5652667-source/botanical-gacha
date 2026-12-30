// 森屿花契 · Web Audio 合成音效（塔罗洗牌 / 占卜鸣响 / 自走棋战斗 / 花房晨露）

window.BotanicalAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(val) { muted = !!val; }
  function isMuted() { return muted; }

  function tone(freq, duration = 0.32, type = 'sine', gainVal = 0.1, delay = 0, slideTo = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() { tone(520, 0.07, 'triangle', 0.045, 0, 620); }
  function playDewPop() {
    tone(580, 0.12, 'sine', 0.08, 0, 1120);
    tone(880, 0.18, 'triangle', 0.04, 0.05, 1320);
  }
  function playWater() {
    [460, 580, 720, 860, 1020].forEach((f, i) => {
      tone(f + Math.random() * 50, 0.15, 'sine', 0.045, i * 0.045, f * 1.3);
    });
  }
  function playShuffle() {
    for (let i = 0; i < 6; i++) {
      tone(220 + i * 55, 0.06, 'triangle', 0.032, i * 0.05, 340 + i * 70);
    }
  }
  function playPullStart() {
    playShuffle();
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      tone(f, 0.42, 'sine', 0.05, 0.28 + i * 0.065);
    });
  }
  function playSeedOpen(rarity) {
    if (rarity === 'UR') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => {
        tone(f, 0.95, 'triangle', 0.085, i * 0.062);
        tone(f * 1.5, 0.55, 'sine', 0.032, i * 0.062 + 0.04);
      });
    } else if (rarity === 'SSR') {
      [440, 554.37, 659.25, 880, 1108.73, 1318.5].forEach((f, i) => {
        tone(f, 0.85, 'triangle', 0.085, i * 0.068);
        tone(f * 2, 0.45, 'sine', 0.035, i * 0.068 + 0.04);
      });
    } else if (rarity === 'SR') {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        tone(f, 0.55, 'triangle', 0.075, i * 0.065);
      });
    } else if (rarity === 'R') {
      tone(440, 0.28, 'sine', 0.065, 0);
      tone(587.33, 0.36, 'sine', 0.055, 0.06);
    } else {
      tone(392, 0.24, 'triangle', 0.055, 0);
      tone(523.25, 0.28, 'sine', 0.05, 0.05);
    }
  }
  function playCardFlip(rarity) {
    tone(290, 0.09, 'triangle', 0.04, 0, 590);
    if (rarity === 'UR') {
      [659.25, 880, 1174.66, 1567.98, 2093.0].forEach((f, i) => tone(f, 0.78, 'sine', 0.07, 0.03 + i * 0.05));
    } else if (rarity === 'SSR') {
      [587.33, 783.99, 1046.5, 1567.98].forEach((f, i) => tone(f, 0.65, 'sine', 0.065, 0.04 + i * 0.055));
    } else if (rarity === 'SR') {
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.4, 'triangle', 0.055, 0.04 + i * 0.05));
    }
  }
  function playAttack(isCrit) {
    if (isCrit) {
      tone(380, 0.14, 'sawtooth', 0.045, 0, 140);
      tone(780, 0.18, 'triangle', 0.055, 0.02, 520);
    } else {
      tone(280 + Math.random() * 80, 0.08, 'triangle', 0.032, 0, 150);
    }
  }
  function playSkill() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.32, 'sine', 0.045, i * 0.04));
  }
  function playHeal() {
    tone(523.25, 0.22, 'sine', 0.045, 0, 659.25);
    tone(659.25, 0.28, 'sine', 0.04, 0.07, 783.99);
  }
  function playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.65, 'triangle', 0.08, i * 0.08));
  }
  function playDefeat() {
    [349.23, 311.13, 277.18, 220].forEach((f, i) => tone(f, 0.45, 'sine', 0.06, i * 0.1));
  }
  function playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.45, 'triangle', 0.07, i * 0.06));
  }
  function playCoin() {
    tone(987.77, 0.14, 'sine', 0.055, 0);
    tone(1318.51, 0.28, 'sine', 0.065, 0.06);
  }

  return {
    setMuted, isMuted,
    playClick, playDewPop, playWater,
    playShuffle, playPullStart, playSeedOpen, playCardFlip,
    playAttack, playSkill, playHeal, playVictory, playDefeat,
    playLevelUp, playCoin
  };
})();
