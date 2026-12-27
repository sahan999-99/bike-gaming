(() => {
  'use strict';

  // Canvas & DOM references
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hudEl = document.getElementById('hud');
  const speedWrapEl = document.getElementById('speed-bar-wrap');
  const speedValEl = document.getElementById('speed-val');
  const biomeValEl = document.getElementById('biome-val');
  const playerValEl = document.getElementById('player-val');
  const nitroHudEl = document.getElementById('nitro-hud');
  const nitroFillEl = document.getElementById('nitro-fill');
  const nitroValEl = document.getElementById('nitro-val');
  const scoreValEl = document.getElementById('score-val');
  const distValEl = document.getElementById('dist-val');
  const coinValEl = document.getElementById('coin-val');
  const bestValEl = document.getElementById('best-val');

  const startOverlay = document.getElementById('start-overlay');
  const startBestEl = document.getElementById('start-best');
  const startBtn = document.getElementById('start-btn');
  const playerNameInput = document.getElementById('player-name-input');
  const bikeTypeButtons = Array.from(document.querySelectorAll('.bike-opt'));
  const colorSwatches = Array.from(document.querySelectorAll('.color-swatch'));

  const pauseOverlay = document.getElementById('pause-overlay');
  const pauseBtn = document.getElementById('pause-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const pauseRestartBtn = document.getElementById('pause-restart-btn');

  const gameoverOverlay = document.getElementById('gameover-overlay');
  const gameoverTitle = document.getElementById('gameover-title');
  const newBestTag = document.getElementById('new-best-tag');
  const finalScoreEl = document.getElementById('final-score');
  const finalDistEl = document.getElementById('final-dist');
  const finalCoinsEl = document.getElementById('final-coins');
  const finalFlipsEl = document.getElementById('final-flips');
  const restartBtn = document.getElementById('restart-btn');

  const bellBtn = document.getElementById('bell-btn');
  const muteBtn = document.getElementById('mute-btn');
  const soundOnIcon = document.getElementById('sound-on-icon');
  const soundOffIcon = document.getElementById('sound-off-icon');

  const touchControlsEl = document.getElementById('touch-controls');
  const touchLeftBtn = document.getElementById('touch-left');
  const touchRightBtn = document.getElementById('touch-right');
  const touchJumpBtn = document.getElementById('touch-jump');

  // Storage
  const BEST_KEY = 'pedal_macerasi_best_v1';
  const PREFS_KEY = 'pedal_macerasi_prefs_v1';
  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  startBestEl.textContent = bestScore;
  bestValEl.textContent = bestScore;

  // Bike types & visual/physics profiles
  const BIKE_TYPES = {
    mtb: {
      id: 'mtb',
      name: 'Dağ',
      speedMult: 0.98,
      accelMult: 1.06,
      jumpMult: 1.12,
      stabilityMult: 1.15,
      tireWidth: 8.2,
      rimInset: 7.2,
      frameWidth: 5.4,
      knobby: true,
      dropBar: false,
      forkShock: true,
      frameBag: false,
    },
    road: {
      id: 'road',
      name: 'Yol',
      speedMult: 1.15,
      accelMult: 1.1,
      jumpMult: 0.98,
      stabilityMult: 0.98,
      tireWidth: 4.5,
      rimInset: 4.8,
      frameWidth: 3.8,
      knobby: false,
      dropBar: true,
      forkShock: false,
      frameBag: false,
    },
    gravel: {
      id: 'gravel',
      name: 'Gravel',
      speedMult: 1.07,
      accelMult: 1.08,
      jumpMult: 1.05,
      stabilityMult: 1.08,
      tireWidth: 6.2,
      rimInset: 5.8,
      frameWidth: 4.5,
      knobby: false,
      dropBar: true,
      forkShock: false,
      frameBag: true,
    },
  };

  let playerName = 'Sürücü';
  let selectedBikeType = 'mtb';
  let selectedBikeColor = '#f97316';

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.name === 'string' && p.name.trim()) playerName = p.name.trim().slice(0, 18);
      if (p.bike && BIKE_TYPES[p.bike]) selectedBikeType = p.bike;
      if (typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color)) {
        selectedBikeColor = p.color;
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ name: playerName, bike: selectedBikeType, color: selectedBikeColor })
      );
    } catch (_) {}
  }

  function syncPickerUI() {
    if (playerNameInput && playerNameInput.value !== playerName && playerName !== 'Sürücü') {
      playerNameInput.value = playerName;
    }
    bikeTypeButtons.forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.bike === selectedBikeType);
    });
    colorSwatches.forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.color === selectedBikeColor);
    });
    if (playerValEl) playerValEl.textContent = playerName;
  }

  loadPrefs();
  syncPickerUI();

  if (playerNameInput) {
    playerNameInput.addEventListener('input', () => {
      const v = playerNameInput.value.trim().slice(0, 18);
      playerName = v || 'Sürücü';
      if (playerValEl) playerValEl.textContent = playerName;
      savePrefs();
    });
  }

  bikeTypeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.bike;
      if (BIKE_TYPES[t]) {
        selectedBikeType = t;
        syncPickerUI();
        savePrefs();
      }
    });
  });

  colorSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.color;
      if (col) {
        selectedBikeColor = col;
        syncPickerUI();
        savePrefs();
      }
    });
  });

  // Viewport & sizing
  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Touch detection
  const isTouchDevice =
    'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 760;

  // Simple Web Audio synthesizer
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({ freq, endFreq = freq, duration = 0.12, type = 'sine', gain = 0.12, delay = 0 }) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCoin(combo = 0) {
    const base = 740 + Math.min(combo, 8) * 55;
    playTone({ freq: base, endFreq: base * 1.18, duration: 0.08, type: 'triangle', gain: 0.13 });
    playTone({ freq: base * 1.5, duration: 0.14, type: 'sine', gain: 0.11, delay: 0.05 });
  }

  function playJump() {
    playTone({ freq: 180, endFreq: 420, duration: 0.15, type: 'triangle', gain: 0.1 });
  }

  function playLand(intensity = 0.5) {
    const g = Math.min(0.16, 0.05 + intensity * 0.11);
    playTone({ freq: 120, endFreq: 48, duration: 0.11, type: 'sine', gain: g });
  }

  function playFlip() {
    playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.12, delay: 0 });
    playTone({ freq: 659.25, duration: 0.12, type: 'triangle', gain: 0.12, delay: 0.06 });
    playTone({ freq: 783.99, duration: 0.16, type: 'triangle', gain: 0.13, delay: 0.12 });
    playTone({ freq: 1046.5, duration: 0.24, type: 'sine', gain: 0.12, delay: 0.18 });
  }

  function playCrash() {
    playTone({ freq: 150, endFreq: 35, duration: 0.34, type: 'sawtooth', gain: 0.15 });
    playTone({ freq: 95, endFreq: 28, duration: 0.4, type: 'square', gain: 0.08, delay: 0.02 });
  }

  function playBell() {
    // Classic double bicycle ring-ring
    playTone({ freq: 1760, duration: 0.24, type: 'sine', gain: 0.1, delay: 0 });
    playTone({ freq: 2637, duration: 0.2, type: 'sine', gain: 0.06, delay: 0 });
    playTone({ freq: 1760, duration: 0.28, type: 'sine', gain: 0.1, delay: 0.14 });
    playTone({ freq: 2637, duration: 0.24, type: 'sine', gain: 0.06, delay: 0.14 });
    if (state === 'playing') {
      addFloatingText(bike.x, bike.y - 72, 'ZING! ZING!', '#fef08a', 1.0);
    }
  }

  function playPortal() {
    playTone({ freq: 392, endFreq: 784, duration: 0.22, type: 'triangle', gain: 0.12, delay: 0 });
    playTone({ freq: 523.25, endFreq: 1046.5, duration: 0.28, type: 'sine', gain: 0.11, delay: 0.07 });
    playTone({ freq: 659.25, endFreq: 1318.5, duration: 0.34, type: 'triangle', gain: 0.1, delay: 0.14 });
  }

  function playBounce() {
    playTone({ freq: 210, endFreq: 480, duration: 0.14, type: 'triangle', gain: 0.14 });
    playTone({ freq: 340, endFreq: 190, duration: 0.16, type: 'sine', gain: 0.1, delay: 0.06 });
  }

  function playRocket() {
    playTone({ freq: 110, endFreq: 210, duration: 0.12, type: 'sawtooth', gain: 0.06 });
    playTone({ freq: 72, endFreq: 98, duration: 0.14, type: 'triangle', gain: 0.07 });
  }

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    soundOnIcon.classList.toggle('hidden', muted);
    soundOffIcon.classList.toggle('hidden', !muted);
  });

  bellBtn.addEventListener('click', () => {
    playBell();
  });

  // Constants
  const START_X = 160;
  const WHEEL_BASE = 74;
  const HALF_WB = WHEEL_BASE / 2;
  const WHEEL_RADIUS = 18;
  const GRAVITY = 1280;
  const PIXELS_PER_METER = 24;
  const FIXED_DT = 1 / 120;

  // Game state
  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover'
  let terrainSeed = 1;
  let score = 0;
  let bonusScore = 0;
  let maxDistPx = 0;
  let coinCount = 0;
  let flipCount = 0;
  let coinCombo = 0;
  let coinComboTimer = 0;
  let time = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let newBestAchieved = false;
  let hitstopTimer = 0;

  // Input state
  const input = {
    right: false,
    left: false,
    wheelie: false,
    stoppie: false,
    rocket: false,
    jumpPressed: false,
    jumpBuffer: 0,
  };

  // Rocket / Nitro & consecutive obstacle hit rescue
  let nitro = 20;
  let rocketActive = false;
  let wasRocketActive = false;
  let rocketSoundTimer = 0;
  let nitroFlashTimer = 0;
  let lastHitObstacle = null;
  let sameObstacleHits = 0;

  // Biomes & Portal Destinations
  const BIOMES = {
    valley: {
      id: 'valley',
      name: 'YEŞİL VADİ',
      welcome: "YEŞİL VADİ'YE HOŞ GELDİN!",
      gateColor: '#22c55e',
      gateGlow: 'rgba(74, 222, 128, 0.55)',
      top: [56, 152, 236],
      bot: [186, 230, 253],
      mtnFar: [118, 168, 214],
      mtnNear: [78, 134, 156],
      sunColor: [255, 245, 190],
      dirtTop: [154, 91, 50],
      dirtMid: [124, 67, 34],
      dirtBot: [74, 37, 17],
      grassMain: [22, 163, 74],
      grassTop: [74, 222, 128],
    },
    egypt: {
      id: 'egypt',
      name: 'MISIR',
      welcome: "MISIR'A HOŞ GELDİN!",
      gateColor: '#f59e0b',
      gateGlow: 'rgba(251, 191, 36, 0.6)',
      top: [232, 150, 56],
      bot: [254, 232, 168],
      mtnFar: [217, 160, 88],
      mtnNear: [186, 124, 58],
      sunColor: [255, 246, 200],
      dirtTop: [217, 154, 62],
      dirtMid: [176, 110, 38],
      dirtBot: [108, 60, 20],
      grassMain: [217, 119, 6],
      grassTop: [251, 191, 36],
    },
    cappadocia: {
      id: 'cappadocia',
      name: 'KAPADOKYA',
      welcome: "KAPADOKYA'YA HOŞ GELDİN!",
      gateColor: '#fb7185',
      gateGlow: 'rgba(251, 113, 133, 0.58)',
      top: [122, 86, 164],
      bot: [253, 188, 146],
      mtnFar: [168, 112, 126],
      mtnNear: [148, 88, 78],
      sunColor: [255, 214, 156],
      dirtTop: [194, 116, 86],
      dirtMid: [152, 82, 58],
      dirtBot: [92, 46, 34],
      grassMain: [180, 96, 68],
      grassTop: [244, 190, 158],
    },
    istanbul: {
      id: 'istanbul',
      name: 'İSTANBUL',
      welcome: "İSTANBUL'A HOŞ GELDİN!",
      gateColor: '#0ea5e9',
      gateGlow: 'rgba(56, 189, 248, 0.6)',
      top: [32, 116, 196],
      bot: [180, 228, 250],
      mtnFar: [92, 136, 186],
      mtnNear: [52, 102, 148],
      sunColor: [255, 244, 196],
      dirtTop: [100, 116, 139],
      dirtMid: [71, 85, 105],
      dirtBot: [30, 41, 59],
      grassMain: [15, 118, 110],
      grassTop: [56, 189, 248],
    },
    hatay: {
      id: 'hatay',
      name: 'HATAY',
      welcome: "HATAY'A HOŞ GELDİN!",
      gateColor: '#eab308',
      gateGlow: 'rgba(234, 179, 8, 0.58)',
      top: [62, 134, 182],
      bot: [252, 212, 140],
      mtnFar: [148, 138, 116],
      mtnNear: [122, 112, 74],
      sunColor: [255, 232, 162],
      dirtTop: [176, 108, 56],
      dirtMid: [138, 76, 36],
      dirtBot: [86, 44, 22],
      grassMain: [101, 136, 36],
      grassTop: [186, 196, 68],
    },
    kirikkale: {
      id: 'kirikkale',
      name: 'KIRIKKALE',
      welcome: "KIRIKKALE'YE HOŞ GELDİN!",
      gateColor: '#ef4444',
      gateGlow: 'rgba(248, 113, 113, 0.58)',
      top: [44, 136, 214],
      bot: [214, 236, 250],
      mtnFar: [146, 152, 132],
      mtnNear: [132, 118, 86],
      sunColor: [255, 246, 200],
      dirtTop: [176, 86, 56],
      dirtMid: [136, 62, 38],
      dirtBot: [82, 36, 24],
      grassMain: [132, 148, 42],
      grassTop: [214, 190, 74],
    },
  };
  const GATE_SEQUENCE = ['egypt', 'cappadocia', 'istanbul', 'hatay', 'kirikkale', 'valley'];

  // World entities
  let ramps = [];
  let coins = [];
  let props = [];
  let gates = [];
  let obstacles = [];
  let particles = [];
  let floatingTexts = [];
  let generatedUpToX = 0;
  let nextRampX = 760;
  let nextCoinX = 480;
  let nextPropX = -200;
  let nextGateX = 3400;
  let nextObstacleX = 640;
  let nextGateBiomeIdx = 0;
  let nextMilestoneM = 100;
  let coinSpawnIndex = 0;
  let currentBiomeId = 'valley';
  let prevBiomeId = 'valley';
  let biomeBlend = 1;
  let portalFlash = 0;

  // Bike state
  const bike = {
    x: START_X,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    angVel: 0,
    wheelAngle: 0,
    pedalAngle: 0,
    rearGrounded: false,
    frontGrounded: false,
    grounded: false,
    coyoteTimer: 0,
    airTime: 0,
    airRotation: 0,
    pendingFlips: 0,
    boostTimer: 0,
    crashed: false,
    crashReason: '',
    scarfNodes: [],
  };

  // Camera state
  const cam = {
    x: START_X,
    y: 0,
    zoom: 1,
  };

  // Deterministic pseudo-random helper
  function hash(n) {
    const s = Math.sin(n * 127.1 + terrainSeed * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  // Smooth procedural terrain (y increases downward)
  function baseTerrainHeight(x) {
    if (x < 340) {
      return 0;
    }
    const dx = x - 340;
    const rampIn = Math.min(1, dx / 520);
    const difficulty = 1 + Math.min(0.68, dx / 22000);

    const h1 = Math.sin(dx * 0.0022 + terrainSeed * 1.3) * 82;
    const h2 = Math.sin(dx * 0.0051 + terrainSeed * 2.9) * 38;
    const h3 = Math.sin(dx * 0.0098 + terrainSeed * 0.7) * 12;
    const h4 = Math.sin(dx * 0.0011 + terrainSeed * 4.1) * 52;

    return (h1 + h2 + h3 + h4) * rampIn * difficulty;
  }

  function rampSurfaceOffset(x) {
    for (let i = 0; i < ramps.length; i++) {
      const r = ramps[i];
      if (x >= r.x && x <= r.x + r.width) {
        const t = (x - r.x) / r.width;
        // Smooth concave curve upward toward the lip
        return -r.height * Math.pow(t, 1.35);
      }
    }
    return 0;
  }

  function getSurfaceHeight(x) {
    const base = baseTerrainHeight(x);
    const rOff = rampSurfaceOffset(x);
    return base + rOff;
  }

  function getSurfaceSlope(x) {
    const eps = 3;
    const baseSlope = Math.atan2(
      baseTerrainHeight(x + eps) - baseTerrainHeight(x - eps),
      eps * 2
    );
    for (let i = 0; i < ramps.length; i++) {
      const r = ramps[i];
      if (x >= r.x && x <= r.x + r.width) {
        const t = Math.max(0.001, (x - r.x) / r.width);
        const dRampDx = (-r.height * 1.35 * Math.pow(t, 0.35)) / r.width;
        return Math.atan(Math.tan(baseSlope) + dRampDx);
      }
    }
    return baseSlope;
  }

  // World generation ahead of camera
  function generateWorld(targetX) {
    const newCoins = [];

    // Ramps
    while (nextRampX < targetX) {
      const width = 135 + hash(nextRampX * 0.01) * 55;
      const height = 46 + hash(nextRampX * 0.02 + 3) * 28;
      ramps.push({
        x: nextRampX,
        width,
        height,
      });

      // Place exciting arc of coins after every ramp
      const lipX = nextRampX + width;
      const lipY = baseTerrainHeight(lipX) - height;
      const count = 5;
      for (let i = 0; i < count; i++) {
        const t = (i + 1) / (count + 0.5);
        const cx = lipX + 35 + i * 48;
        const arcLift = Math.sin(t * Math.PI) * 115;
        const cy = Math.min(lipY - 38 - arcLift, baseTerrainHeight(cx) - 42 - arcLift);
        newCoins.push({
          x: cx,
          y: cy,
          collected: false,
          bobOffset: i * 0.55,
          special: false,
        });
      }

      nextRampX += 880 + hash(nextRampX * 0.03 + 9) * 760;
    }

    // Regular coin trails along the hills
    while (nextCoinX < targetX) {
      const nearRamp = ramps.some((r) => nextCoinX > r.x - 80 && nextCoinX < r.x + r.width + 290);
      if (!nearRamp) {
        const count = 3 + Math.floor(hash(nextCoinX * 0.05) * 3);
        const elevated = hash(nextCoinX * 0.07 + 2) > 0.65;
        for (let i = 0; i < count; i++) {
          const cx = nextCoinX + i * 42;
          const base = baseTerrainHeight(cx);
          const lift = elevated ? 95 + Math.sin((i / (count - 1 || 1)) * Math.PI) * 36 : 36;
          newCoins.push({
            x: cx,
            y: base - lift,
            collected: false,
            bobOffset: i * 0.4,
            special: false,
          });
        }
      }
      nextCoinX += 380 + hash(nextCoinX * 0.04 + 5) * 280;
    }

    // Assign 1 of every 8 coins in left-to-right order as a big "SMY" coin
    newCoins.sort((a, b) => a.x - b.x);
    for (let i = 0; i < newCoins.length; i++) {
      coinSpawnIndex += 1;
      newCoins[i].special = coinSpawnIndex % 8 === 0;
      coins.push(newCoins[i]);
    }

    // Environmental props (trees, bushes, rocks, signposts)
    while (nextPropX < targetX) {
      const r = hash(nextPropX * 0.11 + 1);
      const nearRamp = ramps.some((rm) => nextPropX > rm.x - 30 && nextPropX < rm.x + rm.width + 30);
      if (!nearRamp) {
        if (r < 0.48) {
          props.push({
            type: 'pine',
            x: nextPropX,
            scale: 0.72 + hash(nextPropX * 0.19) * 0.55,
            hueShift: (hash(nextPropX * 0.23) - 0.5) * 14,
          });
        } else if (r < 0.72) {
          props.push({
            type: 'bush',
            x: nextPropX,
            scale: 0.7 + hash(nextPropX * 0.27) * 0.5,
          });
        } else if (r < 0.88) {
          props.push({
            type: 'flower',
            x: nextPropX,
            color: hash(nextPropX * 0.31) > 0.5 ? '#f43f5e' : '#facc15',
          });
        } else {
          props.push({
            type: 'roundTree',
            x: nextPropX,
            scale: 0.75 + hash(nextPropX * 0.17) * 0.48,
          });
        }
      }
      nextPropX += 85 + hash(nextPropX * 0.13 + 7) * 150;
    }

    // Location portal gates (spaced far apart so each biome lasts longer)
    while (nextGateX < targetX) {
      let gx = nextGateX;
      for (let i = 0; i < ramps.length; i++) {
        const rm = ramps[i];
        if (gx > rm.x - 100 && gx < rm.x + rm.width + 130) {
          gx = rm.x + rm.width + 160;
        }
      }
      const targetBiome = GATE_SEQUENCE[nextGateBiomeIdx % GATE_SEQUENCE.length];
      gates.push({
        x: gx,
        targetBiome,
        triggered: false,
      });
      nextGateBiomeIdx += 1;
      nextGateX = gx + 7000 + hash(gx * 0.02 + 13) * 2400;
    }

    // Passable bumper obstacles (jump over ground barriers, roll under overhead bumpers)
    while (nextObstacleX < targetX) {
      const ox = nextObstacleX;
      const nearRamp = ramps.some((rm) => ox > rm.x - 120 && ox < rm.x + rm.width + 240);
      const nearGate = gates.some((g) => Math.abs(ox - g.x) < 220);
      if (!nearRamp && !nearGate) {
        const isOverhead = hash(ox * 0.06 + 8) > 0.58;
        obstacles.push({
          x: ox,
          type: isOverhead ? 'overhead' : 'ground',
          w: isOverhead ? 58 : 44,
          h: isOverhead ? 34 : 44,
          cooldown: 0,
          hitFlash: 0,
        });
      }
      nextObstacleX += 680 + hash(ox * 0.09 + 4) * 560;
    }

    generatedUpToX = targetX;
  }

  function pruneWorld(behindX) {
    ramps = ramps.filter((r) => r.x + r.width > behindX);
    coins = coins.filter((c) => c.x > behindX && !c.collected);
    props = props.filter((p) => p.x > behindX);
    gates = gates.filter((g) => g.x > behindX);
    obstacles = obstacles.filter((o) => o.x > behindX);
  }

  // Particles & Floating text
  function spawnParticles(x, y, count, opts = {}) {
    const {
      color = '#d97706',
      speedMin = 40,
      speedMax = 180,
      angleMin = -Math.PI,
      angleMax = 0,
      sizeMin = 2.5,
      sizeMax = 5.5,
      lifeMin = 0.28,
      lifeMax = 0.65,
      gravity = 520,
    } = opts;

    for (let i = 0; i < count; i++) {
      const a = angleMin + Math.random() * (angleMax - angleMin);
      const sp = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = lifeMin + Math.random() * (lifeMax - lifeMin);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: Array.isArray(color) ? color[i % color.length] : color,
        life: maxLife,
        maxLife,
        gravity,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#fff', scale = 1) {
    floatingTexts.push({
      x,
      y,
      vy: -68,
      text,
      color,
      scale,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  function triggerShake(magnitude, duration) {
    shakeMag = Math.max(shakeMag, magnitude);
    shakeTime = Math.max(shakeTime, duration);
  }

  // Reset game
  function resetGame() {
    terrainSeed = Math.floor(Math.random() * 10000) + 1;
    score = 0;
    bonusScore = 0;
    maxDistPx = 0;
    coinCount = 0;
    flipCount = 0;
    coinCombo = 0;
    coinComboTimer = 0;
    time = 0;
    shakeTime = 0;
    shakeMag = 0;
    newBestAchieved = false;
    hitstopTimer = 0;
    nextMilestoneM = 100;

    ramps = [];
    coins = [];
    props = [];
    gates = [];
    obstacles = [];
    particles = [];
    floatingTexts = [];
    generatedUpToX = 0;
    nextRampX = 760;
    nextCoinX = 480;
    nextPropX = -240;
    nextGateX = 3400;
    nextObstacleX = 640;
    nextGateBiomeIdx = 0;
    coinSpawnIndex = 0;
    currentBiomeId = 'valley';
    prevBiomeId = 'valley';
    biomeBlend = 1;
    portalFlash = 0;
    nitro = 20;
    rocketActive = false;
    wasRocketActive = false;
    rocketSoundTimer = 0;
    nitroFlashTimer = 0;
    lastHitObstacle = null;
    sameObstacleHits = 0;

    generateWorld(START_X + 2600);

    const startGround = getSurfaceHeight(START_X);
    bike.x = START_X;
    bike.y = startGround - WHEEL_RADIUS - 2;
    bike.vx = 0;
    bike.vy = 0;
    bike.angle = getSurfaceSlope(START_X);
    bike.angVel = 0;
    bike.wheelAngle = 0;
    bike.pedalAngle = 0;
    bike.rearGrounded = true;
    bike.frontGrounded = true;
    bike.grounded = true;
    bike.coyoteTimer = 0.12;
    bike.airTime = 0;
    bike.airRotation = 0;
    bike.pendingFlips = 0;
    bike.boostTimer = 0;
    bike.crashed = false;
    bike.crashReason = '';

    bike.scarfNodes = [];
    for (let i = 0; i < 6; i++) {
      bike.scarfNodes.push({ x: bike.x - 14 - i * 7, y: bike.y - 42 });
    }

    cam.x = bike.x + 150;
    cam.y = bike.y - 70;
    cam.zoom = getTargetZoom();

    updateHUD();
  }

  function getTargetZoom() {
    const baseScale = Math.min(viewW / 980, viewH / 560);
    const clamped = Math.max(0.68, Math.min(1.16, baseScale));
    const speedFactor = Math.min(0.2, Math.abs(bike.vx) / 5200);
    return clamped - speedFactor;
  }

  function startGame() {
    ensureAudio();
    resetGame();
    state = 'playing';
    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    hudEl.classList.remove('hidden');
    speedWrapEl.classList.remove('hidden');
    if (isTouchDevice) {
      touchControlsEl.classList.remove('hidden');
    }
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      pauseOverlay.classList.add('hidden');
    }
  }

  function triggerCrash(reason) {
    if (bike.crashed) return;
    bike.crashed = true;
    bike.crashReason = reason;
    state = 'gameover';
    hitstopTimer = 0.08;
    triggerShake(14, 0.42);
    playCrash();

    const cos = Math.cos(bike.angle);
    const sin = Math.sin(bike.angle);
    const headX = bike.x + (-4) * cos - (-56) * sin;
    const headY = bike.y + (-4) * sin + (-56) * cos;
    spawnParticles(headX, headY, 22, {
      color: ['#ef4444', '#f97316', '#fde047', '#ffffff'],
      speedMin: 90,
      speedMax: 320,
      sizeMin: 3,
      sizeMax: 6.5,
      lifeMin: 0.45,
      lifeMax: 0.95,
    });

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(bestScore));
      newBestAchieved = true;
    }

    bestValEl.textContent = bestScore;
    startBestEl.textContent = bestScore;

    setTimeout(() => {
      if (state !== 'gameover') return;
      gameoverTitle.textContent = reason;
      finalScoreEl.textContent = score;
      finalDistEl.textContent = `${Math.floor(maxDistPx / PIXELS_PER_METER)} m`;
      finalCoinsEl.textContent = coinCount;
      finalFlipsEl.textContent = flipCount;
      newBestTag.classList.toggle('hidden', !newBestAchieved);
      gameoverOverlay.classList.remove('hidden');
      touchControlsEl.classList.add('hidden');
    }, 520);
  }

  function updateHUD() {
    const distM = Math.floor(maxDistPx / PIXELS_PER_METER);
    score = distM + bonusScore;
    scoreValEl.textContent = score;
    distValEl.textContent = `${distM} m`;
    coinValEl.textContent = coinCount;
    const kmh = Math.round(Math.abs(bike.vx) / 14);
    speedValEl.textContent = `${kmh} km/s`;
    if (biomeValEl) {
      const b = BIOMES[currentBiomeId] || BIOMES.valley;
      biomeValEl.textContent = b.name;
      biomeValEl.style.color = b.gateColor;
    }
    if (playerValEl) {
      playerValEl.textContent = playerName;
    }
    if (nitroFillEl && nitroValEl) {
      const pct = Math.round(Math.max(0, Math.min(100, nitro)));
      nitroFillEl.style.width = `${pct}%`;
      nitroValEl.textContent = `${pct}%`;
    }
    if (nitroHudEl) {
      nitroHudEl.classList.toggle('flash', nitroFlashTimer > 0);
      nitroHudEl.classList.toggle('boosting', rocketActive);
    }
  }

  // Physics step (fixed dt)
  function stepPhysics(dt) {
    if (state === 'paused' || state === 'menu') return;

    time += dt;

    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      return;
    }

    if (coinComboTimer > 0) {
      coinComboTimer -= dt;
      if (coinComboTimer <= 0) coinCombo = 0;
    }

    if (bike.boostTimer > 0) {
      bike.boostTimer -= dt;
    }
    if (nitroFlashTimer > 0) {
      nitroFlashTimer = Math.max(0, nitroFlashTimer - dt);
    }
    if (rocketSoundTimer > 0) {
      rocketSoundTimer = Math.max(0, rocketSoundTimer - dt);
    }
    if (biomeBlend < 1) {
      biomeBlend = Math.min(1, biomeBlend + dt * 1.15);
    }
    if (portalFlash > 0) {
      portalFlash = Math.max(0, portalFlash - dt * 1.25);
    }

    // Update particles even after crash
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= 0.96;
    }

    if (bike.crashed) {
      // Gentle tumble settle
      bike.vy += GRAVITY * dt;
      bike.x += bike.vx * dt;
      bike.y += bike.vy * dt;
      bike.vx *= 0.97;
      bike.angVel *= 0.94;
      const gY = getSurfaceHeight(bike.x) - WHEEL_RADIUS;
      if (bike.y > gY) {
        bike.y = gY;
        bike.vy *= -0.25;
      }
      updateScarf(dt);
      return;
    }

    // Jump buffer countdown
    if (input.jumpBuffer > 0) {
      input.jumpBuffer -= dt;
    }

    const wasGrounded = bike.grounded;
    const cos = Math.cos(bike.angle);
    const sin = Math.sin(bike.angle);

    // Apply gravity
    bike.vy += GRAVITY * dt;

    const wantWheelie = input.wheelie && !input.stoppie;
    const wantStoppie = input.stoppie && !input.wheelie;

    // Evaluate both wheels against ground/ramp surface
    const wheelOffsets = [-HALF_WB, HALF_WB];
    let rearHit = false;
    let frontHit = false;
    let maxImpact = 0;

    for (let i = 0; i < 2; i++) {
      const lx = wheelOffsets[i];
      const rx = lx * cos;
      const ry = lx * sin;
      const wx = bike.x + rx;
      const wy = bike.y + ry;

      const groundY = getSurfaceHeight(wx);
      const pen = wy + WHEEL_RADIUS - groundY;

      if (pen > 0) {
        if (i === 0) rearHit = true;
        else frontHit = true;

        const slope = getSurfaceSlope(wx);
        const nx = Math.sin(slope);
        const ny = -Math.cos(slope);
        const tx = Math.cos(slope);
        const ty = Math.sin(slope);

        // Velocity at wheel contact point
        const vpx = bike.vx - bike.angVel * ry;
        const vpy = bike.vy + bike.angVel * rx;
        const vn = vpx * nx + vpy * ny;
        const vt = vpx * tx + vpy * ty;

        if (vn < 0) {
          maxImpact = Math.max(maxImpact, -vn);
        }

        // Spring-damper normal force (tuned for fast, balanced & smooth bicycle feel)
        const kSpring = 300;
        const cDamp = 25;
        let fn = pen * kSpring - vn * cDamp;
        if (fn < 0) fn = 0;
        fn = Math.min(fn, 6800);

        const fx = nx * fn;
        const fy = ny * fn;
        bike.vx += fx * dt;
        bike.vy += fy * dt;
        // Torque tau = r x F (yield to active wheelie/stoppie balance controller)
        if (!wantWheelie && !wantStoppie) {
          const torque = rx * fy - ry * fx;
          bike.angVel += (torque / 2750) * dt;
        }

        // Hard positional projection if penetrating deeply
        if (pen > 10) {
          const push = (pen - 10) * 0.48;
          bike.x += nx * push;
          bike.y += ny * push;
        }

        // Rolling resistance + stronger drive force & top speed (scaled by chosen bike type)
        const spec = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;
        const speedBoost = bike.boostTimer > 0 ? 1.42 : 1.0;
        const maxSpeed = (820 + Math.min(240, maxDistPx / 100)) * spec.speedMult * speedBoost;
        let driveAccel = 0;

        if (input.right) {
          if (vt < maxSpeed) {
            driveAccel = 560 * spec.accelMult * speedBoost;
          }
          // Subtle dust kick from rear tire
          if (i === 0 && Math.random() < 0.38 && Math.abs(vt) > 90) {
            spawnParticles(wx - tx * 10, groundY - 2, 1, {
              color: ['#d6b385', '#a8a29e', '#c08457'],
              speedMin: 25,
              speedMax: 85,
              angleMin: Math.PI + slope - 0.55,
              angleMax: Math.PI + slope + 0.1,
              sizeMin: 2.2,
              sizeMax: 4.5,
              lifeMin: 0.2,
              lifeMax: 0.42,
              gravity: 220,
            });
          }
        } else if (input.left) {
          if (vt > 45) {
            driveAccel = -680; // strong braking
          } else if (vt > -260) {
            driveAccel = -320; // gentle reverse
          }
        } else {
          // Gentle coast friction
          driveAccel = -vt * 0.32;
        }

        // Apply drive force along ground tangent
        bike.vx += tx * driveAccel * dt * 0.78;
        bike.vy += ty * driveAccel * dt * 0.78;

        // Very slight natural nose lift when accelerating from low speed (W handles wheelies)
        if (i === 0 && input.right && vt < 300) {
          bike.angVel -= 0.35 * dt;
        }

        // Match wheel visual rotation to ground speed
        bike.wheelAngle += (vt / WHEEL_RADIUS) * dt * 0.5;
      }
    }

    bike.rearGrounded = rearHit;
    bike.frontGrounded = frontHit;
    bike.grounded = rearHit || frontHit;

    // Air / ground angular control
    if (bike.grounded) {
      bike.coyoteTimer = 0.13;

      if (wantWheelie || wantStoppie) {
        const slope = getSurfaceSlope(bike.x);
        // W: front wheel up (wheelie, negative angle), S: rear wheel up (stoppie, positive angle)
        const targetAngle = slope + (wantWheelie ? -0.68 : 0.62);
        let diff = targetAngle - bike.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        bike.angVel += (diff * 46 - bike.angVel * 11) * dt;
        bike.angVel *= Math.pow(0.6, dt);
      } else {
        const spec = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;
        bike.angVel *= Math.pow(0.03, dt); // strong rotational damping for balanced riding

        // Strong upright stabilization when both wheels touch (scaled by bike stability)
        const slope = getSurfaceSlope(bike.x);
        let diff = slope - bike.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (rearHit && frontHit) {
          bike.angVel += diff * 15 * spec.stabilityMult * dt;
        } else {
          // Gentle auto-balance assist on one wheel unless actively tilting
          if (input.left) bike.angVel -= 4.8 * dt;
          else if (input.right) bike.angVel += 4.2 * dt;
          else bike.angVel += diff * 6.5 * spec.stabilityMult * dt;
        }
      }

      // Check landing from air
      if (!wasGrounded && bike.airTime > 0.25) {
        if (maxImpact > 140) {
          playLand(Math.min(1, maxImpact / 650));
          triggerShake(Math.min(6, maxImpact / 140), 0.14);
          spawnParticles(bike.x, bike.y + WHEEL_RADIUS, 7, {
            color: ['#c08457', '#a3e635', '#d6b385'],
            speedMin: 40,
            speedMax: 130,
            angleMin: -Math.PI + 0.3,
            angleMax: -0.3,
            lifeMin: 0.22,
            lifeMax: 0.45,
          });
        }

        // Check completed flips!
        const completedFlips = Math.floor((Math.abs(bike.airRotation) + Math.PI * 0.35) / (Math.PI * 2));
        if (completedFlips > 0 && Math.cos(bike.angle) > 0.2) {
          const isBackflip = bike.airRotation < 0;
          const pts = completedFlips * 150;
          bonusScore += pts;
          flipCount += completedFlips;
          bike.boostTimer = Math.max(bike.boostTimer, 1.35);
          playFlip();
          const label =
            completedFlips > 1
              ? `${completedFlips}x ${isBackflip ? 'Ters' : 'Düz'} Takla! +${pts}`
              : `${isBackflip ? 'Ters Takla!' : 'Düz Takla!'} +${pts}`;
          addFloatingText(bike.x, bike.y - 78, label, '#fde047', 1.25);
          spawnParticles(bike.x, bike.y - 20, 18, {
            color: ['#fde047', '#f97316', '#38bdf8', '#4ade80'],
            speedMin: 80,
            speedMax: 240,
            angleMin: -Math.PI,
            angleMax: Math.PI,
            gravity: 280,
          });
        } else if (bike.airTime > 0.72 && Math.cos(bike.angle) > 0.65) {
          bonusScore += 25;
          addFloatingText(bike.x, bike.y - 68, 'Harika İniş! +25', '#86efac', 0.95);
        }
      }

      bike.airTime = 0;
      bike.airRotation = 0;
    } else {
      bike.coyoteTimer = Math.max(0, bike.coyoteTimer - dt);
      bike.airTime += dt;
      bike.wheelAngle += (bike.vx / WHEEL_RADIUS) * dt * 0.85;

      // Crisp pitch control in midair for flips!
      if (input.left) {
        bike.angVel -= 14.5 * dt; // lean back / backflip
      }
      if (input.right) {
        bike.angVel += 14.5 * dt; // lean forward / frontflip
      }
      if (wantWheelie && !input.left) {
        bike.angVel -= 11 * dt;
      }
      if (wantStoppie && !input.right) {
        bike.angVel += 11 * dt;
      }
      if (!input.left && !input.right && !wantWheelie && !wantStoppie) {
        bike.angVel *= Math.pow(0.28, dt);
      }

      // Accumulate flip rotation
      bike.airRotation += bike.angVel * dt;
    }

    // Clamp angular velocity so bike never spins wildly
    bike.angVel = Math.max(-8.2, Math.min(8.2, bike.angVel));

    // Jump execution (coyote time + jump buffer)
    if (input.jumpBuffer > 0 && bike.coyoteTimer > 0) {
      const spec = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;
      const jumpImpulse = 495 * spec.jumpMult;
      bike.vy = Math.min(bike.vy - jumpImpulse * 0.72, -jumpImpulse);
      bike.y -= 4;
      bike.coyoteTimer = 0;
      input.jumpBuffer = 0;
      bike.grounded = false;
      playJump();
      spawnParticles(bike.x, bike.y + WHEEL_RADIUS + 2, 8, {
        color: ['#e2e8f0', '#d6b385', '#a3e635'],
        speedMin: 45,
        speedMax: 120,
        angleMin: -Math.PI + 0.4,
        angleMax: -0.4,
        lifeMin: 0.2,
        lifeMax: 0.4,
        gravity: 260,
      });
    }

    // Rocket / Nitro boost with F key
    const specForRocket = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;
    rocketActive = input.rocket && nitro > 0 && !bike.crashed;
    if (rocketActive) {
      const justStarted = !wasRocketActive;
      nitro = Math.max(0, nitro - 33 * dt);
      const rocketMaxVx = 1380 * specForRocket.speedMult;
      if (bike.vx < rocketMaxVx) {
        bike.vx += 980 * dt;
      }
      if (justStarted && bike.grounded) {
        bike.vy = Math.min(bike.vy, -195);
      }
      bike.boostTimer = Math.max(bike.boostTimer, 0.14);
      triggerShake(2.2, 0.08);
      if (rocketSoundTimer <= 0) {
        playRocket();
        rocketSoundTimer = 0.095;
      }
      // Fiery rocket exhaust behind the bike
      const rCos = Math.cos(bike.angle);
      const rSin = Math.sin(bike.angle);
      const tailX = bike.x + (-40) * rCos - (-18) * rSin;
      const tailY = bike.y + (-40) * rSin + (-18) * rCos;
      spawnParticles(tailX, tailY, 2, {
        color: ['#38bdf8', '#fde047', '#f97316', '#ef4444'],
        speedMin: 120,
        speedMax: 290,
        angleMin: bike.angle + Math.PI - 0.35,
        angleMax: bike.angle + Math.PI + 0.35,
        sizeMin: 3,
        sizeMax: 6.5,
        lifeMin: 0.14,
        lifeMax: 0.32,
        gravity: 40,
      });
    }
    wasRocketActive = rocketActive;

    // Subtle air drag
    bike.vx *= Math.pow(0.92, dt);

    // Integrate motion
    bike.x += bike.vx * dt;
    bike.y += bike.vy * dt;
    bike.angle += bike.angVel * dt;

    // Prevent driving far behind start
    if (bike.x < 40) {
      bike.x = 40;
      if (bike.vx < 0) bike.vx = 0;
    }

    // Animate pedaling smoothly based on input / speed
    if (input.right && bike.grounded) {
      bike.pedalAngle += (Math.max(4, Math.abs(bike.vx) / 36)) * dt;
    } else if (input.left && bike.grounded && bike.vx < 0) {
      bike.pedalAngle -= 4.5 * dt;
    } else {
      bike.pedalAngle += Math.max(0, bike.vx / 280) * dt;
    }

    // Immortal rider: smoothly bounce back upright instead of crashing
    const nCos = Math.cos(bike.angle);
    const nSin = Math.sin(bike.angle);
    const headX = bike.x + (-4) * nCos - (-56) * nSin;
    const headY = bike.y + (-4) * nSin + (-56) * nCos;
    const headGroundY = getSurfaceHeight(headX);

    if (headY > headGroundY - 6 && nCos < -0.18) {
      const slope = getSurfaceSlope(bike.x);
      bike.y = getSurfaceHeight(bike.x) - WHEEL_RADIUS - 22;
      bike.vy = Math.min(bike.vy, -240);
      bike.angle = slope;
      bike.angVel = 0;
      bike.airRotation = 0;
      playBounce();
      triggerShake(4, 0.16);
      spawnParticles(headX, headGroundY, 10, {
        color: ['#fde047', '#f8fafc', '#d6b385'],
        speedMin: 50,
        speedMax: 160,
        angleMin: -Math.PI,
        angleMax: 0,
        lifeMin: 0.25,
        lifeMax: 0.55,
      });
      addFloatingText(bike.x, bike.y - 72, 'DEVAM!', '#86efac', 0.95);
    }

    // Passable bumper obstacles: jump over ground barriers, roll under overhead bumpers, bounce off on hit
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (ob.cooldown > 0) ob.cooldown -= dt;
      if (ob.hitFlash > 0) ob.hitFlash = Math.max(0, ob.hitFlash - dt * 3.5);
      if (ob.cooldown > 0) continue;

      const gy = baseTerrainHeight(ob.x);
      const boxL = ob.x - ob.w / 2;
      const boxR = ob.x + ob.w / 2;
      const boxB = ob.type === 'overhead' ? gy - 106 : gy;
      const boxT = boxB - ob.h;

      const cx = bike.x;
      const cy = bike.y - (ob.type === 'overhead' ? 30 : 12);
      const r = ob.type === 'overhead' ? 28 : 26;

      const closestX = Math.max(boxL, Math.min(cx, boxR));
      const closestY = Math.max(boxT, Math.min(cy, boxB));
      const dx = cx - closestX;
      const dy = cy - closestY;

      if (dx * dx + dy * dy < r * r) {
        ob.cooldown = 0.28;
        ob.hitFlash = 1;
        playBounce();
        triggerShake(7, 0.2);

        if (cy < boxT + 6 && Math.abs(cx - ob.x) < ob.w * 0.65) {
          // Bounce upward when landing on top of the barrier
          bike.y = boxT - r + 8;
          bike.vy = -520;
          bike.vx += (cx >= ob.x ? 1 : -1) * 90;
          bike.angVel *= 0.4;
          addFloatingText(ob.x, boxT - 18, 'ZIPLA!', '#fde047', 1.0);
        } else if (ob.type === 'overhead' && cy > boxB - 4) {
          // Bounce downward & away when jumping into underside of overhead bumper
          bike.y = boxB + r + 32;
          bike.vy = Math.max(220, Math.abs(bike.vy) * 0.7);
          const dir = bike.vx >= 0 ? -1 : 1;
          bike.vx = dir * Math.max(240, Math.abs(bike.vx) * 0.55);
          bike.angVel = dir * 2.2;
          addFloatingText(ob.x, boxB + 16, 'SEKTİ!', '#fb923c', 1.05);
        } else {
          // Side hit: rebound cleanly to the opposite side
          const pushDir = cx <= ob.x ? -1 : 1;
          const reboundSpeed = Math.max(360, Math.min(680, Math.abs(bike.vx) * 0.82 + 120));
          bike.x = ob.x + pushDir * (ob.w / 2 + r + 6);
          bike.vx = pushDir * reboundSpeed;
          bike.vy = Math.min(bike.vy, -290);
          bike.angVel = pushDir * -2.0;
          addFloatingText(ob.x, boxT - 20, 'SEKTİ!', '#fb923c', 1.1);
        }

        spawnParticles(closestX, closestY, 14, {
          color: ['#f97316', '#fde047', '#ffffff', '#ef4444'],
          speedMin: 80,
          speedMax: 240,
          angleMin: -Math.PI,
          angleMax: Math.PI,
          sizeMin: 2.5,
          sizeMax: 5.5,
          lifeMin: 0.25,
          lifeMax: 0.55,
          gravity: 340,
        });

        // Track consecutive hits on the same obstacle; grant small rescue nitro on 8th hit
        if (lastHitObstacle === ob) {
          sameObstacleHits += 1;
        } else {
          lastHitObstacle = ob;
          sameObstacleHits = 1;
        }
        if (sameObstacleHits >= 8) {
          sameObstacleHits = 0;
          nitro = Math.min(100, Math.max(nitro, 28));
          nitroFlashTimer = 1.8;
          spawnParticles(bike.x, bike.y - 30, 18, {
            color: ['#38bdf8', '#fde047', '#ffffff'],
            speedMin: 90,
            speedMax: 240,
            angleMin: -Math.PI,
            angleMax: Math.PI,
            sizeMin: 2.5,
            sizeMax: 5.5,
            lifeMin: 0.3,
            lifeMax: 0.65,
            gravity: 140,
          });
          addFloatingText(bike.x, bike.y - 102, 'KURTARMA NİTROSU! [F]', '#38bdf8', 1.15);
        }
      }
    }

    // Reset consecutive hit counter once clearly past the obstacle
    if (lastHitObstacle && bike.x > lastHitObstacle.x + 190) {
      lastHitObstacle = null;
      sameObstacleHits = 0;
    }

    // Distance tracking & milestone callouts
    const distPx = Math.max(0, bike.x - START_X);
    if (distPx > maxDistPx) {
      maxDistPx = distPx;
    }
    const distM = Math.floor(maxDistPx / PIXELS_PER_METER);
    if (distM >= nextMilestoneM) {
      bonusScore += 50;
      addFloatingText(bike.x, bike.y - 90, `${nextMilestoneM}m! +50`, '#38bdf8', 1.15);
      nextMilestoneM += 100;
    }

    // Coin collection
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (c.collected) continue;
      const dx = c.x - bike.x;
      const dy = c.y - (bike.y - 18);
      const hitRadius = c.special ? 54 : 44;
      if (dx * dx + dy * dy < hitRadius * hitRadius) {
        c.collected = true;
        coinCount += 1;
        const pts = c.special ? 25 : 10;
        bonusScore += pts;
        // Coins grant speed boost and extra rocket nitro!
        bike.vx += c.special ? 85 : 42;
        bike.boostTimer = Math.max(bike.boostTimer, c.special ? 1.0 : 0.55);
        nitro = Math.min(100, nitro + (c.special ? 28 : 14));
        coinCombo += 1;
        coinComboTimer = 1.1;
        playCoin(coinCombo - 1);
        spawnParticles(c.x, c.y, c.special ? 16 : 9, {
          color: c.special
            ? ['#fde047', '#f59e0b', '#fb7185', '#ffffff']
            : ['#fde047', '#facc15', '#ffffff'],
          speedMin: 60,
          speedMax: c.special ? 220 : 160,
          angleMin: -Math.PI,
          angleMax: Math.PI,
          sizeMin: 2,
          sizeMax: c.special ? 5.5 : 4.5,
          lifeMin: 0.25,
          lifeMax: c.special ? 0.65 : 0.5,
          gravity: 220,
        });
        if (c.special) {
          addFloatingText(c.x, c.y - 24, 'SMY! +25 ⚡', '#fde047', 1.25);
        } else {
          addFloatingText(c.x, c.y - 16, '+10 ⚡', '#fde047', 0.85);
        }
      }
    }

    // Portal gate crossings -> switch location/biome!
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
      if (g.triggered) continue;
      if (bike.x >= g.x - 16 && bike.x <= g.x + 64) {
        g.triggered = true;
        prevBiomeId = currentBiomeId;
        currentBiomeId = g.targetBiome;
        biomeBlend = 0;
        portalFlash = 0.42;
        bonusScore += 100;
        bike.boostTimer = Math.max(bike.boostTimer, 1.15);
        playPortal();
        triggerShake(5, 0.22);
        const target = BIOMES[g.targetBiome] || BIOMES.valley;
        spawnParticles(g.x, bike.y - 36, 26, {
          color: [target.gateColor, '#ffffff', '#fde047'],
          speedMin: 80,
          speedMax: 280,
          angleMin: -Math.PI,
          angleMax: Math.PI,
          sizeMin: 3,
          sizeMax: 6.5,
          lifeMin: 0.4,
          lifeMax: 0.9,
          gravity: 160,
        });
        addFloatingText(bike.x, bike.y - 98, `${target.welcome} +100`, target.gateColor, 1.25);
      }
    }

    // Scarf physics
    updateScarf(dt);

    // Ensure world is generated ahead and pruned behind
    if (bike.x + 2200 > generatedUpToX) {
      generateWorld(bike.x + 3000);
    }
    pruneWorld(bike.x - 1600);

    // Camera follow with look-ahead
    const lookAhead = 160 + Math.max(-40, Math.min(250, bike.vx * 0.28));
    const targetCamX = bike.x + lookAhead;
    const targetCamY = bike.y - 72 + Math.max(-90, Math.min(55, bike.vy * 0.08));
    cam.x += (targetCamX - cam.x) * Math.min(1, dt * 6.5);
    cam.y += (targetCamY - cam.y) * Math.min(1, dt * 5.2);
    cam.zoom += (getTargetZoom() - cam.zoom) * Math.min(1, dt * 3.5);

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }

    updateHUD();
  }

  function updateScarf(dt) {
    if (bike.scarfNodes.length === 0) return;
    const cos = Math.cos(bike.angle);
    const sin = Math.sin(bike.angle);
    // Anchor at rider's neck
    bike.scarfNodes[0].x = bike.x + (-10) * cos - (-41) * sin;
    bike.scarfNodes[0].y = bike.y + (-10) * sin + (-41) * cos;

    const segLen = 7.5;
    for (let i = 1; i < bike.scarfNodes.length; i++) {
      const prev = bike.scarfNodes[i - 1];
      const curr = bike.scarfNodes[i];
      // Trailing wind force
      const windX = -Math.max(45, bike.vx * 0.55) - 20;
      const flutter = Math.sin(time * 16 + i * 1.1) * (25 + Math.abs(bike.vx) * 0.08);
      curr.x += windX * dt;
      curr.y += (flutter + 18) * dt;

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      curr.x = prev.x + (dx / dist) * segLen;
      curr.y = prev.y + (dy / dist) * segLen;
    }
  }

  // Color blending helper for smooth day/sunset/night progression
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function getSkyPalette() {
    const a = BIOMES[prevBiomeId] || BIOMES.valley;
    const b = BIOMES[currentBiomeId] || BIOMES.valley;
    const f = biomeBlend * biomeBlend * (3 - 2 * biomeBlend); // smoothstep
    const cycle = ((maxDistPx / PIXELS_PER_METER) % 600) / 600;
    return {
      top: lerpColor(a.top, b.top, f),
      bot: lerpColor(a.bot, b.bot, f),
      mtnFar: lerpColor(a.mtnFar, b.mtnFar, f),
      mtnNear: lerpColor(a.mtnNear, b.mtnNear, f),
      sunColor: lerpColor(a.sunColor, b.sunColor, f),
      dirtTop: lerpColor(a.dirtTop, b.dirtTop, f),
      dirtMid: lerpColor(a.dirtMid, b.dirtMid, f),
      dirtBot: lerpColor(a.dirtBot, b.dirtBot, f),
      grassMain: lerpColor(a.grassMain, b.grassMain, f),
      grassTop: lerpColor(a.grassTop, b.grassTop, f),
      night: 0,
      cycle,
      blend: f,
    };
  }

  // Iconic parallax landmarks per biome
  function drawBiomeLandmarks(biomeId, alpha) {
    if (alpha <= 0.02 || biomeId === 'valley') return;
    ctx.save();
    ctx.globalAlpha = alpha;

    const horizonY = viewH * 0.72;

    if (biomeId === 'egypt') {
      // Great Pyramids of Giza (parallax 0.12)
      const span = viewW + 900;
      const offset = ((-cam.x * 0.12) % span + span) % span;
      const drawPyramid = (cx, baseY, halfW, h) => {
        // Sunlit left face
        ctx.fillStyle = '#e5a44d';
        ctx.beginPath();
        ctx.moveTo(cx, baseY - h);
        ctx.lineTo(cx - halfW, baseY);
        ctx.lineTo(cx + halfW * 0.08, baseY);
        ctx.closePath();
        ctx.fill();
        // Shaded right face
        ctx.fillStyle = '#b46924';
        ctx.beginPath();
        ctx.moveTo(cx, baseY - h);
        ctx.lineTo(cx + halfW * 0.08, baseY);
        ctx.lineTo(cx + halfW, baseY);
        ctx.closePath();
        ctx.fill();
      };
      for (let rep = -1; rep <= 1; rep++) {
        const bx = offset + rep * span - 220;
        drawPyramid(bx + 180, horizonY + 18, 125, 165);
        drawPyramid(bx + 365, horizonY + 22, 160, 215);
        drawPyramid(bx + 545, horizonY + 18, 92, 118);

        // Sphinx silhouette
        const sx = bx + 685;
        const sy = horizonY + 18;
        ctx.fillStyle = '#a45a1e';
        ctx.beginPath();
        ctx.moveTo(sx - 42, sy);
        ctx.lineTo(sx - 36, sy - 22);
        ctx.lineTo(sx + 8, sy - 26);
        ctx.lineTo(sx + 16, sy - 50);
        ctx.lineTo(sx + 34, sy - 48);
        ctx.lineTo(sx + 38, sy - 28);
        ctx.lineTo(sx + 54, sy - 16);
        ctx.lineTo(sx + 56, sy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (biomeId === 'cappadocia') {
      // Drifting colorful hot air balloons
      const bSpan = viewW + 520;
      const bColors = [
        ['#f43f5e', '#fde047'],
        ['#38bdf8', '#f97316'],
        ['#a855f7', '#fbbf24'],
        ['#10b981', '#fef08a'],
        ['#fb7185', '#ffffff'],
        ['#f59e0b', '#ec4899'],
      ];
      for (let i = 0; i < 7; i++) {
        const base = i * (bSpan / 7);
        const bx = (((base - cam.x * 0.08 + time * (4 + (i % 3) * 1.6)) % bSpan) + bSpan) % bSpan - 180;
        const by = viewH * 0.16 + (i % 4) * (viewH * 0.09) + Math.sin(time * 1.1 + i * 1.8) * 12;
        const sc = 0.55 + (i % 3) * 0.25;
        const [c1, c2] = bColors[i % bColors.length];

        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(sc, sc);
        // Basket & ropes
        ctx.strokeStyle = 'rgba(71, 45, 36, 0.7)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-6, 18);
        ctx.lineTo(-4, 30);
        ctx.moveTo(6, 18);
        ctx.lineTo(4, 30);
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-6, 30, 12, 8);
        // Balloon envelope
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(0, 0, 22, Math.PI * 0.85, Math.PI * 2.15);
        ctx.quadraticCurveTo(10, 20, 6, 20);
        ctx.lineTo(-6, 20);
        ctx.quadraticCurveTo(-10, 20, -19.5, 10);
        ctx.closePath();
        ctx.fill();
        // Decorative stripe
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.ellipse(0, -1, 8, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fairy chimneys (Peribacaları) silhouette layer
      const pSpan = 220;
      const startX = -pSpan + ((-cam.x * 0.16) % pSpan + pSpan) % pSpan;
      for (let x = startX; x < viewW + pSpan; x += pSpan) {
        const idx = Math.round((x + cam.x * 0.16) / pSpan);
        const h = 58 + (Math.abs(Math.sin(idx * 2.7)) * 68);
        const w = 18 + (Math.abs(Math.cos(idx * 1.9)) * 12);
        // Pillar body
        ctx.fillStyle = '#b96952';
        ctx.beginPath();
        ctx.moveTo(x - w * 1.15, horizonY + 34);
        ctx.lineTo(x - w * 0.55, horizonY + 34 - h);
        ctx.lineTo(x + w * 0.55, horizonY + 34 - h);
        ctx.lineTo(x + w * 1.15, horizonY + 34);
        ctx.closePath();
        ctx.fill();
        // Cap rock
        ctx.fillStyle = '#7c3c30';
        ctx.beginPath();
        ctx.ellipse(x, horizonY + 34 - h, w * 0.92, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biomeId === 'istanbul') {
      // Shimmering Bosphorus water band
      ctx.fillStyle = 'rgba(14, 116, 144, 0.58)';
      ctx.fillRect(0, horizonY - 8, viewW, viewH - horizonY + 8);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
      for (let i = 0; i < 16; i++) {
        const wx = ((i * 140 - cam.x * 0.1 + time * 10) % (viewW + 140) + (viewW + 140)) % (viewW + 140) - 70;
        const wy = horizonY + 4 + (i % 4) * 14;
        ctx.fillRect(wx, wy, 48, 2.5);
      }

      // Landmarks repeating across Bosphorus skyline
      const span = viewW + 960;
      const offset = ((-cam.x * 0.14) % span + span) % span;
      for (let rep = -1; rep <= 1; rep++) {
        const bx = offset + rep * span - 240;

        // Bosphorus Suspension Bridge
        const brLeft = bx + 110;
        const brRight = bx + 530;
        const t1 = brLeft + 85;
        const t2 = brRight - 85;
        const deckY = horizonY - 32;
        const towerTopY = horizonY - 168;
        ctx.strokeStyle = '#334155';
        ctx.fillStyle = '#475569';
        // Bridge deck
        ctx.fillRect(brLeft, deckY, brRight - brLeft, 7);
        // Two iconic towers
        ctx.fillRect(t1 - 7, towerTopY, 14, horizonY - towerTopY);
        ctx.fillRect(t2 - 7, towerTopY, 14, horizonY - towerTopY);
        ctx.fillRect(t1 - 7, towerTopY + 34, 14, 6);
        ctx.fillRect(t2 - 7, towerTopY + 34, 14, 6);
        // Main sweeping cables
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(brLeft, deckY);
        ctx.quadraticCurveTo(brLeft + 45, towerTopY + 42, t1, towerTopY + 4);
        ctx.quadraticCurveTo((t1 + t2) / 2, deckY - 10, t2, towerTopY + 4);
        ctx.quadraticCurveTo(brRight - 45, towerTopY + 42, brRight, deckY);
        ctx.stroke();
        // Vertical suspender cables
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
        for (let sx = t1 + 18; sx < t2; sx += 20) {
          const u = (sx - (t1 + t2) / 2) / ((t2 - t1) / 2);
          const cy = deckY - 10 - (deckY - 10 - (towerTopY + 4)) * u * u;
          ctx.beginPath();
          ctx.moveTo(sx, cy);
          ctx.lineTo(sx, deckY);
          ctx.stroke();
        }

        // Galata Tower
        const gx = bx + 615;
        ctx.fillStyle = '#475569';
        ctx.fillRect(gx - 18, horizonY - 118, 36, 118);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(gx, horizonY - 166);
        ctx.lineTo(gx - 22, horizonY - 118);
        ctx.lineTo(gx + 22, horizonY - 118);
        ctx.closePath();
        ctx.fill();
        // Glowing arched windows
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(gx - 9, horizonY - 106, 5, 8);
        ctx.fillRect(gx + 4, horizonY - 106, 5, 8);

        // Mosque dome & slender minarets silhouette
        const mx = bx + 760;
        ctx.fillStyle = '#2d4a6b';
        ctx.fillRect(mx - 42, horizonY - 46, 84, 46);
        ctx.beginPath();
        ctx.arc(mx, horizonY - 46, 36, Math.PI, 0);
        ctx.fill();
        // Minarets
        const drawMinaret = (x, h) => {
          ctx.fillRect(x - 3.5, horizonY - h, 7, h);
          ctx.beginPath();
          ctx.moveTo(x, horizonY - h - 22);
          ctx.lineTo(x - 5, horizonY - h);
          ctx.lineTo(x + 5, horizonY - h);
          ctx.closePath();
          ctx.fill();
        };
        drawMinaret(mx - 52, 128);
        drawMinaret(mx + 52, 128);
      }

      // Seagulls
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const bx = (((i * 210 - cam.x * 0.09 + time * 18) % (viewW + 160)) + (viewW + 160)) % (viewW + 160) - 80;
        const by = 110 + (i % 3) * 48 + Math.sin(time * 4 + i * 1.4) * 6;
        const flap = Math.sin(time * 7 + i * 2) * 5;
        ctx.beginPath();
        ctx.moveTo(bx - 9, by + flap);
        ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 5, bx + 9, by + flap);
        ctx.stroke();
      }
    } else if (biomeId === 'hatay') {
      // Asi River shimmering strip
      ctx.fillStyle = 'rgba(13, 148, 136, 0.45)';
      ctx.fillRect(0, horizonY - 2, viewW, viewH - horizonY + 2);

      // Ancient Antioch Stone Aqueduct arches + terracotta-roofed historic houses
      const span = viewW + 900;
      const offset = ((-cam.x * 0.14) % span + span) % span;
      for (let rep = -1; rep <= 1; rep++) {
        const bx = offset + rep * span - 220;

        // Stone aqueduct
        const aqX = bx + 90;
        const aqY = horizonY - 12;
        const aqW = 360;
        ctx.fillStyle = '#9a6b3e';
        ctx.fillRect(aqX, aqY - 92, aqW, 92);
        ctx.fillStyle = '#d4a36a';
        ctx.fillRect(aqX - 6, aqY - 98, aqW + 12, 8);
        // Cut-out arches using background tint
        ctx.fillStyle = 'rgba(252, 212, 140, 0.72)';
        for (let a = 0; a < 5; a++) {
          const ax = aqX + 36 + a * 72;
          ctx.beginPath();
          ctx.moveTo(ax - 22, aqY);
          ctx.lineTo(ax - 22, aqY - 46);
          ctx.arc(ax, aqY - 46, 22, Math.PI, 0);
          ctx.lineTo(ax + 22, aqY);
          ctx.closePath();
          ctx.fill();
        }

        // Historic Antakya stone houses with warm terracotta roofs
        const houses = [
          { x: 510, w: 64, h: 58 },
          { x: 582, w: 54, h: 74 },
          { x: 644, w: 72, h: 52 },
        ];
        for (let i = 0; i < houses.length; i++) {
          const hs = houses[i];
          const hx = bx + hs.x;
          ctx.fillStyle = '#f5e1c0';
          ctx.fillRect(hx, horizonY - hs.h, hs.w, hs.h + 10);
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.moveTo(hx - 6, horizonY - hs.h);
          ctx.lineTo(hx + hs.w / 2, horizonY - hs.h - 22);
          ctx.lineTo(hx + hs.w + 6, horizonY - hs.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(hx + 12, horizonY - hs.h + 14, 11, 16);
          ctx.fillRect(hx + hs.w - 23, horizonY - hs.h + 14, 11, 16);
        }
      }
    } else if (biomeId === 'kirikkale') {
      // Kızılırmak river sheen band
      ctx.fillStyle = 'rgba(29, 118, 168, 0.5)';
      ctx.fillRect(0, horizonY - 4, viewW, viewH - horizonY + 4);

      const span = viewW + 960;
      const offset = ((-cam.x * 0.14) % span + span) % span;
      for (let rep = -1; rep <= 1; rep++) {
        const bx = offset + rep * span - 220;

        // Çeşnigir multi-arch historic stone bridge over Kızılırmak
        const cx = bx + 110;
        const brW = 400;
        const brY = horizonY + 12;
        ctx.fillStyle = '#9b7b56';
        ctx.fillRect(cx, brY - 56, brW, 56);
        // Arch cutouts
        ctx.fillStyle = 'rgba(130, 178, 206, 0.72)';
        for (let a = 0; a < 6; a++) {
          const ax = cx + 34 + a * 66;
          ctx.beginPath();
          ctx.moveTo(ax - 22, brY);
          ctx.lineTo(ax - 22, brY - 26);
          ctx.arc(ax, brY - 26, 22, Math.PI, 0);
          ctx.lineTo(ax + 22, brY);
          ctx.closePath();
          ctx.fill();
        }
        // Subtle stone parapet
        ctx.fillStyle = '#c4a47c';
        ctx.fillRect(cx, brY - 62, brW, 7);

        // Modern Kırıkkale industrial / Anatolian silhouette (clean steel water/signal tower & factory gable)
        const ix = bx + 585;
        ctx.fillStyle = '#475569';
        ctx.fillRect(ix, horizonY - 64, 52, 68);
        ctx.fillRect(ix + 58, horizonY - 46, 74, 50);
        // Smokestack / steel tower with red-white band
        ctx.fillRect(ix + 108, horizonY - 118, 12, 74);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ix + 108, horizonY - 108, 12, 10);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ix + 108, horizonY - 98, 12, 8);

        // Distant wind turbines gently spinning on steppe ridge
        for (let t = 0; t < 2; t++) {
          const tx = bx + 785 + t * 88;
          const ty = horizonY - 10 - t * 18;
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(tx, ty + 62);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(time * (1.5 + t * 0.4) + t);
          ctx.lineWidth = 2.6;
          for (let k = 0; k < 3; k++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -28);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

  // Rendering helpers
  function drawSkyAndParallax(pal) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Sun / Moon
    const orbX = viewW * 0.78;
    const orbY = viewH * 0.22 + Math.sin(pal.cycle * Math.PI * 2) * viewH * 0.05;
    const glow = ctx.createRadialGradient(orbX, orbY, 18, orbX, orbY, 110);
    glow.addColorStop(0, 'rgba(255, 244, 180, 0.75)');
    glow.addColorStop(1, 'rgba(255, 244, 180, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.sunColor;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Soft drifting clouds
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    const cloudSpan = viewW + 420;
    for (let i = 0; i < 6; i++) {
      const base = i * (cloudSpan / 6);
      const cx = (((base - cam.x * 0.06 - time * (6 + i * 1.2)) % cloudSpan) + cloudSpan) % cloudSpan - 210;
      const cy = 66 + (i % 3) * 52;
      const sc = 0.75 + (i % 3) * 0.22;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 22 * sc, cy - 10 * sc, 28 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 48 * sc, cy, 22 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 22 * sc, cy + 8 * sc, 20 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Distant mountain layer
    drawParallaxRidge(0.08, viewH * 0.68, 95, 0.0042, pal.mtnFar, 0.0085, 34);

    // Biome landmarks smoothly crossfaded
    if (prevBiomeId !== currentBiomeId && pal.blend < 1) {
      drawBiomeLandmarks(prevBiomeId, 1 - pal.blend);
    }
    drawBiomeLandmarks(currentBiomeId, prevBiomeId !== currentBiomeId ? pal.blend : 1);

    // Mid-ground rolling hills layer (kept low so biome landmarks stand out clearly)
    drawParallaxRidge(0.2, viewH * 0.85, 32, 0.0068, pal.mtnNear, 0.014, 12);
  }

  function drawParallaxRidge(parallax, baseY, amp, freq, color, freq2, amp2) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, viewH);
    const step = 18;
    for (let sx = 0; sx <= viewW + step; sx += step) {
      const wx = sx + cam.x * parallax;
      const y = baseY - Math.sin(wx * freq) * amp - Math.sin(wx * freq2 + 1.8) * amp2;
      ctx.lineTo(sx, y);
    }
    ctx.lineTo(viewW, viewH);
    ctx.closePath();
    ctx.fill();
  }

  function drawProps(leftX, rightX, night) {
    const bId = currentBiomeId;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.x < leftX - 100 || p.x > rightX + 100) continue;
      const gy = baseTerrainHeight(p.x);
      ctx.save();
      ctx.translate(p.x, gy + 4);
      const s = p.scale || 1;

      if (bId === 'egypt') {
        if (p.type === 'pine' || p.type === 'roundTree') {
          // Palm tree
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 7 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(8 * s, -36 * s, 2 * s, -68 * s);
          ctx.stroke();
          ctx.fillStyle = '#15803d';
          for (let k = -2; k <= 2; k++) {
            ctx.save();
            ctx.translate(2 * s, -68 * s);
            ctx.rotate(k * 0.52);
            ctx.beginPath();
            ctx.ellipse(18 * s, 0, 20 * s, 5 * s, 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (p.type === 'bush') {
          // Sandstone desert rock
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.ellipse(0, -6 * s, 18 * s, 10 * s, 0, Math.PI, 0);
          ctx.fill();
        } else {
          // Small sandstone obelisk
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.moveTo(-6, 0);
          ctx.lineTo(-4, -34);
          ctx.lineTo(0, -44);
          ctx.lineTo(4, -34);
          ctx.lineTo(6, 0);
          ctx.closePath();
          ctx.fill();
        }
      } else if (bId === 'cappadocia') {
        if (p.type === 'pine' || p.type === 'roundTree') {
          // Mini sculpted peribacası
          ctx.fillStyle = '#c87d5d';
          ctx.beginPath();
          ctx.moveTo(-16 * s, 0);
          ctx.lineTo(-9 * s, -54 * s);
          ctx.lineTo(9 * s, -54 * s);
          ctx.lineTo(16 * s, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#7c3c30';
          ctx.beginPath();
          ctx.ellipse(0, -54 * s, 15 * s, 7 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'bush') {
          ctx.fillStyle = '#a16207';
          ctx.beginPath();
          ctx.arc(-8 * s, -4 * s, 9 * s, 0, Math.PI * 2);
          ctx.arc(6 * s, -7 * s, 11 * s, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#65a30d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(0, -16, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (bId === 'istanbul' || bId === 'hatay') {
        if (p.type === 'pine') {
          // Slender Mediterranean cypress tree
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-3 * s, -16 * s, 6 * s, 18 * s);
          ctx.fillStyle = bId === 'hatay' ? '#3f6212' : '#14532d';
          ctx.beginPath();
          ctx.ellipse(0, -48 * s, 11 * s, 38 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'roundTree') {
          // Olive / park tree
          ctx.fillStyle = '#6d4c3d';
          ctx.fillRect(-4 * s, -36 * s, 8 * s, 38 * s);
          ctx.fillStyle = bId === 'hatay' ? '#65a30d' : '#16a34a';
          ctx.beginPath();
          ctx.arc(0, -46 * s, 22 * s, 0, Math.PI * 2);
          ctx.arc(-14 * s, -38 * s, 14 * s, 0, Math.PI * 2);
          ctx.arc(14 * s, -38 * s, 14 * s, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'bush') {
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.arc(-10 * s, -6 * s, 11 * s, 0, Math.PI * 2);
          ctx.arc(6 * s, -9 * s, 14 * s, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Istanbul tulip / Hatay poppy
          ctx.strokeStyle = '#15803d';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -15);
          ctx.stroke();
          ctx.fillStyle = bId === 'istanbul' ? '#e11d48' : '#ef4444';
          ctx.beginPath();
          ctx.ellipse(0, -17, 4.5, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (bId === 'kirikkale') {
        if (p.type === 'pine' || p.type === 'roundTree') {
          // Anatolian steppe poplar/pine
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-4 * s, -36 * s, 8 * s, 38 * s);
          ctx.fillStyle = '#4d7c0f';
          ctx.beginPath();
          ctx.ellipse(0, -54 * s, 15 * s, 28 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#84cc16';
          ctx.beginPath();
          ctx.ellipse(-4 * s, -60 * s, 8 * s, 16 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'bush') {
          // Golden wheat cluster
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2.4;
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.moveTo(k * 5 * s, 0);
            ctx.lineTo(k * 8 * s, -22 * s);
            ctx.stroke();
          }
        } else {
          // Anatolian red poppy
          ctx.strokeStyle = '#4d7c0f';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(0, -15, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(0, -15, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Default Yeşil Vadi props
        if (p.type === 'pine') {
          ctx.fillStyle = '#6d4c3d';
          ctx.fillRect(-5 * s, -28 * s, 10 * s, 30 * s);
          for (let k = 0; k < 3; k++) {
            const yOff = -22 * s - k * 22 * s;
            const w = (30 - k * 7) * s;
            const h = 34 * s;
            ctx.fillStyle = k === 2 ? '#22c55e' : '#15803d';
            ctx.beginPath();
            ctx.moveTo(0, yOff - h);
            ctx.lineTo(-w, yOff);
            ctx.lineTo(w, yOff);
            ctx.closePath();
            ctx.fill();
          }
        } else if (p.type === 'roundTree') {
          ctx.fillStyle = '#6d4c3d';
          ctx.fillRect(-5 * s, -48 * s, 10 * s, 50 * s);
          ctx.fillStyle = '#16a34a';
          ctx.beginPath();
          ctx.arc(0, -60 * s, 26 * s, 0, Math.PI * 2);
          ctx.arc(-18 * s, -48 * s, 18 * s, 0, Math.PI * 2);
          ctx.arc(18 * s, -48 * s, 18 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#4ade80';
          ctx.beginPath();
          ctx.arc(-6 * s, -68 * s, 12 * s, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'bush') {
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.arc(-10 * s, -6 * s, 12 * s, 0, Math.PI * 2);
          ctx.arc(6 * s, -10 * s, 15 * s, 0, Math.PI * 2);
          ctx.arc(20 * s, -5 * s, 11 * s, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'flower') {
          ctx.strokeStyle = '#15803d';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, -15, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(0, -15, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  function drawTerrain(leftX, rightX, bottomY, pal) {
    const step = 10;
    const startX = Math.floor(leftX / step) * step - step;
    const endX = Math.ceil(rightX / step) * step + step;

    // Deep earth fill
    ctx.beginPath();
    ctx.moveTo(startX, bottomY);
    for (let x = startX; x <= endX; x += step) {
      ctx.lineTo(x, baseTerrainHeight(x));
    }
    ctx.lineTo(endX, bottomY);
    ctx.closePath();

    const dirtGrad = ctx.createLinearGradient(0, cam.y - 100, 0, bottomY);
    dirtGrad.addColorStop(0, pal.dirtTop);
    dirtGrad.addColorStop(0.28, pal.dirtMid);
    dirtGrad.addColorStop(1, pal.dirtBot);
    ctx.fillStyle = dirtGrad;
    ctx.fill();

    // Subtle rocky strata line
    ctx.beginPath();
    for (let x = startX; x <= endX; x += step) {
      const y = baseTerrainHeight(x) + 34 + Math.sin(x * 0.025) * 6;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255, 220, 180, 0.16)';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Top surface strip
    ctx.beginPath();
    for (let x = startX; x <= endX; x += step) {
      const y = baseTerrainHeight(x);
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 22;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.grassMain;
    ctx.stroke();

    ctx.beginPath();
    for (let x = startX; x <= endX; x += step) {
      const y = baseTerrainHeight(x) - 5;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 8;
    ctx.strokeStyle = pal.grassTop;
    ctx.stroke();

    // Distance signposts every 100m
    const firstSignM = Math.max(100, Math.floor((leftX - START_X) / PIXELS_PER_METER / 100) * 100);
    const lastSignM = Math.ceil((rightX - START_X) / PIXELS_PER_METER / 100) * 100;
    for (let m = firstSignM; m <= lastSignM; m += 100) {
      if (m <= 0) continue;
      const sx = START_X + m * PIXELS_PER_METER;
      const sy = baseTerrainHeight(sx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-3, -48, 6, 50);
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-24, -64, 48, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.font = '800 12px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${m}m`, 0, -53);
      ctx.restore();
    }
  }

  function drawRamps(leftX, rightX) {
    for (let i = 0; i < ramps.length; i++) {
      const r = ramps[i];
      if (r.x + r.width < leftX - 40 || r.x > rightX + 40) continue;

      const segs = 16;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(r.x, baseTerrainHeight(r.x) + 12);
      for (let s = 0; s <= segs; s++) {
        const x = r.x + (r.width * s) / segs;
        ctx.lineTo(x, getSurfaceHeight(x));
      }
      const endX = r.x + r.width;
      ctx.lineTo(endX, baseTerrainHeight(endX) + 12);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseTerrainHeight(endX) - r.height, 0, baseTerrainHeight(endX));
      grad.addColorStop(0, '#d97706');
      grad.addColorStop(1, '#78350f');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Top bright deck stripe + chevron accent
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const x = r.x + (r.width * s) / segs;
        const y = getSurfaceHeight(x);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Support posts
      ctx.fillStyle = '#451a03';
      const postX = endX - 18;
      const postTop = getSurfaceHeight(postX);
      const postBot = baseTerrainHeight(postX) + 8;
      ctx.fillRect(postX - 4, postTop + 6, 8, postBot - postTop - 6);

      ctx.restore();
    }
  }

  function drawCoins(leftX, rightX) {
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (c.collected || c.x < leftX - 40 || c.x > rightX + 40) continue;
      const bob = Math.sin(time * 4.2 + c.bobOffset) * 5;
      const spin = 0.65 + 0.35 * Math.abs(Math.cos(time * 3.5 + c.bobOffset));

      ctx.save();
      ctx.translate(c.x, c.y + bob);

      if (c.special) {
        const pulse = 1 + 0.05 * Math.sin(time * 4 + c.bobOffset);

        // Radiant glow for the special SMY coin
        const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 44);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.scale(pulse, pulse);

        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, Math.PI * 1.1, Math.PI * 1.55);
        ctx.stroke();

        ctx.restore();

        // Big, clearly readable "SMY" lettering across the special gold coin
        ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#78350f';
        ctx.strokeText('SMY', 0, 1);
        ctx.fillStyle = '#fffbeb';
        ctx.fillText('SMY', 0, 1);

        ctx.restore();
        continue;
      }

      // Soft glow
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 22);
      g.addColorStop(0, 'rgba(253, 224, 71, 0.5)');
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(spin, 1);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-1.8, -5, 3.6, 10);

      ctx.restore();
    }
  }

  // Analytical 2-bone Inverse Kinematics for rider's legs
  function solveTwoBoneIK(hx, hy, px, py, L1, L2) {
    const dx = px - hx;
    const dy = py - hy;
    const dist = Math.max(0.01, Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)));
    const a = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist);
    const angle = Math.acos(Math.max(-1, Math.min(1, a)));
    const baseAngle = Math.atan2(dy, dx);
    // Knee bends forward (negative angle offset in screen coords)
    const kneeAngle = baseAngle - angle;
    return {
      x: hx + Math.cos(kneeAngle) * L1,
      y: hy + Math.sin(kneeAngle) * L1,
    };
  }

  function drawWheel(x, y, radius, angle) {
    const spec = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Knobby tread for mountain bike
    if (spec.knobby) {
      ctx.fillStyle = '#0f172a';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(radius - 1.5, -2, 3.2, 4);
        ctx.restore();
      }
    }

    // Tire
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = spec.tireWidth;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 2.5, 0, Math.PI * 2);
    ctx.stroke();

    // Metallic rim
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius - spec.rimInset, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (radius - spec.rimInset), Math.sin(a) * (radius - spec.rimInset));
      ctx.stroke();
    }

    // Center hub + reflector matching selected bike color
    ctx.fillStyle = selectedBikeColor;
    ctx.fillRect(radius * 0.42, -2, 6, 4);
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBikeAndRider(night) {
    // Draw trailing scarf in world space first
    if (bike.scarfNodes.length > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bike.scarfNodes[0].x, bike.scarfNodes[0].y);
      for (let i = 1; i < bike.scarfNodes.length; i++) {
        ctx.lineTo(bike.scarfNodes[i].x, bike.scarfNodes[i].y);
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(bike.x, bike.y);
    ctx.rotate(bike.angle);

    // Night headlight beam
    if (night > 0.25) {
      ctx.save();
      ctx.globalAlpha = night * 0.45;
      const beam = ctx.createLinearGradient(28, -28, 220, -10);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(28, -32);
      ctx.lineTo(230, -70);
      ctx.lineTo(230, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Boost aura
    if (bike.boostTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-HALF_WB - 6, 0, WHEEL_RADIUS + 5, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    // Key frame points in bike local coordinates
    const rearAxle = { x: -HALF_WB, y: 0 };
    const frontAxle = { x: HALF_WB, y: 0 };
    const bb = { x: -6, y: 2 }; // bottom bracket (pedal center)
    const seatPost = { x: -16, y: -23 };
    const headTop = { x: 20, y: -29 };
    const barEnd = { x: 26, y: -33 };

    const hip = { x: -16, y: -29 };
    const shoulder = { x: -5, y: -44 };
    const head = { x: -2, y: -56 };

    const pedalR = 9;
    const farPedal = {
      x: bb.x + Math.cos(bike.pedalAngle + Math.PI) * pedalR,
      y: bb.y + Math.sin(bike.pedalAngle + Math.PI) * pedalR,
    };
    const nearPedal = {
      x: bb.x + Math.cos(bike.pedalAngle) * pedalR,
      y: bb.y + Math.sin(bike.pedalAngle) * pedalR,
    };

    // Far leg (behind bike)
    const farKnee = solveTwoBoneIK(hip.x, hip.y, farPedal.x, farPedal.y, 18, 18);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(farKnee.x, farKnee.y);
    ctx.lineTo(farPedal.x, farPedal.y);
    ctx.stroke();

    // Wheels
    drawWheel(rearAxle.x, rearAxle.y, WHEEL_RADIUS, bike.wheelAngle);
    drawWheel(frontAxle.x, frontAxle.y, WHEEL_RADIUS, bike.wheelAngle);

    const spec = BIKE_TYPES[selectedBikeType] || BIKE_TYPES.mtb;

    // Rocket thruster nozzle mounted at the rear + roaring flame when firing (F)
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-36, -24, 18, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-39, -22, 4, 6);
    if (rocketActive) {
      const flameLen = 28 + Math.sin(time * 60) * 12;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.beginPath();
      ctx.moveTo(-39, -23);
      ctx.lineTo(-39 - flameLen, -19);
      ctx.lineTo(-39, -15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-39, -21);
      ctx.lineTo(-39 - flameLen * 0.65, -19);
      ctx.lineTo(-39, -17);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Frame (uses player's chosen color & bike geometry accents)
    ctx.strokeStyle = selectedBikeColor;
    ctx.lineWidth = spec.frameWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Rear triangle
    ctx.moveTo(rearAxle.x, rearAxle.y);
    ctx.lineTo(bb.x, bb.y);
    ctx.lineTo(seatPost.x, seatPost.y);
    ctx.lineTo(rearAxle.x, rearAxle.y);
    // Main triangle
    ctx.moveTo(bb.x, bb.y);
    ctx.lineTo(headTop.x, headTop.y);
    ctx.lineTo(seatPost.x, seatPost.y);
    // Fork
    ctx.moveTo(frontAxle.x, frontAxle.y);
    ctx.lineTo(headTop.x, headTop.y);
    ctx.stroke();

    // Front suspension shock accent for Mountain Bike
    if (spec.forkShock) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(27.5, -16);
      ctx.lineTo(31.5, -9);
      ctx.stroke();
    }

    // Adventure frame bag accent for Gravel Bike
    if (spec.frameBag) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-12, -21);
      ctx.lineTo(11, -24);
      ctx.lineTo(3, -11);
      ctx.lineTo(-9, -10);
      ctx.closePath();
      ctx.fill();
    }

    // CSK brand badge on the top tube (clearly visible in open frame gap)
    ctx.save();
    ctx.translate(6, -26.5);
    ctx.rotate(Math.atan2(headTop.y - seatPost.y, headTop.x - seatPost.x));
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fdba74';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-14, -6, 28, 12, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 8.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CSK', 0, 0.5);
    ctx.restore();

    // CSK decal along the down tube
    ctx.save();
    ctx.translate(10, -16);
    ctx.rotate(Math.atan2(headTop.y - bb.y, headTop.x - bb.x));
    ctx.font = '900 8px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText('CSK', 0, 0);
    ctx.fillStyle = '#fff7ed';
    ctx.fillText('CSK', 0, 0);
    ctx.restore();

    // Handlebar stem & grip (drop bar for Road & Gravel, flat wide bar for MTB)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = spec.dropBar ? 3.2 : 4.2;
    ctx.beginPath();
    ctx.moveTo(headTop.x, headTop.y);
    ctx.lineTo(barEnd.x - 4, barEnd.y);
    if (spec.dropBar) {
      ctx.quadraticCurveTo(barEnd.x + 5, barEnd.y, barEnd.x + 4, barEnd.y + 8);
      ctx.quadraticCurveTo(barEnd.x + 2, barEnd.y + 12, barEnd.x - 4, barEnd.y + 10);
    } else {
      ctx.lineTo(barEnd.x + 1, barEnd.y + 1);
    }
    ctx.stroke();

    // Seat
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(seatPost.x - 9, seatPost.y - 3);
    ctx.lineTo(seatPost.x + 5, seatPost.y - 2);
    ctx.stroke();

    // Crank & pedal
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bb.x, bb.y);
    ctx.lineTo(nearPedal.x, nearPedal.y);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(bb.x, bb.y, 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Headlight unit
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(headTop.x + 4, headTop.y + 1, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Rider torso
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(shoulder.x, shoulder.y);
    ctx.stroke();

    // Backpack
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(hip.x - 9, shoulder.y - 1, 10, 17, 4);
    ctx.fill();

    // Rider head & helmet
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(head.x, head.y, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(head.x + 4, head.y - 1, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(head.x - 0.5, head.y - 2.2, 9.6, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    // Helmet visor
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(head.x + 5, head.y - 3);
    ctx.lineTo(head.x + 12, head.y - 1.5);
    ctx.stroke();

    // Arm holding handlebars
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y + 1);
    ctx.lineTo(shoulder.x + 15, shoulder.y + 7);
    ctx.lineTo(barEnd.x - 1, barEnd.y);
    ctx.stroke();

    // Near leg (in front of frame)
    const nearKnee = solveTwoBoneIK(hip.x, hip.y, nearPedal.x, nearPedal.y, 18, 18);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(nearKnee.x, nearKnee.y);
    ctx.lineTo(nearPedal.x, nearPedal.y);
    ctx.stroke();

    // Shoe
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(nearPedal.x - 4, nearPedal.y - 2.5, 11, 5.5, 2.5);
    ctx.fill();

    ctx.restore();

    // Player name tag neatly above the rider's helmet
    if (playerName) {
      ctx.save();
      ctx.font = '800 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const labelW = Math.max(44, ctx.measureText(playerName).width + 14);
      const tagX = bike.x;
      const tagY = bike.y - 82;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = selectedBikeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(tagX - labelW / 2, tagY - 9, labelW, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(playerName, tagX, tagY + 0.5);
      ctx.restore();
    }
  }

  function drawParticlesAndText() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      const alpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.6));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(22 * ft.scale)}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawGatesBack(leftX, rightX) {
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
      if (g.x < leftX - 160 || g.x > rightX + 160) continue;
      const gy = baseTerrainHeight(g.x);
      const target = BIOMES[g.targetBiome] || BIOMES.valley;
      const archH = 172;
      const halfW = 30;

      ctx.save();
      ctx.translate(g.x, gy + 8);

      // Shimmering portal curtain inside the archway
      const pulse = 0.7 + 0.3 * Math.sin(time * 5 + i);
      const portalAlpha = g.triggered ? 0.18 : 0.48 * pulse;
      const grad = ctx.createRadialGradient(0, -archH * 0.46, 6, 0, -archH * 0.46, archH * 0.56);
      grad.addColorStop(0, `rgba(255, 255, 255, ${portalAlpha + 0.15})`);
      grad.addColorStop(0.55, target.gateGlow);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -archH * 0.46, 42, archH * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rear stone pillar
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-halfW - 10, -archH, 16, archH + 6, 4);
      ctx.fill();

      // Inner glowing arch trim
      ctx.strokeStyle = target.gateColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-halfW + 4, 0);
      ctx.lineTo(-halfW + 4, -archH + 22);
      ctx.quadraticCurveTo(0, -archH - 10, halfW - 4, -archH + 22);
      ctx.lineTo(halfW - 4, 0);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawGatesFront(leftX, rightX) {
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
      if (g.x < leftX - 160 || g.x > rightX + 160) continue;
      const gy = baseTerrainHeight(g.x);
      const target = BIOMES[g.targetBiome] || BIOMES.valley;
      const archH = 172;
      const halfW = 30;

      ctx.save();
      ctx.translate(g.x, gy + 8);

      // Front pillar
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(halfW - 6, -archH, 16, archH + 6, 4);
      ctx.fill();

      // Glowing accent bar on front pillar
      ctx.fillStyle = target.gateColor;
      ctx.fillRect(halfW - 1, -archH + 14, 5, archH - 22);

      // Ornate top sign / destination banner
      const signW = 148;
      const signH = 44;
      const signY = -archH - 14;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = target.gateColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-signW / 2, signY - signH / 2, signW, signH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 9px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = g.triggered ? '#94a3b8' : '#fde68a';
      ctx.fillText(g.triggered ? 'GEÇİLDİ ✓' : 'GEÇİŞ KAPISI', 0, signY - 10);

      ctx.font = '900 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(target.name, 0, signY + 8);

      ctx.restore();
    }
  }

  function drawObstacles(leftX, rightX) {
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      if (ob.x < leftX - 100 || ob.x > rightX + 100) continue;
      const gy = baseTerrainHeight(ob.x);
      const boxB = ob.type === 'overhead' ? gy - 106 : gy;
      const boxT = boxB - ob.h;
      const scale = 1 + ob.hitFlash * 0.16;

      ctx.save();
      ctx.translate(ob.x, (boxT + boxB) / 2);
      ctx.scale(scale, scale);

      if (ob.type === 'overhead') {
        // Subtle dashed support lines upward so it reads as an overhead pass-under bumper
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(-ob.w * 0.34, -ob.h / 2);
        ctx.lineTo(-ob.w * 0.34, -ob.h / 2 - 44);
        ctx.moveTo(ob.w * 0.34, -ob.h / 2);
        ctx.lineTo(ob.w * 0.34, -ob.h / 2 - 44);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Main bumper block
      ctx.fillStyle = ob.hitFlash > 0.2 ? '#fef08a' : (ob.type === 'overhead' ? '#dc2626' : '#ea580c');
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-ob.w / 2, -ob.h / 2, ob.w, ob.h, 8);
      ctx.fill();
      ctx.stroke();

      // Diagonal hazard stripes clipped to the rounded box
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-ob.w / 2 + 2, -ob.h / 2 + 2, ob.w - 4, ob.h - 4, 6);
      ctx.clip();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      for (let s = -ob.w; s < ob.w * 1.4; s += 16) {
        ctx.beginPath();
        ctx.moveTo(s, -ob.h / 2);
        ctx.lineTo(s + 7, -ob.h / 2);
        ctx.lineTo(s - 9, ob.h / 2);
        ctx.lineTo(s - 16, ob.h / 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Subtle directional pass hint chevron
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ob.type === 'overhead' ? '↓' : '↑', 0, 1);

      ctx.restore();
    }
  }

  function render() {
    const pal = getSkyPalette();
    drawSkyAndParallax(pal);

    ctx.save();
    // Apply camera shake
    let sx = 0;
    let sy = 0;
    if (shakeTime > 0) {
      sx = (Math.random() - 0.5) * shakeMag * 2;
      sy = (Math.random() - 0.5) * shakeMag * 2;
    }

    ctx.translate(viewW / 2 + sx, viewH / 2 + sy);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    const halfViewW = viewW / 2 / cam.zoom + 160;
    const halfViewH = viewH / 2 / cam.zoom + 240;
    const leftX = cam.x - halfViewW;
    const rightX = cam.x + halfViewW;
    const bottomY = cam.y + halfViewH;

    drawProps(leftX, rightX, pal.night);
    drawTerrain(leftX, rightX, bottomY, pal);
    drawRamps(leftX, rightX);
    drawObstacles(leftX, rightX);
    drawGatesBack(leftX, rightX);
    drawCoins(leftX, rightX);
    drawBikeAndRider(pal.night);
    drawGatesFront(leftX, rightX);
    drawParticlesAndText();

    ctx.restore();

    // Soft portal transition flash
    if (portalFlash > 0.01) {
      const target = BIOMES[currentBiomeId] || BIOMES.valley;
      ctx.save();
      ctx.globalAlpha = portalFlash * 0.55;
      ctx.fillStyle = target.gateColor;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  // Main loop with fixed physics timestep
  let lastFrame = performance.now();
  let accumulator = 0;

  function loop(now) {
    const rawDt = (now - lastFrame) / 1000;
    lastFrame = now;
    const dt = Math.min(rawDt, 0.05);

    if (state === 'playing' || state === 'gameover') {
      accumulator += dt;
      while (accumulator >= FIXED_DT) {
        stepPhysics(FIXED_DT);
        accumulator -= FIXED_DT;
      }
    } else if (state === 'menu') {
      // Gentle alive idle animation on start screen
      time += dt;
      bike.scarfNodes[0].x = bike.x - 10;
      bike.scarfNodes[0].y = bike.y - 41;
      for (let i = 1; i < bike.scarfNodes.length; i++) {
        bike.scarfNodes[i].x = bike.x - 10 - i * 7.5;
        bike.scarfNodes[i].y = bike.y - 41 + Math.sin(time * 5 + i * 0.8) * 2.5;
      }
    }

    render();
    requestAnimationFrame(loop);
  }

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    // Allow typing player name without triggering game controls
    if (document.activeElement === playerNameInput) {
      if (e.code === 'Enter') {
        playerNameInput.blur();
      }
      return;
    }

    const code = e.code;
    if (
      code === 'ArrowRight' ||
      code === 'ArrowLeft' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (code === 'ArrowRight' || code === 'KeyD') input.right = true;
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = true;
    if (code === 'KeyW') input.wheelie = true;
    if (code === 'KeyS') input.stoppie = true;
    if (code === 'KeyF') input.rocket = true;

    if (code === 'Space' || code === 'ArrowUp') {
      if (!e.repeat) {
        if (state === 'menu') {
          startGame();
          return;
        }
        if (state === 'gameover' && !gameoverOverlay.classList.contains('hidden')) {
          startGame();
          return;
        }
        if (state === 'playing') {
          input.jumpBuffer = 0.14;
        }
      }
      input.jumpPressed = true;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (!e.repeat) togglePause();
    }

    if (code === 'KeyR' && !e.repeat) {
      if (state === 'playing' || state === 'paused' || state === 'gameover') {
        startGame();
      }
    }

    if (code === 'KeyB' && !e.repeat) {
      playBell();
    }

    if (code === 'KeyM' && !e.repeat) {
      muteBtn.click();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = false;
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = false;
    if (code === 'KeyW') input.wheelie = false;
    if (code === 'KeyS') input.stoppie = false;
    if (code === 'KeyF') input.rocket = false;
    if (code === 'Space' || code === 'ArrowUp') input.jumpPressed = false;
  });

  window.addEventListener('blur', () => {
    input.right = false;
    input.left = false;
    input.wheelie = false;
    input.stoppie = false;
    input.rocket = false;
    input.jumpPressed = false;
  });

  // Touch buttons
  function bindTouch(el, onDown, onUp) {
    const start = (e) => {
      e.preventDefault();
      ensureAudio();
      el.classList.add('active');
      onDown();
    };
    const end = (e) => {
      e.preventDefault();
      el.classList.remove('active');
      onUp();
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  bindTouch(
    touchLeftBtn,
    () => { input.left = true; },
    () => { input.left = false; }
  );
  bindTouch(
    touchRightBtn,
    () => { input.right = true; },
    () => { input.right = false; }
  );
  bindTouch(
    touchJumpBtn,
    () => { input.jumpBuffer = 0.14; input.jumpPressed = true; },
    () => { input.jumpPressed = false; }
  );

  // UI buttons
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);
  pauseRestartBtn.addEventListener('click', startGame);

  // Initialize preview scene and start render loop
  resetGame();
  requestAnimationFrame(loop);
})();
