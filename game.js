(() => {
  "use strict";

  const STORAGE_KEY = "solar_drift_best_score_v1";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hudEl = document.getElementById("hud");
  const hudBottomEl = document.getElementById("hud-bottom");
  const scoreValueEl = document.getElementById("score-value");
  const bestValueEl = document.getElementById("best-value");
  const startBestValueEl = document.getElementById("start-best-value");
  const comboBadgeEl = document.getElementById("combo-badge");
  const comboTextEl = document.getElementById("combo-text");
  const comboFillEl = document.getElementById("combo-fill");
  const waveValueEl = document.getElementById("wave-value");
  const livesPipsEl = document.getElementById("lives-pips");
  const dashFillEl = document.getElementById("dash-fill");
  const powerupStripEl = document.getElementById("powerup-strip");

  const waveBannerEl = document.getElementById("wave-banner");
  const waveBannerTitleEl = document.getElementById("wave-banner-title");
  const waveBannerSubEl = document.getElementById("wave-banner-sub");

  const overlayStartEl = document.getElementById("overlay-start");
  const overlayPauseEl = document.getElementById("overlay-pause");
  const overlayGameOverEl = document.getElementById("overlay-gameover");

  const finalScoreEl = document.getElementById("final-score");
  const finalBestEl = document.getElementById("final-best");
  const finalWaveEl = document.getElementById("final-wave");
  const finalKillsEl = document.getElementById("final-kills");
  const finalComboEl = document.getElementById("final-combo");
  const newBestPillEl = document.getElementById("new-best-pill");

  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnRestart = document.getElementById("btn-restart");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnPause = document.getElementById("btn-pause");
  const btnMute = document.getElementById("btn-mute");
  const btnAutoFire = document.getElementById("btn-autofire");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const iconSoundOff = document.getElementById("icon-sound-off");

  // Viewport
  let width = 1280;
  let height = 720;
  let dpr = 1;

  // Game state
  const STATE = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAMEOVER: "gameover",
  };

  let gameState = STATE.MENU;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let hitstop = 0;

  let score = 0;
  let bestScore = loadBestScore();
  let wave = 1;
  let kills = 0;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  const COMBO_DURATION = 3.2;

  let waveRemainingToSpawn = 0;
  let waveSpawnTimer = 0;
  let waveIntermission = 0;
  let autoFire = true;
  let muted = false;

  // Screen shake
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let flashAlpha = 0;
  let flashColor = "#4ef2ff";

  // Input state
  const keys = new Set();
  const pointer = {
    x: 640,
    y: 360,
    active: false,
    down: false,
    moved: false,
    touchId: null,
  };

  // Entities
  const stars = [];
  const nebulaOrbs = [];
  const bullets = [];
  const enemies = [];
  const particles = [];
  const popups = [];
  const powerups = [];
  const shockwaves = [];
  const afterimages = [];

  const player = {
    x: 640,
    y: 360,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: 15,
    hp: 3,
    maxHp: 3,
    shield: false,
    invulnTimer: 0,
    fireCooldown: 0,
    dashCooldown: 0,
    dashCooldownMax: 1.65,
    dashActiveTimer: 0,
    dashDirX: 0,
    dashDirY: -1,
    spreadTimer: 0,
    overchargeTimer: 0,
    recoil: 0,
    thrusterPhase: 0,
  };

  // Procedural Audio Manager
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
    }

    unlock() {
      if (muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this._createNoiseBuffer();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    _tone(type, startFreq, endFreq, duration, volume, delay = 0) {
      if (muted || !this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }

    _noise(duration, filterFreq, volume) {
      if (muted || !this.ctx || this.ctx.state !== "running" || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterFreq, t);
      filter.frequency.exponentialRampToValueAtTime(120, t + duration);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
      src.stop(t + duration + 0.02);
    }

    shoot(overcharged) {
      const pitch = overcharged ? 760 : 620 + Math.random() * 60;
      this._tone("triangle", pitch, 210, 0.07, 0.055);
    }

    hit() {
      this._tone("square", 260, 140, 0.045, 0.035);
    }

    explode(size = 1) {
      this._noise(0.18 + size * 0.08, 700 + size * 180, Math.min(0.16, 0.09 + size * 0.03));
      this._tone("sawtooth", 140 / Math.max(0.7, size * 0.65), 38, 0.22 + size * 0.08, 0.07);
    }

    dash() {
      this._tone("sine", 320, 920, 0.14, 0.07);
      this._noise(0.16, 1800, 0.045);
    }

    pickup() {
      this._tone("sine", 523, 659, 0.09, 0.075, 0);
      this._tone("sine", 659, 880, 0.11, 0.075, 0.055);
    }

    nova() {
      this._tone("sawtooth", 220, 55, 0.45, 0.09);
      this._tone("sine", 880, 220, 0.38, 0.07);
      this._noise(0.32, 1200, 0.12);
    }

    wave() {
      this._tone("triangle", 392, 523, 0.16, 0.06, 0);
      this._tone("triangle", 523, 659, 0.22, 0.06, 0.09);
    }

    hurt() {
      this._tone("sawtooth", 180, 62, 0.28, 0.11);
      this._noise(0.22, 600, 0.11);
    }

    shieldBreak() {
      this._tone("triangle", 820, 260, 0.24, 0.085);
      this._noise(0.18, 2200, 0.07);
    }

    gameOver() {
      this._tone("triangle", 330, 247, 0.22, 0.08, 0);
      this._tone("triangle", 247, 175, 0.28, 0.08, 0.16);
      this._tone("sawtooth", 165, 65, 0.45, 0.08, 0.34);
    }
  }

  const sfx = new SoundEngine();

  function loadBestScore() {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Ignore storage errors (e.g., restricted local file mode)
    }
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function distSq(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    return dx * dx + dy * dy;
  }

  function angleDiff(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (stars.length === 0) initBackground();
    player.x = clamp(player.x, player.radius + 8, width - player.radius - 8);
    player.y = clamp(player.y, player.radius + 8, height - player.radius - 8);
  }

  function initBackground() {
    stars.length = 0;
    const count = clamp(Math.floor((width * height) / 8500), 90, 220);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(0.6, 2.1),
        layer: Math.random() < 0.65 ? 0.35 : Math.random() < 0.8 ? 0.7 : 1.15,
        twinkle: rand(0, Math.PI * 2),
        color: Math.random() < 0.14 ? "#ffe4a3" : Math.random() < 0.2 ? "#a8f6ff" : "#dce8ff",
      });
    }

    nebulaOrbs.length = 0;
    nebulaOrbs.push(
      { rx: 0.2, ry: 0.28, r: 340, color: "rgba(78, 242, 255, 0.055)", speed: 0.18, phase: 0.4 },
      { rx: 0.82, ry: 0.65, r: 390, color: "rgba(182, 123, 255, 0.065)", speed: 0.14, phase: 1.9 },
      { rx: 0.52, ry: 0.88, r: 310, color: "rgba(255, 94, 126, 0.045)", speed: 0.12, phase: 3.1 }
    );
  }

  function showWaveBanner(num, subtitle) {
    waveBannerTitleEl.textContent = `WAVE ${num}`;
    waveBannerSubEl.textContent = subtitle;
    waveBannerEl.classList.remove("hidden");
    // Restart CSS keyframe animation cleanly
    waveBannerEl.style.animation = "none";
    void waveBannerEl.offsetWidth;
    waveBannerEl.style.animation = "";
  }

  function startWave(num) {
    wave = num;
    waveRemainingToSpawn = 5 + num * 3;
    waveSpawnTimer = 0.5;
    waveIntermission = 0;
    const subtitles = [
      "HOSTILES INBOUND",
      "FORMATIONS TIGHTENING",
      "LANCERS DETECTED",
      "SECTOR ESCALATION",
      "OVERDRIVE SWARM",
    ];
    const sub = num === 1 ? subtitles[0] : num === 2 ? subtitles[1] : num === 3 ? subtitles[2] : subtitles[Math.min(subtitles.length - 1, Math.floor(num / 2))];
    showWaveBanner(num, sub);
    if (num > 1) sfx.wave();
    updateHud();
  }

  function resetGame() {
    score = 0;
    wave = 1;
    kills = 0;
    combo = 1;
    maxCombo = 1;
    comboTimer = 0;
    hitstop = 0;
    shakeMag = 0;
    flashAlpha = 0;

    bullets.length = 0;
    enemies.length = 0;
    particles.length = 0;
    popups.length = 0;
    powerups.length = 0;
    shockwaves.length = 0;
    afterimages.length = 0;

    player.x = width * 0.5;
    player.y = height * 0.52;
    player.vx = 0;
    player.vy = 0;
    player.angle = -Math.PI / 2;
    player.hp = player.maxHp;
    player.shield = false;
    player.invulnTimer = 1.1;
    player.fireCooldown = 0;
    player.dashCooldown = 0;
    player.dashActiveTimer = 0;
    player.spreadTimer = 0;
    player.overchargeTimer = 0;
    player.recoil = 0;

    keys.clear();
    pointer.down = false;

    startWave(1);
    updateHud();
  }

  function startGame() {
    sfx.unlock();
    resetGame();
    gameState = STATE.PLAYING;
    overlayStartEl.classList.add("hidden");
    overlayPauseEl.classList.add("hidden");
    overlayGameOverEl.classList.add("hidden");
    hudEl.classList.remove("hidden");
    hudBottomEl.classList.remove("hidden");
    syncAutoFireBtn();
    updateHud();
  }

  function togglePause() {
    if (gameState === STATE.PLAYING) {
      gameState = STATE.PAUSED;
      overlayPauseEl.classList.remove("hidden");
    } else if (gameState === STATE.PAUSED) {
      gameState = STATE.PLAYING;
      overlayPauseEl.classList.add("hidden");
      lastTime = performance.now();
    }
  }

  function triggerGameOver() {
    gameState = STATE.GAMEOVER;
    sfx.gameOver();
    hudEl.classList.add("hidden");
    hudBottomEl.classList.add("hidden");
    waveBannerEl.classList.add("hidden");

    const isNewBest = score > bestScore;
    if (isNewBest) {
      bestScore = score;
      saveBestScore(bestScore);
    }

    finalScoreEl.textContent = score.toLocaleString();
    finalBestEl.textContent = bestScore.toLocaleString();
    finalWaveEl.textContent = String(wave);
    finalKillsEl.textContent = String(kills);
    finalComboEl.textContent = `x${maxCombo}`;
    newBestPillEl.classList.toggle("hidden", !isNewBest);
    startBestValueEl.textContent = bestScore.toLocaleString();
    bestValueEl.textContent = bestScore.toLocaleString();

    overlayGameOverEl.classList.remove("hidden");
  }

  function toggleMute() {
    muted = !muted;
    btnMute.setAttribute("aria-pressed", String(muted));
    iconSoundOn.classList.toggle("hidden", muted);
    iconSoundOff.classList.toggle("hidden", muted);
    if (!muted) sfx.unlock();
  }

  function syncAutoFireBtn() {
    btnAutoFire.setAttribute("aria-pressed", String(autoFire));
  }

  function toggleAutoFire() {
    autoFire = !autoFire;
    syncAutoFireBtn();
  }

  function addShake(amount) {
    shakeMag = Math.min(20, Math.max(shakeMag, amount));
  }

  function addFlash(color, alpha = 0.2) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function spawnParticles(x, y, color, count, speedMin, speedMax, sizeMin = 1.8, sizeMax = 4.2, lifeMax = 0.55) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = rand(speedMin, speedMax);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: rand(sizeMin, sizeMax),
        color,
        life: rand(0.22, lifeMax),
        maxLife: lifeMax,
        drag: rand(0.92, 0.965),
      });
    }
  }

  function spawnPopup(x, y, text, color = "#ffcf5c", size = 14) {
    popups.push({
      x,
      y,
      text,
      color,
      size,
      life: 0.85,
      maxLife: 0.85,
      vy: -54,
    });
  }

  function spawnShockwave(x, y, maxRadius, color, widthPx = 4) {
    shockwaves.push({
      x,
      y,
      r: 8,
      maxR: maxRadius,
      color,
      lineWidth: widthPx,
      life: 0.45,
      maxLife: 0.45,
    });
  }

  function spawnEnemy(forcedType = null, pos = null) {
    let x = 0;
    let y = 0;
    if (pos) {
      x = pos.x;
      y = pos.y;
    } else {
      const edge = Math.floor(Math.random() * 4);
      const margin = 44;
      if (edge === 0) {
        x = rand(margin, width - margin);
        y = -margin;
      } else if (edge === 1) {
        x = width + margin;
        y = rand(margin, height - margin);
      } else if (edge === 2) {
        x = rand(margin, width - margin);
        y = height + margin;
      } else {
        x = -margin;
        y = rand(margin, height - margin);
      }
    }

    let type = forcedType;
    if (!type) {
      const roll = Math.random();
      if (wave >= 3 && roll < Math.min(0.28, 0.14 + wave * 0.02)) {
        type = "lancer";
      } else if (wave >= 2 && roll < Math.min(0.56, 0.34 + wave * 0.025)) {
        type = "splitter";
      } else {
        type = "drifter";
      }
    }

    const waveScale = 1 + (wave - 1) * 0.07;

    if (type === "drifter") {
      enemies.push({
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: 0,
        radius: 17,
        hp: 1 + Math.floor(wave / 6),
        maxHp: 1 + Math.floor(wave / 6),
        speed: rand(105, 138) * waveScale,
        score: 100,
        color: "#ffcf5c",
        glow: "rgba(255, 207, 92, 0.55)",
        wobble: rand(0, Math.PI * 2),
        hitFlash: 0,
      });
    } else if (type === "splitter") {
      enemies.push({
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: rand(0, Math.PI * 2),
        radius: 24,
        hp: 3 + Math.floor(wave / 5),
        maxHp: 3 + Math.floor(wave / 5),
        speed: rand(72, 92) * waveScale,
        score: 220,
        color: "#ff5e7e",
        glow: "rgba(255, 94, 126, 0.55)",
        spin: rand(-1.6, 1.6),
        hitFlash: 0,
      });
    } else if (type === "spark") {
      const a = Math.random() * Math.PI * 2;
      enemies.push({
        type,
        x,
        y,
        vx: Math.cos(a) * 160,
        vy: Math.sin(a) * 160,
        angle: a,
        radius: 11,
        hp: 1,
        maxHp: 1,
        speed: rand(168, 205) * waveScale,
        score: 75,
        color: "#ff9bb0",
        glow: "rgba(255, 155, 176, 0.55)",
        hitFlash: 0,
      });
    } else if (type === "lancer") {
      enemies.push({
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        angle: Math.atan2(player.y - y, player.x - x),
        radius: 16,
        hp: 2 + Math.floor(wave / 5),
        maxHp: 2 + Math.floor(wave / 5),
        speed: 96 * waveScale,
        dashSpeed: 540 * Math.min(1.35, waveScale),
        score: 260,
        color: "#b67bff",
        glow: "rgba(182, 123, 255, 0.65)",
        phase: "approach", // approach -> charge -> dash -> recover
        phaseTimer: rand(0.9, 1.6),
        aimAngle: 0,
        hitFlash: 0,
      });
    }
  }

  function maybeDropPowerup(x, y, chance = 0.14) {
    if (Math.random() > chance) return;
    const pool = ["spread", "overcharge", "nova"];
    if (!player.shield && Math.random() < 0.45) pool.push("shield");
    const kind = pool[Math.floor(Math.random() * pool.length)];
    powerups.push({
      kind,
      x,
      y,
      r: 14,
      bob: rand(0, Math.PI * 2),
      life: 11,
    });
  }

  function triggerDash() {
    if (gameState !== STATE.PLAYING) return;
    if (player.dashCooldown > 0 || player.dashActiveTimer > 0) return;

    let dx = 0;
    let dy = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;

    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.angle);
      dy = Math.sin(player.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    player.dashDirX = dx;
    player.dashDirY = dy;
    player.dashActiveTimer = 0.19;
    player.dashCooldown = player.dashCooldownMax;
    player.invulnTimer = Math.max(player.invulnTimer, 0.28);

    sfx.dash();
    addShake(4);
    spawnParticles(player.x, player.y, "#4ef2ff", 14, 70, 220, 2, 4, 0.38);
  }

  function fireBullets() {
    const overcharged = player.overchargeTimer > 0;
    const spread = player.spreadTimer > 0;
    const baseAngle = player.angle;
    const speed = overcharged ? 980 : 820;
    const offset = 18;
    const angles = spread ? [baseAngle - 0.16, baseAngle, baseAngle + 0.16] : [baseAngle];

    for (const a of angles) {
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      bullets.push({
        x: player.x + cos * offset,
        y: player.y + sin * offset,
        vx: cos * speed,
        vy: sin * speed,
        angle: a,
        r: overcharged ? 5 : 4,
        damage: overcharged ? 2 : 1,
        life: 1.1,
        color: overcharged ? "#ffcf5c" : "#4ef2ff",
      });
    }

    player.recoil = 5;
    player.fireCooldown = overcharged ? 0.085 : 0.145;
    sfx.shoot(overcharged);
  }

  function findNearestEnemyAngle() {
    if (enemies.length === 0) return null;
    let best = null;
    let bestD = Infinity;
    for (const e of enemies) {
      const d = distSq(player.x, player.y, e.x, e.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best ? Math.atan2(best.y - player.y, best.x - player.x) : null;
  }

  function damageEnemy(enemy, amount, hitX, hitY) {
    enemy.hp -= amount;
    enemy.hitFlash = 0.09;
    spawnParticles(hitX, hitY, enemy.color, 4, 50, 150, 1.5, 3, 0.25);

    if (enemy.hp > 0) {
      sfx.hit();
      return false;
    }

    // Enemy destroyed
    kills += 1;
    comboTimer = COMBO_DURATION;
    const gained = enemy.score * combo;
    score += gained;
    if (combo < 8) combo += 1;
    if (combo > maxCombo) maxCombo = combo;

    comboBadgeEl.classList.remove("pulse");
    void comboBadgeEl.offsetWidth;
    comboBadgeEl.classList.add("pulse");

    const sizeFactor = enemy.type === "splitter" ? 1.5 : enemy.type === "lancer" ? 1.2 : enemy.type === "spark" ? 0.65 : 1;
    sfx.explode(sizeFactor);
    addShake(enemy.type === "splitter" ? 9 : enemy.type === "lancer" ? 7 : 4.5);
    if (enemy.type === "splitter") hitstop = 0.032;

    spawnParticles(enemy.x, enemy.y, enemy.color, Math.round(14 * sizeFactor), 65, 290, 2, 4.8, 0.65);
    spawnShockwave(enemy.x, enemy.y, enemy.radius * 2.8, enemy.color, 2.8);
    spawnPopup(enemy.x, enemy.y - 6, `+${gained}`, combo >= 5 ? "#ffcf5c" : "#eef5ff", combo >= 5 ? 16 : 13);

    if (enemy.type === "splitter") {
      for (let i = 0; i < 2; i++) {
        spawnEnemy("spark", {
          x: enemy.x + rand(-10, 10),
          y: enemy.y + rand(-10, 10),
        });
      }
      maybeDropPowerup(enemy.x, enemy.y, 0.24);
    } else if (enemy.type === "lancer") {
      maybeDropPowerup(enemy.x, enemy.y, 0.22);
    } else if (enemy.type === "drifter") {
      maybeDropPowerup(enemy.x, enemy.y, 0.11);
    }

    return true;
  }

  function applyPowerup(kind) {
    sfx.pickup();
    if (kind === "spread") {
      player.spreadTimer = 9;
      spawnPopup(player.x, player.y - 26, "TRIPLE BEAM", "#4ef2ff", 15);
      addFlash("#4ef2ff", 0.14);
    } else if (kind === "overcharge") {
      player.overchargeTimer = 8;
      spawnPopup(player.x, player.y - 26, "OVERCHARGE", "#ffcf5c", 15);
      addFlash("#ffcf5c", 0.15);
    } else if (kind === "shield") {
      player.shield = true;
      spawnPopup(player.x, player.y - 26, "SHIELD ONLINE", "#4dffb8", 15);
      addFlash("#4dffb8", 0.14);
    } else if (kind === "nova") {
      sfx.nova();
      addShake(14);
      addFlash("#ffcf5c", 0.26);
      spawnShockwave(player.x, player.y, Math.max(width, height) * 0.55, "#ffcf5c", 6);
      spawnPopup(player.x, player.y - 26, "SOLAR NOVA!", "#ffcf5c", 17);
      const novaR2 = 390 * 390;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (distSq(player.x, player.y, e.x, e.y) <= novaR2) {
          if (damageEnemy(e, 99, e.x, e.y)) {
            enemies.splice(i, 1);
          }
        }
      }
    }
    updateHud();
  }

  function damagePlayer() {
    if (player.invulnTimer > 0) return;

    if (player.shield) {
      player.shield = false;
      player.invulnTimer = 1.3;
      sfx.shieldBreak();
      addShake(9);
      addFlash("#4ef2ff", 0.26);
      spawnShockwave(player.x, player.y, 130, "#4ef2ff", 4);
      spawnParticles(player.x, player.y, "#4ef2ff", 20, 80, 270, 2, 4.5, 0.55);
      updateHud();
      return;
    }

    player.hp -= 1;
    player.invulnTimer = 1.5;
    combo = 1;
    comboTimer = 0;
    hitstop = 0.06;
    addShake(15);
    addFlash("#ff5e7e", 0.3);
    sfx.hurt();
    spawnShockwave(player.x, player.y, 160, "#ff5e7e", 5);
    spawnParticles(player.x, player.y, "#ff5e7e", 26, 90, 320, 2.2, 5, 0.65);

    // Push nearby enemies back softly so player never gets stun-trapped
    for (const e of enemies) {
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 200) {
        e.x += (dx / d) * (210 - d) * 0.7;
        e.y += (dy / d) * (210 - d) * 0.7;
      }
    }

    updateHud();
    if (player.hp <= 0) {
      triggerGameOver();
    }
  }

  let lastLivesKey = "";
  let lastPowerupKey = "";
  let lastScoreRendered = -1;
  let lastBestRendered = -1;
  let lastWaveRendered = -1;

  function updateHud() {
    if (score !== lastScoreRendered) {
      lastScoreRendered = score;
      scoreValueEl.textContent = score.toLocaleString();
    }
    const displayBest = Math.max(bestScore, score);
    if (displayBest !== lastBestRendered) {
      lastBestRendered = displayBest;
      bestValueEl.textContent = displayBest.toLocaleString();
    }
    if (wave !== lastWaveRendered) {
      lastWaveRendered = wave;
      waveValueEl.textContent = String(wave);
    }

    if (combo > 1) {
      comboBadgeEl.classList.remove("hidden");
      comboTextEl.textContent = `x${combo}`;
      comboFillEl.style.transform = `scaleX(${clamp(comboTimer / COMBO_DURATION, 0, 1)})`;
    } else {
      comboBadgeEl.classList.add("hidden");
    }

    // Lives pips (only rebuild when state changes so CSS transitions play)
    const livesKey = `${player.hp}:${player.shield ? 1 : 0}`;
    if (livesKey !== lastLivesKey) {
      lastLivesKey = livesKey;
      livesPipsEl.innerHTML = "";
      for (let i = 0; i < player.maxHp; i++) {
        const pip = document.createElement("span");
        pip.className = "life-pip" + (i >= player.hp ? " lost" : "");
        livesPipsEl.appendChild(pip);
      }
      if (player.shield) {
        const sPip = document.createElement("span");
        sPip.className = "life-pip shield";
        livesPipsEl.appendChild(sPip);
      }
    }

    // Dash meter
    const dashReady = clamp(1 - player.dashCooldown / player.dashCooldownMax, 0, 1);
    dashFillEl.style.width = `${dashReady * 100}%`;

    // Powerup strip (only rebuild when displayed tenth-seconds change)
    const spText = player.spreadTimer > 0 ? player.spreadTimer.toFixed(1) : "";
    const ocText = player.overchargeTimer > 0 ? player.overchargeTimer.toFixed(1) : "";
    const powerupKey = `${spText}|${ocText}`;
    if (powerupKey !== lastPowerupKey) {
      lastPowerupKey = powerupKey;
      powerupStripEl.innerHTML = "";
      if (spText) {
        const pill = document.createElement("div");
        pill.className = "powerup-pill spread";
        pill.textContent = `TRIPLE ${spText}s`;
        powerupStripEl.appendChild(pill);
      }
      if (ocText) {
        const pill = document.createElement("div");
        pill.className = "powerup-pill overcharge";
        pill.textContent = `OVERCHARGE ${ocText}s`;
        powerupStripEl.appendChild(pill);
      }
    }
  }

  function updateBackground(dt) {
    const pxOffset = (player.x - width * 0.5) * 0.015;
    const pyOffset = (player.y - height * 0.5) * 0.015;
    for (const s of stars) {
      s.twinkle += dt * (1.2 + s.layer);
      s.y += dt * (10 * s.layer);
      if (s.y > height + 4) {
        s.y = -4;
        s.x = Math.random() * width;
      }
      s.drawX = s.x - pxOffset * s.layer;
      s.drawY = s.y - pyOffset * s.layer;
    }
  }

  function updateAttract(dt) {
    elapsed += dt;
    updateBackground(dt);
    // Gentle orbiting demo ship on the start screen
    const cx = width * 0.5;
    const cy = height * 0.5;
    const t = elapsed * 0.45;
    const tx = cx + Math.cos(t) * Math.min(260, width * 0.3);
    const ty = cy + Math.sin(t * 1.6) * Math.min(130, height * 0.22);
    player.angle = Math.atan2(ty - player.y, tx - player.x);
    player.x += (tx - player.x) * Math.min(1, dt * 3);
    player.y += (ty - player.y) * Math.min(1, dt * 3);
    player.thrusterPhase += dt * 18;
    if (Math.random() < 0.4) {
      particles.push({
        x: player.x - Math.cos(player.angle) * 18,
        y: player.y - Math.sin(player.angle) * 18,
        vx: -Math.cos(player.angle) * rand(40, 100) + rand(-18, 18),
        vy: -Math.sin(player.angle) * rand(40, 100) + rand(-18, 18),
        r: rand(1.4, 3),
        color: "#4ef2ff",
        life: 0.36,
        maxLife: 0.36,
        drag: 0.94,
      });
    }
    updateEffects(dt);
  }

  function updateEffects(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const p = 1 - s.life / s.maxLife;
      s.r = s.maxR * (1 - Math.pow(1 - p, 3));
    }

    for (let i = afterimages.length - 1; i >= 0; i--) {
      const a = afterimages[i];
      a.life -= dt;
      if (a.life <= 0) afterimages.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= Math.pow(0.95, dt * 60);
    }

    if (shakeMag > 0) {
      shakeX = rand(-shakeMag, shakeMag);
      shakeY = rand(-shakeMag, shakeMag);
      shakeMag = Math.max(0, shakeMag - dt * 36);
    } else {
      shakeX = 0;
      shakeY = 0;
    }

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 1.1);
    }
  }

  function updateGame(dt) {
    elapsed += dt;
    updateBackground(dt);

    // Hitstop freeze frame for juicy impacts
    if (hitstop > 0) {
      hitstop -= dt;
      updateEffects(dt * 0.3);
      return;
    }

    // Timers
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (player.spreadTimer > 0) player.spreadTimer = Math.max(0, player.spreadTimer - dt);
    if (player.overchargeTimer > 0) player.overchargeTimer = Math.max(0, player.overchargeTimer - dt);
    if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 28);
    player.thrusterPhase += dt * 24;

    if (combo > 1) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        comboTimer = 0;
      }
    }

    // Player movement
    if (player.dashActiveTimer > 0) {
      player.dashActiveTimer -= dt;
      const dashSpeed = 860;
      player.vx = player.dashDirX * dashSpeed;
      player.vy = player.dashDirY * dashSpeed;
      afterimages.push({
        x: player.x,
        y: player.y,
        angle: player.angle,
        life: 0.22,
        maxLife: 0.22,
      });
    } else {
      let ix = 0;
      let iy = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;

      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
        const accel = 2250;
        player.vx += ix * accel * dt;
        player.vy += iy * accel * dt;
      } else if (pointer.touchId !== null) {
        const dx = pointer.x - player.x;
        const dy = pointer.y - player.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) {
          player.vx += (dx / d) * 1900 * dt;
          player.vy += (dy / d) * 1900 * dt;
        }
      }

      const damping = Math.pow(0.0014, dt);
      player.vx *= damping;
      player.vy *= damping;

      const maxSpeed = 420;
      const spd = Math.hypot(player.vx, player.vy);
      if (spd > maxSpeed) {
        player.vx = (player.vx / spd) * maxSpeed;
        player.vy = (player.vy / spd) * maxSpeed;
      }
    }

    player.x = clamp(player.x + player.vx * dt, player.radius + 10, width - player.radius - 10);
    player.y = clamp(player.y + player.vy * dt, player.radius + 10, height - player.radius - 10);

    // Thruster exhaust
    if (Math.hypot(player.vx, player.vy) > 60 && Math.random() < 0.72) {
      particles.push({
        x: player.x - Math.cos(player.angle) * 17,
        y: player.y - Math.sin(player.angle) * 17,
        vx: -Math.cos(player.angle) * rand(60, 140) + rand(-25, 25),
        vy: -Math.sin(player.angle) * rand(60, 140) + rand(-25, 25),
        r: rand(1.4, 3.2),
        color: player.dashActiveTimer > 0 ? "#ffffff" : player.overchargeTimer > 0 ? "#ffcf5c" : "#4ef2ff",
        life: 0.24,
        maxLife: 0.24,
        drag: 0.92,
      });
    }

    // Aiming
    let targetAngle = player.angle;
    if (pointer.moved && pointer.touchId === null) {
      targetAngle = Math.atan2(pointer.y - player.y, pointer.x - player.x);
    } else {
      const autoAngle = findNearestEnemyAngle();
      if (autoAngle !== null) {
        targetAngle = autoAngle;
      } else if (Math.hypot(player.vx, player.vy) > 40) {
        targetAngle = Math.atan2(player.vy, player.vx);
      }
    }
    player.angle += angleDiff(player.angle, targetAngle) * Math.min(1, dt * 20);

    // Shooting
    const wantsFire = autoFire || pointer.down || keys.has("Space");
    if (wantsFire && player.fireCooldown <= 0) {
      fireBullets();
    }

    // Wave spawning
    if (waveRemainingToSpawn > 0) {
      waveSpawnTimer -= dt;
      if (waveSpawnTimer <= 0) {
        spawnEnemy();
        waveRemainingToSpawn -= 1;
        const baseInterval = Math.max(0.32, 1.15 - wave * 0.085);
        waveSpawnTimer = rand(baseInterval * 0.72, baseInterval * 1.18);
      }
    } else if (enemies.length === 0) {
      if (waveIntermission === 0) {
        waveIntermission = 1.5;
        const waveBonus = 250 * wave;
        score += waveBonus;
        spawnPopup(width * 0.5, height * 0.36, `WAVE CLEAR +${waveBonus}`, "#4dffb8", 20);
      } else {
        waveIntermission -= dt;
        if (waveIntermission <= 0) {
          startWave(wave + 1);
        }
      }
    }

    // Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.x < -30 || b.x > width + 30 || b.y < -30 || b.y > height + 30) {
        bullets.splice(i, 1);
        continue;
      }

      let hit = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        const hitR = e.radius + b.r + 2;
        if (distSq(b.x, b.y, e.x, e.y) <= hitR * hitR) {
          if (damageEnemy(e, b.damage, b.x, b.y)) {
            enemies.splice(j, 1);
          }
          hit = true;
          break;
        }
      }
      if (hit) bullets.splice(i, 1);
    }

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;

      if (e.type === "drifter") {
        e.wobble += dt * 3.2;
        const perpX = -ny;
        const perpY = nx;
        const waveAmt = Math.sin(e.wobble) * 0.48;
        e.vx = (nx + perpX * waveAmt) * e.speed;
        e.vy = (ny + perpY * waveAmt) * e.speed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle = Math.atan2(e.vy, e.vx);
      } else if (e.type === "splitter") {
        e.vx = nx * e.speed;
        e.vy = ny * e.speed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle += e.spin * dt;
      } else if (e.type === "spark") {
        e.vx += (nx * e.speed - e.vx) * Math.min(1, dt * 3.5);
        e.vy += (ny * e.speed - e.vy) * Math.min(1, dt * 3.5);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle = Math.atan2(e.vy, e.vx);
      } else if (e.type === "lancer") {
        e.phaseTimer -= dt;
        if (e.phase === "approach") {
          e.vx = nx * e.speed;
          e.vy = ny * e.speed;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.angle = Math.atan2(ny, nx);
          if (e.phaseTimer <= 0 && d < 520) {
            e.phase = "charge";
            e.phaseTimer = 0.68;
            e.aimAngle = Math.atan2(ny, nx);
          }
        } else if (e.phase === "charge") {
          // Track subtly for first half of charge, then lock
          if (e.phaseTimer > 0.28) {
            e.aimAngle += angleDiff(e.aimAngle, Math.atan2(ny, nx)) * Math.min(1, dt * 6);
          }
          e.angle = e.aimAngle;
          if (e.phaseTimer <= 0) {
            e.phase = "dash";
            e.phaseTimer = 0.5;
            e.vx = Math.cos(e.aimAngle) * e.dashSpeed;
            e.vy = Math.sin(e.aimAngle) * e.dashSpeed;
          }
        } else if (e.phase === "dash") {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          if (Math.random() < 0.85) {
            particles.push({
              x: e.x,
              y: e.y,
              vx: -e.vx * 0.1 + rand(-25, 25),
              vy: -e.vy * 0.1 + rand(-25, 25),
              r: rand(2, 3.8),
              color: "#b67bff",
              life: 0.22,
              maxLife: 0.22,
              drag: 0.9,
            });
          }
          if (e.phaseTimer <= 0) {
            e.phase = "approach";
            e.phaseTimer = rand(1.1, 1.9);
          }
        }
      }

      // Soft separation between enemies so they don't stack into a single blob
      for (let k = i - 1; k >= 0; k--) {
        const o = enemies[k];
        const sx = e.x - o.x;
        const sy = e.y - o.y;
        const minDist = e.radius + o.radius + 4;
        const d2 = sx * sx + sy * sy;
        if (d2 > 0.01 && d2 < minDist * minDist) {
          const dist = Math.sqrt(d2);
          const push = (minDist - dist) * 0.35;
          const px = (sx / dist) * push;
          const py = (sy / dist) * push;
          e.x += px;
          e.y += py;
          o.x -= px;
          o.y -= py;
        }
      }

      // Player collision
      const colR = player.radius + e.radius - 4;
      if (distSq(player.x, player.y, e.x, e.y) <= colR * colR) {
        if (player.dashActiveTimer > 0) {
          // Dashing slices harmlessly through enemies with a spark burst
          spawnParticles(e.x, e.y, "#4ef2ff", 6, 40, 140, 1.5, 3, 0.24);
        } else {
          damagePlayer();
          if (gameState !== STATE.PLAYING) return;
        }
      }
    }

    // Powerups
    for (let i = powerups.length - 1; i >= 0; i--) {
      const pu = powerups[i];
      pu.bob += dt * 4.2;
      pu.life -= dt;
      if (pu.life <= 0) {
        powerups.splice(i, 1);
        continue;
      }

      // Subtle magnetic pull when player gets close
      const dx = player.x - pu.x;
      const dy = player.y - pu.y;
      const d = Math.hypot(dx, dy);
      if (d < 130 && d > 1) {
        pu.x += (dx / d) * 210 * dt;
        pu.y += (dy / d) * 210 * dt;
      }
      if (d <= player.radius + pu.r + 6) {
        applyPowerup(pu.kind);
        powerups.splice(i, 1);
      }
    }

    updateEffects(dt);
    updateHud();
  }

  function renderBackground() {
    ctx.clearRect(0, 0, width, height);

    // Subtle cosmic grid
    ctx.save();
    ctx.strokeStyle = "rgba(110, 168, 255, 0.045)";
    ctx.lineWidth = 1;
    const grid = 64;
    const ox = -((player.x - width * 0.5) * 0.06) % grid;
    const oy = -((player.y - height * 0.5) * 0.06) % grid;
    ctx.beginPath();
    for (let x = ox - grid; x < width + grid; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = oy - grid; y < height + grid; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.restore();

    // Soft nebula blooms
    for (const orb of nebulaOrbs) {
      const cx = width * orb.rx + Math.sin(elapsed * orb.speed + orb.phase) * 35;
      const cy = height * orb.ry + Math.cos(elapsed * orb.speed * 0.9 + orb.phase) * 26;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, orb.r);
      grad.addColorStop(0, orb.color);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax starfield
    for (const s of stars) {
      const alpha = 0.45 + 0.45 * Math.sin(s.twinkle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.drawX ?? s.x, s.drawY ?? s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function renderPlayer(x, y, angle, alpha = 1, ghost = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;

    if (!ghost) {
      // Thruster flame
      const speedRatio = clamp(Math.hypot(player.vx, player.vy) / 420, 0.25, 1.3);
      const flameLen = (14 + Math.sin(player.thrusterPhase) * 5) * speedRatio;
      ctx.fillStyle = player.dashActiveTimer > 0 ? "#ffffff" : player.overchargeTimer > 0 ? "#ffcf5c" : "#4ef2ff";
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.lineTo(-12 - flameLen, 0);
      ctx.lineTo(-12, 5);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 18;
      ctx.shadowColor = player.overchargeTimer > 0 ? "#ffcf5c" : "#4ef2ff";
    }

    const rShift = ghost ? 0 : -player.recoil;
    ctx.translate(rShift, 0);

    // Hull wings
    ctx.fillStyle = ghost ? "#4ef2ff" : "#11213d";
    ctx.strokeStyle = ghost ? "#4ef2ff" : player.overchargeTimer > 0 ? "#ffcf5c" : "#4ef2ff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-11, -14);
    ctx.lineTo(-6, -4);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-6, 4);
    ctx.lineTo(-11, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit core
    if (!ghost) {
      ctx.fillStyle = "#eef5ff";
      ctx.beginPath();
      ctx.ellipse(2, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Shield bubble
    if (!ghost && player.shield) {
      ctx.save();
      ctx.translate(x, y);
      const pulse = 1 + Math.sin(elapsed * 5.5) * 0.06;
      ctx.strokeStyle = "rgba(77, 255, 184, 0.85)";
      ctx.fillStyle = "rgba(77, 255, 184, 0.1)";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 16;
      ctx.shadowColor = "#4dffb8";
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderEnemies() {
    for (const e of enemies) {
      // Lancer telegraph laser line
      if (e.type === "lancer" && e.phase === "charge") {
        ctx.save();
        ctx.strokeStyle = "rgba(182, 123, 255, 0.72)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(e.aimAngle) * 520, e.y + Math.sin(e.aimAngle) * 520);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);

      const fill = e.hitFlash > 0 ? "#ffffff" : "rgba(18, 20, 38, 0.88)";
      ctx.fillStyle = fill;
      ctx.strokeStyle = e.hitFlash > 0 ? "#ffffff" : e.color;
      ctx.lineWidth = 2.4;
      ctx.shadowBlur = 16;
      ctx.shadowColor = e.color;

      if (e.type === "drifter") {
        const r = e.radius;
        ctx.beginPath();
        ctx.moveTo(r + 3, 0);
        ctx.lineTo(0, r * 0.78);
        ctx.lineTo(-r, 0);
        ctx.lineTo(0, -r * 0.78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (e.type === "splitter") {
        const r = e.radius;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Inner glowing core
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.type === "spark") {
        const r = e.radius;
        ctx.beginPath();
        ctx.moveTo(r + 2, 0);
        ctx.lineTo(-r * 0.8, -r * 0.7);
        ctx.lineTo(-r * 0.8, r * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (e.type === "lancer") {
        const r = e.radius;
        ctx.beginPath();
        ctx.moveTo(r + 8, 0);
        ctx.lineTo(-r, -r * 0.75);
        ctx.lineTo(-r * 0.45, 0);
        ctx.lineTo(-r, r * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function renderPowerups() {
    for (const pu of powerups) {
      const yOff = Math.sin(pu.bob) * 4;
      const color =
        pu.kind === "spread"
          ? "#4ef2ff"
          : pu.kind === "overcharge"
          ? "#ffcf5c"
          : pu.kind === "shield"
          ? "#4dffb8"
          : "#ff5e7e";

      const blink = pu.life < 2.5 ? 0.55 + 0.45 * Math.sin(elapsed * 22) : 1;

      ctx.save();
      ctx.translate(pu.x, pu.y + yOff);
      ctx.globalAlpha = blink;
      ctx.shadowBlur = 18;
      ctx.shadowColor = color;
      ctx.strokeStyle = color;
      ctx.fillStyle = "rgba(12, 18, 34, 0.88)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, pu.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.shadowBlur = 0;
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const glyph = pu.kind === "spread" ? "III" : pu.kind === "overcharge" ? "⚡" : pu.kind === "shield" ? "S" : "✦";
      ctx.fillText(glyph, 0, 0.5);
      ctx.restore();
    }
  }

  function renderBullets() {
    for (const b of bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.shadowBlur = 12;
      ctx.shadowColor = b.color;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-10, -b.r * 0.55, 18, b.r * 1.1, 3);
      ctx.fill();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(-14, -b.r * 0.4, 12, b.r * 0.8, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderEffects() {
    // Shockwaves
    for (const s of shockwaves) {
      const alpha = clamp(s.life / s.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth * alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Score popups
    for (const pop of popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${pop.size}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = pop.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // Screen flash
    if (flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    ctx.translate(shakeX, shakeY);
    renderBackground();

    // Afterimages
    for (const a of afterimages) {
      renderPlayer(a.x, a.y, a.angle, (a.life / a.maxLife) * 0.35, true);
    }

    renderPowerups();
    renderBullets();
    renderEnemies();

    // Player (blink during invulnerability)
    if (gameState !== STATE.GAMEOVER) {
      const blink = player.invulnTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;
      renderPlayer(player.x, player.y, player.angle, blink ? 0.38 : 1, false);
    }

    renderEffects();
    ctx.restore();
  }

  function loop(now) {
    if (!lastTime) lastTime = now;
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (gameState === STATE.PLAYING) {
      updateGame(dt);
    } else if (gameState === STATE.MENU || gameState === STATE.GAMEOVER) {
      updateAttract(dt);
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener("resize", resize);

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "KeyP" || e.code === "Escape") {
      if (gameState === STATE.PLAYING || gameState === STATE.PAUSED) {
        togglePause();
      }
      return;
    }

    if (e.code === "KeyM") {
      toggleMute();
      return;
    }

    if (e.code === "KeyF") {
      toggleAutoFire();
      return;
    }

    if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) {
      triggerDash();
    }

    if (gameState === STATE.GAMEOVER && (e.code === "Enter" || e.code === "Space")) {
      startGame();
      return;
    }

    if (gameState === STATE.MENU && e.code === "Enter") {
      startGame();
      return;
    }

    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    pointer.down = false;
  });

  canvas.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.moved = true;
  });

  canvas.addEventListener("mousedown", (e) => {
    sfx.unlock();
    if (e.button === 0) {
      pointer.down = true;
    } else if (e.button === 2) {
      triggerDash();
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) pointer.down = false;
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Touch support
  canvas.addEventListener(
    "touchstart",
    (e) => {
      sfx.unlock();
      if (e.touches.length > 0 && pointer.touchId === null) {
        const t = e.touches[0];
        pointer.touchId = t.identifier;
        pointer.x = t.clientX;
        pointer.y = t.clientY;
        pointer.down = true;
      }
    },
    { passive: true }
  );

  canvas.addEventListener(
    "touchmove",
    (e) => {
      for (const t of e.touches) {
        if (t.identifier === pointer.touchId) {
          pointer.x = t.clientX;
          pointer.y = t.clientY;
        }
      }
    },
    { passive: true }
  );

  canvas.addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === pointer.touchId) {
        pointer.touchId = null;
        pointer.down = false;
      }
    }
  });

  // Buttons
  btnStart.addEventListener("click", startGame);
  btnRestart.addEventListener("click", startGame);
  btnRestartPause.addEventListener("click", startGame);
  btnResume.addEventListener("click", togglePause);
  btnPause.addEventListener("click", togglePause);
  btnMute.addEventListener("click", toggleMute);
  btnAutoFire.addEventListener("click", toggleAutoFire);

  // Initialize
  resize();
  startBestValueEl.textContent = bestScore.toLocaleString();
  bestValueEl.textContent = bestScore.toLocaleString();
  syncAutoFireBtn();
  rafId = requestAnimationFrame(loop);
})();
