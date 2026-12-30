// 植遇手账 · Web Audio Botanical Sound Synthesizer
// Produces gentle kalimba plucks, dewdrop pops, card flips & rarity chimes with zero external audio files.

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

  function setMuted(val) {
    muted = !!val;
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, duration = 0.35, type = 'sine', gainVal = 0.12, delay = 0, slideTo = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    tone(520, 0.08, 'triangle', 0.05, 0, 620);
  }

  function playDewPop() {
    tone(580, 0.12, 'sine', 0.09, 0, 1120);
    tone(880, 0.18, 'triangle', 0.04, 0.05, 1320);
  }

  function playWater() {
    [480, 620, 740, 880, 1040].forEach((f, i) => {
      tone(f + Math.random() * 60, 0.16, 'sine', 0.05, i * 0.045, f * 1.35);
    });
  }

  function playSeedOpen(rarity) {
    if (rarity === 'UR') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, 0.7, 'triangle', 0.09, i * 0.075);
        tone(f * 2, 0.45, 'sine', 0.04, i * 0.075 + 0.04);
      });
    } else if (rarity === 'SSR') {
      [493.88, 622.25, 739.99, 987.77].forEach((f, i) => {
        tone(f, 0.55, 'triangle', 0.085, i * 0.07);
      });
    } else if (rarity === 'SR') {
      [440, 554.37, 659.25].forEach((f, i) => {
        tone(f, 0.4, 'sine', 0.08, i * 0.065);
      });
    } else if (rarity === 'R') {
      tone(440, 0.28, 'sine', 0.07, 0);
      tone(587.33, 0.34, 'sine', 0.06, 0.06);
    } else {
      tone(392, 0.22, 'triangle', 0.06, 0);
      tone(523.25, 0.26, 'sine', 0.05, 0.05);
    }
  }

  function playCardFlip(rarity) {
    tone(320, 0.09, 'triangle', 0.04, 0, 580);
    if (rarity === 'UR') {
      [659.25, 880, 1174.66, 1567.98].forEach((f, i) => {
        tone(f, 0.6, 'sine', 0.075, 0.04 + i * 0.06);
      });
    } else if (rarity === 'SSR') {
      [587.33, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.42, 'sine', 0.065, 0.04 + i * 0.055);
      });
    } else if (rarity === 'SR') {
      tone(523.25, 0.3, 'triangle', 0.06, 0.04);
      tone(659.25, 0.35, 'sine', 0.05, 0.09);
    }
  }

  function playPullStart() {
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      tone(f, 0.32, 'sine', 0.055, i * 0.055);
    });
  }

  function playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 0.45, 'triangle', 0.075, i * 0.06);
    });
  }

  function playCoin() {
    tone(987.77, 0.14, 'sine', 0.06, 0);
    tone(1318.51, 0.28, 'sine', 0.07, 0.06);
  }

  return {
    setMuted,
    isMuted,
    playClick,
    playDewPop,
    playWater,
    playSeedOpen,
    playCardFlip,
    playPullStart,
    playLevelUp,
    playCoin
  };
})();
