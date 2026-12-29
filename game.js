(() => {
  "use strict";

  const canvas = document.getElementById("scene-canvas");
  const ctx = canvas.getContext("2d");

  // UI refs
  const windSlider = document.getElementById("wind-slider");
  const windLabelVal = document.getElementById("wind-label-val");
  const heatSlider = document.getElementById("heat-slider");
  const heatLabelVal = document.getElementById("heat-label-val");
  const btnCoolStep = document.getElementById("btn-cool-step");
  const btnHeatStep = document.getElementById("btn-heat-step");
  const btnThermalRate = document.getElementById("btn-thermal-rate");
  const btnMenu = document.getElementById("btn-menu");
  const metricDiff = document.getElementById("metric-diff");
  const metricWind = document.getElementById("metric-wind");
  const metricHeat = document.getElementById("metric-heat");
  const metricBend = document.getElementById("metric-bend");
  const metricRpm = document.getElementById("metric-rpm");
  const metricLevel = document.getElementById("metric-level");
  const metricLatches = document.getElementById("metric-latches");
  const metricPower = document.getElementById("metric-power");

  const barWind = document.getElementById("bar-wind");
  const barStrips = document.getElementById("bar-strips");
  const barGears = document.getElementById("bar-gears");
  const barWater = document.getElementById("bar-water");
  const barOut = document.getElementById("bar-out");
  const valWindW = document.getElementById("val-wind-w");
  const valStripsW = document.getElementById("val-strips-w");
  const valGearsW = document.getElementById("val-gears-w");
  const valWaterJ = document.getElementById("val-water-j");
  const valOutW = document.getElementById("val-out-w");

  const btnGust = document.getElementById("btn-gust");
  const btnClutch = document.getElementById("btn-clutch");
  const btnDir = document.getElementById("btn-dir");
  const btnValve = document.getElementById("btn-valve");
  const btnFlow = document.getElementById("btn-flow");
  const btnLabels = document.getElementById("btn-labels");
  const btnBimetal = document.getElementById("btn-bimetal");
  const btnReset = document.getElementById("btn-reset");

  const bimetalPanel = document.getElementById("bimetal-panel");
  const bimetalCanvas = document.getElementById("bimetal-canvas");
  const bmCtx = bimetalCanvas ? bimetalCanvas.getContext("2d") : null;
  const btnCloseBimetal = document.getElementById("btn-close-bimetal");
  const btnTempCold = document.getElementById("btn-temp-cold");
  const btnTempRoom = document.getElementById("btn-temp-room");
  const btnTempHot = document.getElementById("btn-temp-hot");
  const bmDtEl = document.getElementById("bm-dt");
  const bmDaEl = document.getElementById("bm-da");
  const bmAngleEl = document.getElementById("bm-angle");
  const bmExplainEl = document.getElementById("bm-explain");
  const stripAngleSlider = document.getElementById("strip-angle-slider");
  const stripAngleVal = document.getElementById("strip-angle-val");
  const stripLenSlider = document.getElementById("strip-len-slider");
  const stripLenVal = document.getElementById("strip-len-val");
  const bmStrengthVal = document.getElementById("bm-strength-val");
  const bmStrengthFill = document.getElementById("bm-strength-fill");
  const bmDeflectVal = document.getElementById("bm-deflect-val");
  const bmStrengthTier = document.getElementById("bm-strength-tier");
  const btnResetLatches = document.getElementById("btn-reset-latches");
  const tutorialCard = document.getElementById("tutorial-card");
  const tutStepBadge = document.getElementById("tut-step-badge");
  const tutTitle = document.getElementById("tut-title");
  const tutDesc = document.getElementById("tut-desc");
  const tutProgress = document.getElementById("tut-progress");
  const btnTutSkip = document.getElementById("btn-tut-skip");
  const challengeCard = document.getElementById("challenge-card");
  const chScoreBadge = document.getElementById("ch-score-badge");
  const chObj1 = document.getElementById("ch-obj-1");
  const chObj2 = document.getElementById("ch-obj-2");
  const chObj3 = document.getElementById("ch-obj-3");
  const victoryOverlay = document.getElementById("victory-overlay");
  const vicLatches = document.getElementById("vic-latches");
  const vicPower = document.getElementById("vic-power");
  const vicRpm = document.getElementById("vic-rpm");
  const vicWater = document.getElementById("vic-water");
  const btnVicContinue = document.getElementById("btn-vic-continue");
  const btnVicMenu = document.getElementById("btn-vic-menu");
  const failureOverlay = document.getElementById("failure-overlay");
  const failureTitle = document.getElementById("failure-title");
  const failReason = document.getElementById("fail-reason");
  const btnFailRestart = document.getElementById("btn-fail-restart");
  const btnFailMenu = document.getElementById("btn-fail-menu");
  const metalBtns = Array.from(document.querySelectorAll(".metal-btn"));
  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const iconSoundOff = document.getElementById("icon-sound-off");
  const iconPause = document.getElementById("icon-pause");
  const iconPlay = document.getElementById("icon-play");

  const inspCard = document.getElementById("inspector-card");
  const inspStage = document.getElementById("insp-stage");
  const inspTitle = document.getElementById("insp-title");
  const inspDesc = document.getElementById("insp-desc");
  const inspFormula = document.getElementById("insp-formula");
  const inspStat1Label = document.getElementById("insp-stat-1-label");
  const inspStat1Val = document.getElementById("insp-stat-1-val");
  const inspStat2Label = document.getElementById("insp-stat-2-label");
  const inspStat2Val = document.getElementById("insp-stat-2-val");
  const inspFact = document.getElementById("insp-fact");
  const btnCloseInsp = document.getElementById("btn-close-insp");

  const startOverlay = document.getElementById("start-overlay");
  const btnPlayStart = document.getElementById("btn-play-start");
  const diffGoalLine = document.getElementById("diff-goal-line");
  const diffCards = Array.from(document.querySelectorAll(".diff-card"));

  // Logical stage size (keeps full sculpture harmoniously framed on any screen)
  const STAGE_W = 1280;
  const STAGE_H = 720;
  const FLOOR_Y = 588;

  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;
  let stageScale = 1;
  let stageX = 0;
  let stageY = 0;

  // Simulation state
  let menuOpen = true;
  let paused = false;
  let showFlow = true;
  let showLabels = true;
  let valveOpen = true;
  let valveAmount = 1.0; // 0 (closed) to 1 (wide open), driven by Spillway Lever or V key
  let gearClutch = 1.0; // 0.6 (Low), 1.0 (Std), 1.5 (Boost)
  let gustPull = 0; // 0..1 spring-loaded pull lever animation
  let activeLever = null; // id of currently dragged canvas lever
  let hoveredLever = null;
  let muted = true; // Starts muted cleanly; user clicks speaker to hear wind/chimes/water
  let windMode = 0; // 0: Auto, 1: L->R, 2: R->L
  const WIND_MODES = ["Auto", "L → R", "R → L"];

  // Difficulty settings
  const DIFFICULTIES = {
    tutorial: {
      name: "Tutorial",
      pumpMul: 1.25,
      drainMul: 0.7,
      gustAmp: 0.4,
      baseWind: 7.5,
      goalHtml: "Goal: Complete the <strong>4-step Guided Lab</strong> (Heating, Bending, Crank &amp; Latch).",
    },
    easy: {
      name: "Easy",
      pumpMul: 1.25,
      drainMul: 0.72,
      gustAmp: 0.8,
      baseWind: 9.5,
      goalHtml: "Goal: Explore energy conversion smoothly and aim for <strong>80+ W</strong> steady output.",
    },
    medium: {
      name: "Medium",
      pumpMul: 1.0,
      drainMul: 1.0,
      gustAmp: 1.4,
      baseWind: 8.5,
      goalHtml: "Goal: Balance wind &amp; spillway flow to sustain <strong>100+ W</strong> output power.",
    },
    hard: {
      name: "Hard",
      pumpMul: 0.85,
      drainMul: 1.35,
      gustAmp: 2.8,
      baseWind: 10.5,
      goalHtml: "Goal: Tame storm gusts, keep the tank above 25%, and hit <strong>140+ W</strong> output!",
    },
    challenge: {
      name: "Challenge",
      pumpMul: 0.8,
      drainMul: 1.45,
      gustAmp: 3.4,
      baseWind: 9.5,
      goalHtml: "Goal: Master <strong>2 metal pairs</strong>, <strong>tight temp bands</strong>, rising tide &amp; <strong>L2+L3 latches</strong>!",
    },
  };
  let difficulty = "medium";
  let tutorialActive = false;
  let tutorialStep = 0; // 0: Heat, 1: Bend, 2: Crank, 3: Latch, 4: Done
  let challengeActive = false;
  let chDone1 = false;
  let chDone2 = false;
  let chDone3 = false;
  let levelCompleted = false;
  let levelFailed = false;
  let overheatTimer = 0;
  let stallTimer = 0;
  let floodedControlAttempts = 0;

  function triggerFailure(titleHtml, reasonText) {
    if (levelFailed || levelCompleted) return;
    levelFailed = true;
    paused = true;
    if (failureTitle) failureTitle.innerHTML = titleHtml;
    if (failReason) failReason.textContent = reasonText;
    if (failureOverlay) failureOverlay.classList.remove("hidden");
  }

  function checkFailureConditions(dt) {
    if (levelFailed || levelCompleted || menuOpen || paused) return;

    // 1. Overheating: sustained >= 112°C for 4.5s
    if (heatTemp >= 112) {
      overheatTimer += dt;
      if (overheatTimer >= 4.5) {
        triggerFailure(
          "Thermal <span>Overheat!</span>",
          "The metallic strips stayed above 112°C for too long and warped from thermal overload."
        );
        return;
      }
    } else {
      overheatTimer = Math.max(0, overheatTimer - dt * 2);
    }

    // 2. Prolonged Stalling: crank stalled continuously for 6.0s
    if (crankStalled) {
      stallTimer += dt;
      if (stallTimer >= 6.0) {
        triggerFailure(
          "Crank <span>Stalled!</span>",
          "Prolonged calm stalled the flywheel crank for too long. Use a Gust or bend the strips to keep it spinning!"
        );
        return;
      }
    } else {
      stallTimer = Math.max(0, stallTimer - dt * 2);
    }
  }

  function checkLevelCompletion() {
    if (levelCompleted || menuOpen || paused) return;
    const allLatched = LATCHES.every((l) => l.latched);
    const sculptureRunning = !crankStalled && powerOutW >= 40 && upperLevel >= 0.25;
    const challengeReady = !challengeActive || (chDone1 && chDone2 && chDone3);
    if (allLatched && sculptureRunning && challengeReady) {
      levelCompleted = true;
      audio.chime(1.35);
      if (vicLatches) vicLatches.textContent = LATCHES.map((l) => l.id.toUpperCase()).join(" ");
      if (vicPower) vicPower.textContent = `${powerOutW} W`;
      if (vicRpm) vicRpm.textContent = `${Math.round(Math.abs((gearOmega * (24 / 16) * 60) / (Math.PI * 2)))} RPM`;
      if (vicWater) vicWater.textContent = `${Math.round(upperLevel * 100)}%`;
      if (victoryOverlay) victoryOverlay.classList.remove("hidden");
    }
  }

  function updateChallenge() {
    if (!challengeActive || !challengeCard) return;
    const bm = computeBimetalPhysics();
    const absDeg = Math.abs(bm.bendDeg);
    if (!chDone1 && selectedPairKey === "brass-steel" && heatTemp >= 48 && heatTemp <= 56 && absDeg >= 8 && absDeg <= 12) {
      chDone1 = true;
      audio.chime(1.1);
    }
    if (!chDone2 && selectedPairKey === "al-invar" && heatTemp >= 82 && heatTemp <= 92 && absDeg >= 52 && absDeg <= 64) {
      chDone2 = true;
      audio.chime(1.1);
    }
    if (!chDone3 && LATCHES[1].latched && LATCHES[2].latched && upperLevel >= 0.4 && Math.abs(crankMomentum) >= 12) {
      chDone3 = true;
      audio.chime(1.25);
    }
    if (chObj1) chObj1.classList.toggle("done", chDone1);
    if (chObj2) chObj2.classList.toggle("done", chDone2);
    if (chObj3) chObj3.classList.toggle("done", chDone3);
    const count = (chDone1 ? 1 : 0) + (chDone2 ? 1 : 0) + (chDone3 ? 1 : 0);
    if (chScoreBadge) chScoreBadge.textContent = count === 3 ? "3 / 3 ★" : `${count} / 3`;
  }

  const TUTORIAL_STEPS = [
    {
      badge: "STEP 1 OF 4 • HEATING",
      title: "1. Heat the Metallic Strip",
      desc: "Raise temperature to 60°C+ using + Heat, the Temp slider, or W / ↑.",
      check: () => heatTemp >= 60,
      progress: () => `Temp: ${Math.round(heatTemp)}°C / 60°C`,
    },
    {
      badge: "STEP 2 OF 4 • BENDING",
      title: "2. Bend the Strip",
      desc: "Drag the tower strips with your mouse or press ← / → (or watch heat bend Brass/Steel ≥ 14°).",
      check: () => Math.abs(computeBimetalPhysics().bendDeg) >= 14 || Math.abs(manualBend) >= 0.25,
      progress: () => `Bend: ${Math.abs(Math.round(computeBimetalPhysics().bendDeg))}° (Manual: ${Math.round(Math.abs(manualBend) * 100)}%)`,
    },
    {
      badge: "STEP 3 OF 4 • CRANK",
      title: "3. Spin the Flywheel Crank",
      desc: "Increase Wind Speed (10+ m/s) or press G for a Gust to overcome friction and spin the crank!",
      check: () => !crankStalled && Math.abs(crankMomentum) >= 5,
      progress: () => (crankStalled ? "Crank: STALLED — needs wind/gust!" : `Momentum: ${Math.abs(crankMomentum).toFixed(1)} / 5.0 kg·m²/s`),
    },
    {
      badge: "STEP 4 OF 4 • LATCHES",
      title: "4. Activate a Circuit Latch",
      desc: "Combine Heat ≥ 60°C and Bend ≥ 14° to snap L2 Pump Latch closed!",
      check: () => LATCHES[1].latched,
      progress: () => (LATCHES[1].latched ? "L2 Pump: LATCHED!" : `L2 Pump: OPEN (Need ≥60°C & ≥14°)`),
    },
    {
      badge: "TUTORIAL COMPLETE!",
      title: "Great Job, Engineer!",
      desc: "You mastered heating, bending, crank momentum, and circuit latches. Keep exploring or switch levels in the top menu!",
      check: () => false,
      progress: () => "All 4 steps mastered ✓",
    },
  ];

  function updateTutorial() {
    if (!tutorialActive || !tutorialCard) return;
    const step = TUTORIAL_STEPS[tutorialStep];
    if (!step) return;
    if (tutorialStep < 4 && step.check()) {
      tutorialStep += 1;
      audio.chime(1.1);
    }
    const cur = TUTORIAL_STEPS[tutorialStep];
    tutStepBadge.textContent = cur.badge;
    tutTitle.textContent = cur.title;
    tutDesc.textContent = cur.desc;
    tutProgress.textContent = cur.progress();
  }

  let baseWindSpeed = 8.5; // m/s slider value
  let gustBoost = 0;
  let windSpeed = 8.5; // effective magnitude m/s
  let windDir = 1; // +1 right, -1 left
  let weatherState = "BREEZE"; // "CALM" | "BREEZE" | "GUST"
  let weatherTimer = 5.5; // seconds until next wind shift in Auto mode
  let weatherTargetMul = 1.0;
  let weatherCurrentMul = 1.0;
  let heatTemp = 35; // °C (0..120, reference T0 = 25°C) — thermal expansion curls bimetallic strips!
  let displayedTemp = 35; // smoothly animated gauge column
  let thermalRateMul = 1; // adjustable ramp multiplier: 1x / 2x / 4x
  let activeThermalHold = 0; // -1 cooling button held, +1 heating button held, 0 idle
  let thermalTrend = "HOLD"; // "HEATING" | "COOLING" | "HOLD"
  let prevHeatTemp = 35;
  let stripMountAngleDeg = 0; // -60° to +60° adjustable mounting orientation
  let stripFreeLenPct = 100; // 40% to 100% exposed free length outside the clamp
  const REF_TEMP = 25;
  const frostParticles = [];
  let showBimetalLab = true;
  let selectedPairKey = "brass-steel";

  // Real linear thermal expansion coefficients α (×10⁻⁶ / °C)
  const METAL_PAIRS = {
    "brass-steel": {
      aName: "Brass",
      aAlpha: 19.0,
      aColor: "#e8b343",
      aRim: "#a87414",
      bName: "Steel",
      bAlpha: 12.0,
      bColor: "#7e95a8",
      bRim: "#445869",
    },
    "al-invar": {
      aName: "Aluminum",
      aAlpha: 23.0,
      aColor: "#cddce8",
      aRim: "#7d93a6",
      bName: "Invar",
      bAlpha: 1.2,
      bColor: "#506478",
      bRim: "#293947",
    },
    "cu-ni": {
      aName: "Copper",
      aAlpha: 16.5,
      aColor: "#dd7d4c",
      aRim: "#964620",
      bName: "Nickel",
      bAlpha: 13.0,
      bColor: "#9fb0b8",
      bRim: "#5c6f78",
    },
    "steel-steel": {
      aName: "Steel",
      aAlpha: 12.0,
      aColor: "#8ea4b5",
      aRim: "#4a6173",
      bName: "Steel",
      bAlpha: 12.0,
      bColor: "#6e8699",
      bRim: "#394e5f",
    },
    "invar-brass": {
      aName: "Invar",
      aAlpha: 1.2,
      aColor: "#506478",
      aRim: "#293947",
      bName: "Brass",
      bAlpha: 19.0,
      bColor: "#e8b343",
      bRim: "#a87414",
    },
  };

  // Precomputed atomic lattice positions for the zoomed Bimetallic Lab
  const LAB_ATOMS = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 10; col++) {
      LAB_ATOMS.push({ row, u: (col + 0.5) / 10, phase: Math.random() * Math.PI * 2 });
    }
  }

  function computeBimetalPhysics() {
    const pair = METAL_PAIRS[selectedPairKey] || METAL_PAIRS["brass-steel"];
    const dT = heatTemp - REF_TEMP; // can be negative (cooling) or positive (heating)!
    const dAlpha = pair.aAlpha - pair.bAlpha; // ×10⁻⁶ / °C
    const lenRatio = clamp(stripFreeLenPct / 100, 0.4, 1.0); // L_free / L_max
    const mountRad = (stripMountAngleDeg * Math.PI) / 180;
    // Curvature κ ∝ Δα * ΔT; total bend angle θ = κ * L_free!
    const baseBendRad = (dAlpha * dT) / 1380;
    const bendRad = clamp(baseBendRad * lenRatio, -1.65, 1.65);
    const bendDeg = (bendRad * 180) / Math.PI;
    // Unbonded fractional expansion (for side-by-side comparison bars, magnified visually)
    const expA = pair.aAlpha * dT * 1e-6; // real strain ΔL/L0
    const expB = pair.bAlpha * dT * 1e-6;
    // Tip deflection δ ∝ κ * L² (quadratic growth with free length!)
    const windCatch = Math.abs(Math.cos(mountRad)); // max wind force when facing wind squarely
    const thermalDeflectMm = Math.abs(baseBendRad) * 18 * (lenRatio * lenRatio);
    const windDeflectMm = (windSpeed / 20) * 6.5 * windCatch * (lenRatio * lenRatio);
    const manualDeflectMm = Math.abs(manualBend) * 12 * lenRatio;
    const deflectMm = thermalDeflectMm + windDeflectMm + manualDeflectMm;
    // Bending strength / torque (mN·m): combines differential expansion force, wind catch & stiffness (1/L)
    const stiffness = 1 / Math.max(0.45, lenRatio);
    const torqueMnM =
      Math.abs(dAlpha * dT) * 0.018 * (0.65 + 0.35 * stiffness) +
      (windSpeed / 20) * 14 * windCatch * lenRatio +
      Math.abs(manualBend) * 18 * stiffness;
    const strengthPct = clamp((torqueMnM / 68) * 100, 0, 100);
    return { pair, dT, dAlpha, lenRatio, mountRad, bendRad, bendDeg, expA, expB, windCatch, deflectMm, torqueMnM, strengthPct };
  }
  let manualBend = 0; // -1..+1 direct mouse/keyboard bending of metallic strips
  let bendVelocity = 0;
  let smoothedBendRad = 0; // smoothly interpolated thermal bend angle
  let bendingStrips = false;
  const heldKeys = new Set();
  let elapsed = 0;
  let lastTime = 0;

  // Mechanical kinematics & true flywheel rotational momentum (τ = I·α)
  let rotorAngle = 0;
  let mainGearAngle = 0;
  let beltPhase = 0;
  let flowPhase = 0;
  let turbineAngle = 0;
  let turbineOmega = 0;
  let gearOmega = 0; // rad/s of main 24T gear (now driven by flywheel inertia!)
  let crankMomentum = 0; // angular momentum L = I·ω (kg·m²/s)
  let crankKE = 0; // rotational kinetic energy ½·I·ω² (J)
  let crankTrend = "STEADY"; // "GAINING" | "LOSING" | "STEADY" | "STALLED"
  let crankStalled = false;
  let prevGearSpeed = 0;
  const CRANK_INERTIA = 3.6; // weighted brass flywheel moment of inertia (I)
  const crankTrail = []; // recent crank handle angles for speed trail arc
  let anemometerAngle = 0;
  let sunburstAngle = 0;
  let escapementAngle = 0;

  // Water reservoirs (0..1 normalized fill)
  let upperLevel = 0.46;
  let lowerLevel = 0.62;
  let pumpFlowLpm = 0;
  let cascadeFlowLpm = 0;
  let upperSlosh = 0;
  let upperSloshVel = 0;
  let lowerSlosh = 0;
  let lowerSloshVel = 0;

  // Periodic 10-second rising tide that submerges the lower control levers
  const TIDE_PERIOD = 10.0;
  let tideTimer = 0;
  let tideSurfaceY = STAGE_H + 30; // starts below the console
  let leversSubmerged = false;

  // Power metrics
  let powerWindW = 0;
  let powerStripsW = 0;
  let powerGearsW = 0;
  let energyStoredJ = 0;
  let powerOutW = 0;

  // Interactive hover/selection
  let hoveredPart = null;
  let selectedPart = null;

  // Scene coordinates for mechanical precision
  const TOWER_X = 215;
  const ROTOR_Y = 232;

  const GEARS = [
    { id: "g1", x: 430, y: 412, teeth: 24, radius: 66, ratio: 1, color: "#e8a838", rim: "#b57414", hub: "#334d63", label: "24T Brass" },
    { id: "g2", x: 525, y: 373, teeth: 12, radius: 33, ratio: -2, color: "#d87344", rim: "#97431f", hub: "#334d63", label: "12T Copper" },
    { id: "g3", x: 604, y: 436, teeth: 28, radius: 74, ratio: 24 / 28, color: "#19a1ad", rim: "#0c6d78", hub: "#243b4a", label: "28T Teal" },
    { id: "g4", x: 720, y: 428, teeth: 16, radius: 44, ratio: -24 / 16, color: "#8fa8bc", rim: "#5b7488", hub: "#2a3e50", label: "16T Steel" },
  ];

  // Crank on Gear 4 drives Pump Piston vertically
  const CRANK_RADIUS = 22;
  const PUMP_X = 805;
  const PUMP_TOP_Y = 305;
  const PUMP_BOT_Y = 448;

  const UPPER_TANK = { x: 878, y: 184, w: 188, h: 158, capacityL: 120 };
  const LOWER_TANK = { x: 780, y: 478, w: 404, h: 108, capacityL: 240 };
  const TURBINE = { x: 1112, y: 412, r: 58, paddles: 8 };

  // Interactive on-canvas control console mounted on the architectural floor deck
  const CONSOLE_BOX = { x: 100, y: 604, w: 1080, h: 94 };
  const LEVERS = [
    {
      id: "wind",
      label: "WIND",
      sub: "Z / X • 0–20 m/s",
      color: "#1e9be6",
      dark: "#0d6ca8",
      x: 162,
      y: 650,
      w: 156,
      kind: "horizontal",
      getNorm: () => clamp(baseWindSpeed / 20, 0, 1),
      setNorm: (t) => {
        setWindSpeed(Math.round(clamp(t, 0, 1) * 40) / 2);
      },
      readout: () => `${baseWindSpeed.toFixed(1)} m/s`,
    },
    {
      id: "heat",
      label: "TEMP",
      sub: "W / S • 0–120°C",
      color: "#e75c54",
      dark: "#a4332d",
      x: 360,
      y: 650,
      w: 156,
      kind: "horizontal",
      getNorm: () => clamp(heatTemp / 120, 0, 1),
      setNorm: (t) => {
        setHeatTemp(Math.round(clamp(t, 0, 1) * 120));
      },
      readout: () => `${Math.round(heatTemp)}°C`,
    },
    {
      id: "clutch",
      label: "CLUTCH",
      sub: "C • GEAR RATIO",
      color: "#e58e26",
      dark: "#a45d0d",
      x: 558,
      y: 650,
      w: 156,
      kind: "horizontal",
      getNorm: () => (gearClutch <= 0.75 ? 0 : gearClutch >= 1.25 ? 1 : 0.5),
      setNorm: (t) => {
        gearClutch = t < 0.33 ? 0.6 : t > 0.66 ? 1.5 : 1.0;
        syncClutchBtn();
      },
      readout: () => (gearClutch < 0.8 ? "0.6× LOW" : gearClutch > 1.2 ? "1.5× BOOST" : "1.0× STD"),
    },
    {
      id: "valve",
      label: "SPILLWAY",
      sub: "V • FLOW VALVE",
      color: "#0e9aa7",
      dark: "#08636c",
      x: 756,
      y: 650,
      w: 156,
      kind: "horizontal",
      getNorm: () => valveAmount,
      setNorm: (t) => {
        valveAmount = clamp(t, 0, 1);
        valveOpen = valveAmount > 0.05;
        syncToggleBtn(btnValve, valveOpen, `Spillway: ${valveOpen ? `${Math.round(valveAmount * 100)}%` : "Closed"}`);
      },
      readout: () => (valveAmount <= 0.05 ? "CLOSED" : `${Math.round(valveAmount * 100)}% OPEN`),
    },
    {
      id: "gust",
      label: "GUST",
      sub: "G • PULL & SNAP",
      color: "#9b59b6",
      dark: "#65307c",
      x: 954,
      y: 650,
      w: 156,
      kind: "pull",
      getNorm: () => gustPull,
      setNorm: (t) => {
        gustPull = clamp(t, 0, 1);
      },
      readout: () => (gustPull > 0.2 ? "CHARGING!" : "RELEASE"),
    },
  ];

  // Thermal rising shimmer particles emitted when heat > 40°C
  const heatWaves = [];

  // Bimetallic thermostat circuit latches (activate & STAY latched once Temp + Bend thresholds are met!)
  const LATCHES = [
    {
      id: "l1",
      label: "L1 COOL",
      color: "#1e9be6",
      x: 318,
      y: 462,
      wireEnd: { x: TOWER_X + 18, y: 386 },
      check: (T, absDeg) => T <= 15 && absDeg >= 4,
      latched: false,
      flash: 0,
      rowEl: document.getElementById("latch-row-l1"),
      stateEl: document.getElementById("latch-state-l1"),
      reqText: "≤15° & ≥4°",
    },
    {
      id: "l2",
      label: "L2 PUMP",
      color: "#e58e26",
      x: 318,
      y: 502,
      wireEnd: { x: 430, y: 412 },
      check: (T, absDeg) => T >= 60 && absDeg >= 14,
      latched: false,
      flash: 0,
      rowEl: document.getElementById("latch-row-l2"),
      stateEl: document.getElementById("latch-state-l2"),
      reqText: "≥60° & ≥14°",
    },
    {
      id: "l3",
      label: "L3 VALVE",
      color: "#e75c54",
      x: 318,
      y: 542,
      wireEnd: { x: UPPER_TANK.x, y: UPPER_TANK.y + 114 },
      check: (T, absDeg) => T >= 95 && absDeg >= 30,
      latched: false,
      flash: 0,
      rowEl: document.getElementById("latch-row-l3"),
      stateEl: document.getElementById("latch-state-l3"),
      reqText: "≥95° & ≥30°",
    },
  ];
  const latchSparks = [];

  function syncLatchUI() {
    for (const l of LATCHES) {
      if (l.rowEl) l.rowEl.classList.toggle("active", l.latched);
      if (l.stateEl) l.stateEl.textContent = l.latched ? "LATCHED" : "OPEN";
    }
  }

  function resetLatches() {
    for (const l of LATCHES) {
      l.latched = false;
      l.flash = 0;
    }
    syncLatchUI();
  }

  function spawnLatchSparks(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = rand(45, 130);
      latchSparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        r: rand(2, 3.8),
        life: 0.48,
        maxLife: 0.48,
      });
    }
  }

  // Hit zones for interactive education
  const PARTS = [
    { id: "strips", x: 118, y: 125, w: 196, h: 455, anchor: { x: 215, y: 205 }, label: "Metallic Wind Strips", stage: "STAGE 1 • CAPTURE", color: "#1e9be6" },
    { id: "gears", x: 356, y: 318, w: 416, h: 204, anchor: { x: 604, y: 334 }, label: "Gear Train (24:12:28:16)", stage: "STAGE 2 • TORQUE", color: "#d16838" },
    { id: "pump", x: 760, y: 268, w: 92, h: 218, anchor: { x: 805, y: 280 }, label: "Piston Pump", stage: "STAGE 3 • LIFTING", color: "#0e9aa7" },
    { id: "upperTank", x: 872, y: 178, w: 200, h: 170, anchor: { x: 972, y: 168 }, label: "Upper Water Tank", stage: "STAGE 4 • STORAGE", color: "#0e9aa7" },
    { id: "turbine", x: 1050, y: 342, w: 132, h: 140, anchor: { x: 1126, y: 330 }, label: "Hydro Turbine", stage: "STAGE 5 • OUTPUT", color: "#19a974" },
    { id: "lowerTank", x: 774, y: 472, w: 416, h: 120, anchor: { x: 972, y: 578 }, label: "Lower Basin", stage: "CLOSED LOOP", color: "#19a974" },
  ];

  // Educational metadata for Inspector Card
  const PART_INFO = {
    strips: {
      stage: "STAGE 1 • WIND & THERMAL CAPTURE",
      badgeBg: "#dff4ff",
      badgeColor: "#0f7fc4",
      title: "Metallic Wind Strips",
      desc: "Flexible bimetallic steel, copper, and gold ribbons catch moving air and curl when heated! Drag directly on the strips or use ←/→ keys to bend them, and adjust Heat (↑/↓ or W/S) to see thermal expansion.",
      formula: "ΔL = α · L₀ · ΔT  |  P = ½ρAv³",
      stat1Label: "STRIP HEAT / BEND",
      stat1Fn: () => `${Math.round(heatTemp)}°C | ${Math.round(manualBend * 100)}%`,
      stat2Label: "STRIP POWER",
      stat2Fn: () => `${Math.round(powerStripsW)} W`,
      fact: "Fun fact: Bimetallic strips bond two metals with different expansion rates (α)—heating makes them curve dramatically without any motors!",
    },
    gears: {
      stage: "STAGE 2 • MECHANICAL TRANSMISSION",
      badgeBg: "#ffeede",
      badgeColor: "#b85424",
      title: "Compound Gear Train",
      desc: "Interlocking brass, copper, teal, and steel gears transfer spin from the wind tower to the pump, counter-rotating sunburst sculpture, and escapement wing. Every meshed pair reverses direction.",
      formula: "ω₂ = −ω₁ × (Teeth₁ / Teeth₂)",
      stat1Label: "24T / 12T / 28T / 16T",
      stat1Fn: () => {
        const rpm1 = Math.round(Math.abs((gearOmega * 60) / (Math.PI * 2)));
        const dir = gearOmega >= 0 ? "↻" : "↺";
        return `${dir}${rpm1} / ${rpm1 * 2} / ${Math.round(rpm1 * (24 / 28))} / ${Math.round(rpm1 * (24 / 16))} RPM`;
      },
      stat2Label: "GEAR POWER",
      stat2Fn: () => `${Math.round(powerGearsW)} W`,
      fact: "Fun fact: The 12T copper pinion also drives the vertical bevel shaft powering the counter-rotating kinetic sunburst above!",
    },
    pump: {
      stage: "STAGE 3 • CRANK & PISTON PUMP",
      badgeBg: "#def7f6",
      badgeColor: "#0b7c87",
      title: "Momentum Crank & Pump",
      desc: "A weighted flywheel crank gains angular momentum during strong wind and coasts on inertia when wind fades! Its eccentric pin converts circular spin into vertical piston strokes.",
      formula: "τ = I · α  |  E_rot = ½ · I · ω²",
      stat1Label: "MOMENTUM / KE",
      stat1Fn: () => `${Math.abs(crankMomentum).toFixed(1)} kg·m²/s | ${Math.round(crankKE)} J`,
      stat2Label: "TREND / FLOW",
      stat2Fn: () => `${crankTrend} • ${pumpFlowLpm.toFixed(1)} L/m`,
      fact: "Fun fact: A heavy flywheel smooths out gusty winds so the pump keeps lifting water steadily even between gusts!",
    },
    upperTank: {
      stage: "STAGE 4 • GRAVITATIONAL STORAGE",
      badgeBg: "#def7f6",
      badgeColor: "#0b7c87",
      title: "Upper Reservoir Tank",
      desc: "Just like a giant rechargeable water battery! Pumping water upward stores wind energy as gravitational potential energy until you open the spillway valve.",
      formula: "E_potential = m · g · h",
      stat1Label: "WATER VOLUME",
      stat1Fn: () => `${Math.round(upperLevel * UPPER_TANK.capacityL)} / ${UPPER_TANK.capacityL} L`,
      stat2Label: "STORED ENERGY",
      stat2Fn: () => `${Math.round(energyStoredJ)} J`,
      fact: "Fun fact: Pumped-hydro storage is how real-world power grids store extra wind & solar energy on calm days!",
    },
    turbine: {
      stage: "STAGE 5 • HYDRO RECOVERY",
      badgeBg: "#dcf8ec",
      badgeColor: "#148058",
      title: "Cascade & Hydro Turbine",
      desc: "Falling water from the spillway strikes curved paddles on the colorful waterwheel, turning stored height energy back into spinning mechanical energy and lighting the beacon.",
      formula: "P_out = η · ρ · g · Q · h",
      stat1Label: "WHEEL RPM",
      stat1Fn: () => `${Math.round((turbineOmega * 60) / (Math.PI * 2))} RPM`,
      stat2Label: "OUTPUT POWER",
      stat2Fn: () => `${Math.round(powerOutW)} W`,
      fact: "Fun fact: Try closing the Spillway Valve to store water high in the tank, then open it for a bright surge of power!",
    },
    lowerTank: {
      stage: "CLOSED-LOOP BASIN",
      badgeBg: "#dcf8ec",
      badgeColor: "#148058",
      title: "Lower Collection Basin",
      desc: "After turning the turbine paddles, water splashes safely into the wide lower basin. The piston pump recycles this same water over and over without wasting a drop.",
      formula: "V_total = V_upper + V_lower",
      stat1Label: "BASIN VOLUME",
      stat1Fn: () => `${Math.round(lowerLevel * LOWER_TANK.capacityL)} / ${LOWER_TANK.capacityL} L`,
      stat2Label: "SPILLWAY",
      stat2Fn: () => (valveOpen ? "Open" : "Closed"),
      fact: "Fun fact: Real kinetic water sculptures recycle their water in a closed loop so they can run continuously for years!",
    },
  };

  // Metallic strips array (7 artistic curving ribbons)
  const strips = [
    { baseAngle: -0.25, len: 132, w: 18, phase: 0.0, mat: "gold", freq: 2.3 },
    { baseAngle: 0.1, len: 152, w: 20, phase: 0.85, mat: "silver", freq: 2.0 },
    { baseAngle: 0.42, len: 122, w: 16, phase: 1.7, mat: "copper", freq: 2.6 },
    { baseAngle: -0.58, len: 118, w: 15, phase: 2.4, mat: "teal", freq: 2.8 },
    { baseAngle: 0.72, len: 108, w: 14, phase: 3.1, mat: "gold", freq: 2.5 },
    { baseAngle: -0.88, len: 104, w: 14, phase: 4.0, mat: "silver", freq: 2.2 },
    { baseAngle: 0.98, len: 92, w: 13, phase: 4.9, mat: "copper", freq: 2.9 },
  ];

  // Dynamic visual particles
  const clouds = [
    { x: 140, y: 88, s: 1.05, speed: 0.25 },
    { x: 520, y: 66, s: 0.82, speed: 0.18 },
    { x: 890, y: 102, s: 1.15, speed: 0.3 },
    { x: 1170, y: 64, s: 0.72, speed: 0.21 },
  ];
  const windStreaks = [];
  const waterDrops = [];
  const pipePulses = [];
  const upperBubbles = [];
  const lowerBubbles = [];
  const splashes = [];
  const garlandSpinners = [
    { x: 350, y: 160, r: 20, color: "#ff7675" },
    { x: 465, y: 138, r: 16, color: "#fdcb6e" },
    { x: 585, y: 152, r: 19, color: "#55efc4" },
    { x: 705, y: 136, r: 15, color: "#74b9ff" },
    { x: 805, y: 150, r: 17, color: "#a29bfe" },
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function initParticles() {
    windStreaks.length = 0;
    for (let i = 0; i < 34; i++) {
      windStreaks.push({
        x: Math.random() * STAGE_W,
        y: rand(55, FLOOR_Y - 40),
        len: rand(42, 118),
        speedMul: rand(0.75, 1.35),
        alpha: rand(0.18, 0.52),
        wave: rand(0, Math.PI * 2),
      });
    }

    upperBubbles.length = 0;
    for (let i = 0; i < 12; i++) {
      upperBubbles.push({
        x: rand(12, UPPER_TANK.w - 12),
        y: Math.random(),
        r: rand(2, 4.5),
        speed: rand(0.12, 0.28),
      });
    }

    lowerBubbles.length = 0;
    for (let i = 0; i < 16; i++) {
      lowerBubbles.push({
        x: rand(16, LOWER_TANK.w - 16),
        y: Math.random(),
        r: rand(2, 4.8),
        speed: rand(0.1, 0.24),
      });
    }

    pipePulses.length = 0;
    for (let i = 0; i < 10; i++) {
      pipePulses.push({ t: i / 10 });
    }
  }

  // Gentle procedural ambient sound engine
  class AmbientAudio {
    constructor() {
      this.ctx = null;
      this.windGain = null;
      this.windFilter = null;
      this.waterGain = null;
      this.lastChime = 0;
    }

    enable() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        // Reusable noise buffer
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.96 * b0 + white * 0.04;
          data[i] = b0 * 2.5;
        }

        // Wind bed
        const windSrc = this.ctx.createBufferSource();
        windSrc.buffer = buf;
        windSrc.loop = true;
        this.windFilter = this.ctx.createBiquadFilter();
        this.windFilter.type = "bandpass";
        this.windFilter.frequency.value = 320;
        this.windFilter.Q.value = 0.9;
        this.windGain = this.ctx.createGain();
        this.windGain.gain.value = 0;
        windSrc.connect(this.windFilter);
        this.windFilter.connect(this.windGain);
        this.windGain.connect(this.ctx.destination);
        windSrc.start();

        // Water trickle bed
        const waterSrc = this.ctx.createBufferSource();
        waterSrc.buffer = buf;
        waterSrc.loop = true;
        const waterFilter = this.ctx.createBiquadFilter();
        waterFilter.type = "bandpass";
        waterFilter.frequency.value = 1150;
        waterFilter.Q.value = 0.7;
        this.waterGain = this.ctx.createGain();
        this.waterGain.gain.value = 0;
        waterSrc.connect(waterFilter);
        waterFilter.connect(this.waterGain);
        this.waterGain.connect(this.ctx.destination);
        waterSrc.start();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    update(wSpeed, cascadeRatio) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const targetWind = muted || paused ? 0 : clamp(wSpeed / 22, 0.01, 0.14);
      const targetFreq = 210 + wSpeed * 32;
      this.windGain.gain.setTargetAtTime(targetWind, now, 0.15);
      this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.15);

      const targetWater = muted || paused ? 0 : clamp(cascadeRatio * 0.085, 0, 0.085);
      this.waterGain.gain.setTargetAtTime(targetWater, now, 0.15);
    }

    chime(strength = 1) {
      if (muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      if (now - this.lastChime < 0.14) return;
      this.lastChime = now;
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(Math.min(0.06, 0.035 * strength), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    }
  }

  const audio = new AmbientAudio();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve breathing room for top header and bottom dock, adapting gracefully to mobile
    const padX = viewW < 640 ? 8 : 24;
    const padTop = viewW < 640 ? 94 : 64;
    const padBottom = viewW < 640 ? 116 : 82;
    const usableW = Math.max(220, viewW - padX * 2);
    const usableH = Math.max(220, viewH - padTop - padBottom);
    stageScale = Math.min(usableW / STAGE_W, usableH / STAGE_H, 1.38);
    stageX = (viewW - STAGE_W * stageScale) * 0.5;
    stageY = padTop + (usableH - STAGE_H * stageScale) * 0.45;
  }

  function screenToStage(cx, cy) {
    return {
      x: (cx - stageX) / stageScale,
      y: (cy - stageY) / stageScale,
    };
  }

  function findPartAt(sx, sy) {
    for (let i = PARTS.length - 1; i >= 0; i--) {
      const p = PARTS[i];
      if (sx >= p.x && sx <= p.x + p.w && sy >= p.y && sy <= p.y + p.h) {
        return p.id;
      }
    }
    return null;
  }

  function findLeverAt(sx, sy) {
    for (const lv of LEVERS) {
      if (sx >= lv.x - 22 && sx <= lv.x + lv.w + 22 && sy >= lv.y - 36 && sy <= lv.y + 38) {
        return lv;
      }
    }
    return null;
  }

  function updateLeverFromPoint(lv, sx) {
    const t = clamp((sx - lv.x) / lv.w, 0, 1);
    lv.setNorm(t);
  }

  function openInspector(partId) {
    const info = PART_INFO[partId];
    if (!info) return;
    selectedPart = partId;
    inspStage.textContent = info.stage;
    inspStage.style.background = info.badgeBg;
    inspStage.style.color = info.badgeColor;
    inspTitle.textContent = info.title;
    inspDesc.textContent = info.desc;
    inspFormula.textContent = info.formula;
    inspStat1Label.textContent = info.stat1Label;
    inspStat2Label.textContent = info.stat2Label;
    inspFact.textContent = info.fact;
    inspCard.classList.remove("hidden");
    // Hide the Bimetallic Lab while reading a specific part card so panels never stack
    if (showBimetalLab) {
      showBimetalLab = false;
      bimetalPanel.classList.add("hidden");
      syncToggleBtn(btnBimetal, false);
    }
    updateInspectorLive();
  }

  function updateInspectorLive() {
    if (!selectedPart || inspCard.classList.contains("hidden")) return;
    const info = PART_INFO[selectedPart];
    inspStat1Val.textContent = info.stat1Fn();
    inspStat2Val.textContent = info.stat2Fn();
  }

  function update(dt) {
    elapsed += dt;

    // Gust decay & spring lever snap-back
    if (gustBoost > 0) {
      gustBoost = Math.max(0, gustBoost - dt * 2.8);
    }
    if (activeLever !== "gust" && gustPull > 0) {
      gustPull = Math.max(0, gustPull - dt * 5.2);
    }

    // Continuous keyboard controls for bending strips, adjusting heat, and wind speed
    if (!menuOpen) {
      const bendLeft = heldKeys.has("ArrowLeft") || heldKeys.has("BracketLeft");
      const bendRight = heldKeys.has("ArrowRight") || heldKeys.has("BracketRight");
      if (bendLeft || bendRight) {
        const dir = (bendRight ? 1 : 0) - (bendLeft ? 1 : 0);
        manualBend = clamp(manualBend + dir * dt * 2.4, -1, 1);
        bendVelocity = 0;
      } else if (!bendingStrips) {
        // Spring return back to neutral with subtle harmonic oscillation
        bendVelocity += (-manualBend * 28 - bendVelocity * 5.5) * dt;
        manualBend = clamp(manualBend + bendVelocity * dt, -1.15, 1.15);
        if (Math.abs(manualBend) < 0.005 && Math.abs(bendVelocity) < 0.01) {
          manualBend = 0;
          bendVelocity = 0;
        }
      }

      const rampSpeed = 30 * thermalRateMul;
      if (heldKeys.has("ArrowUp") || heldKeys.has("KeyW") || heldKeys.has("Equal") || activeThermalHold > 0) {
        setHeatTemp(heatTemp + dt * rampSpeed);
      }
      if (heldKeys.has("ArrowDown") || heldKeys.has("KeyS") || heldKeys.has("Minus") || activeThermalHold < 0) {
        setHeatTemp(heatTemp - dt * rampSpeed);
      }
      if (heldKeys.has("KeyZ")) setWindSpeed(baseWindSpeed - dt * 8);
      if (heldKeys.has("KeyX")) setWindSpeed(baseWindSpeed + dt * 8);
      if (heldKeys.has("KeyQ")) setStripMountAngle(stripMountAngleDeg - dt * 55);
      if (heldKeys.has("KeyA")) setStripMountAngle(stripMountAngleDeg + dt * 55);
      if (heldKeys.has("KeyJ")) setStripFreeLen(stripFreeLenPct - dt * 45);
      if (heldKeys.has("KeyK")) setStripFreeLen(stripFreeLenPct + dt * 45);
    }

    // Track live thermal status & animate visible thermometer liquid smoothly
    const tempDelta = heatTemp - prevHeatTemp;
    if (tempDelta > 0.08) thermalTrend = "HEATING";
    else if (tempDelta < -0.08) thermalTrend = "COOLING";
    else thermalTrend = "HOLD";
    prevHeatTemp = heatTemp;
    displayedTemp += (heatTemp - displayedTemp) * Math.min(1, dt * 8.5);
    heatLabelVal.textContent = `${Math.round(heatTemp)}°C • ${thermalTrend}`;

    // Emit rising warm thermal wave particles when heating, or frost crystals when cooling
    if (heatTemp < 23 && frostParticles.length < 24 && Math.random() < clamp((25 - heatTemp) / 25, 0.15, 0.9) * 0.45) {
      frostParticles.push({
        x: TOWER_X - 72 + rand(0, 144),
        y: FLOOR_Y - 40 - rand(0, 90),
        vx: windDir * windSpeed * 1.4 + rand(-12, 12),
        vy: rand(16, 38),
        r: rand(2, 4.5),
        life: 1.5,
        maxLife: 1.5,
      });
    }
    for (let i = frostParticles.length - 1; i >= 0; i--) {
      const fp = frostParticles[i];
      fp.life -= dt;
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      if (fp.life <= 0 || fp.y > FLOOR_Y - 24) frostParticles.splice(i, 1);
    }

    // Heat convection bonus (warm air rising accelerates rotor slightly; cooling settles it)
    const heatNorm = clamp(heatTemp / 120, 0, 1);
    const thermalUpdraft = clamp((heatTemp - REF_TEMP) / 95, 0, 1) * 2.4;

    // Emit rising warm thermal wave particles near the metallic strips tower
    if (heatTemp > 38 && heatWaves.length < 28 && Math.random() < clamp((heatTemp - 30) / 90, 0, 1) * 0.45) {
      heatWaves.push({
        x: TOWER_X - 75 + rand(0, 150),
        y: FLOOR_Y - 38,
        vy: rand(45, 95) * (0.6 + heatNorm * 0.8),
        r: rand(10, 22),
        life: 1.6,
        maxLife: 1.6,
        phase: rand(0, Math.PI * 2),
      });
    }
    for (let i = heatWaves.length - 1; i >= 0; i--) {
      const hw = heatWaves[i];
      hw.life -= dt;
      hw.y -= hw.vy * dt;
      hw.x += Math.sin(elapsed * 4 + hw.phase) * 18 * dt + windDir * windSpeed * 2 * dt;
      if (hw.life <= 0 || hw.y < 110) heatWaves.splice(i, 1);
    }

    // Wind calculation (plus changing gusts, calm periods, thermal updraft & manual strip impulse)
    const diffCfg = DIFFICULTIES[difficulty];
    if (windMode === 0) {
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        if (weatherState === "BREEZE") {
          // Alternate between strong gusts and calm lulls
          if (Math.random() < 0.48) {
            weatherState = "CALM";
            weatherTargetMul = 0.08; // drops wind down into a calm lull
            weatherTimer = rand(3.5, 5.5);
          } else {
            weatherState = "GUST";
            weatherTargetMul = 1.45 + diffCfg.gustAmp * 0.15;
            weatherTimer = rand(3.0, 4.8);
          }
        } else {
          weatherState = "BREEZE";
          weatherTargetMul = 1.0;
          weatherTimer = rand(4.5, 7.0);
        }
      }
      weatherCurrentMul += (weatherTargetMul - weatherCurrentMul) * Math.min(1, dt * 1.4);
      const wave = Math.sin(elapsed * 0.65) * diffCfg.gustAmp + Math.sin(elapsed * 1.35) * (diffCfg.gustAmp * 0.5);
      windSpeed = clamp(baseWindSpeed * weatherCurrentMul + wave * weatherCurrentMul + gustBoost + thermalUpdraft, 0, 24);
      windDir = difficulty === "hard" && Math.sin(elapsed * 0.24) < -0.55 ? -1 : 1;
    } else if (windMode === 1) {
      weatherState = gustBoost > 1.5 ? "GUST" : baseWindSpeed < 2.0 ? "CALM" : "BREEZE";
      windSpeed = clamp(baseWindSpeed + gustBoost + thermalUpdraft, 0, 24);
      windDir = 1;
    } else {
      weatherState = gustBoost > 1.5 ? "GUST" : baseWindSpeed < 2.0 ? "CALM" : "BREEZE";
      windSpeed = clamp(baseWindSpeed + gustBoost + thermalUpdraft, 0, 24);
      windDir = -1;
    }

    // Power model (scaled cleanly for educational display)
    const vRatio = windSpeed / 20;
    powerWindW = Math.round(620 * Math.pow(vRatio, 3));
    powerStripsW = powerWindW * (0.56 + heatNorm * 0.1) + Math.abs(manualBend) * 18;
    powerGearsW = powerStripsW * 0.84;

    // Evaluate bimetallic circuit latches (BOTH temperature & bend thresholds must be met!)
    const bmNow = computeBimetalPhysics();
    smoothedBendRad += (bmNow.bendRad - smoothedBendRad) * Math.min(1, dt * 8.5);
    const absDeg = Math.abs(bmNow.bendDeg);
    let pumpBoostLatch = 1;
    for (const l of LATCHES) {
      if (l.flash > 0) l.flash = Math.max(0, l.flash - dt * 2.5);
      if (!l.latched && l.check(heatTemp, absDeg)) {
        l.latched = true;
        l.flash = 1.0;
        spawnLatchSparks(l.x, l.y, l.color);
        audio.chime(1.15);
        // L3 safety breaker automatically snaps the spillway valve wide open!
        if (l.id === "l3") {
          valveAmount = 1.0;
          valveOpen = true;
          syncToggleBtn(btnValve, true, "Spillway: 100%");
        }
        syncLatchUI();
      }
      if (l.id === "l2" && l.latched) pumpBoostLatch = 1.25;
    }

    for (let i = latchSparks.length - 1; i >= 0; i--) {
      const sp = latchSparks[i];
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.92;
      sp.vy *= 0.92;
      if (sp.life <= 0) latchSparks.splice(i, 1);
    }

    // True flywheel & crank rotational momentum physics (τ_net = I · α)
    // Wind torque scales smoothly with wind speed squared; clutch & L2 pump latch multiply drive
    const windTorque =
      (Math.pow(windSpeed / 12, 1.85) * 6.4 * windDir * gearClutch * pumpBoostLatch) +
      manualBend * 1.4;
    // Static breakaway friction: during calm periods, crank can stall until a gust or manual bend restarts it!
    const staticBreakaway = 0.85 + (upperLevel < 0.96 && lowerLevel > 0.16 ? 0.25 : 0);
    if (Math.abs(gearOmega) < 0.08 && Math.abs(windTorque) < staticBreakaway) {
      gearOmega = 0;
      crankStalled = true;
    } else {
      crankStalled = false;
      // Viscous aerodynamic drag + bearing friction + subtle piston pumping load
      const viscousDrag = 1.65 * gearOmega;
      const bearingFriction = Math.abs(gearOmega) > 0.04 ? Math.sign(gearOmega) * 0.42 : 0;
      const pumpLoad = (upperLevel < 0.96 && lowerLevel > 0.16 && Math.abs(gearOmega) > 0.04)
        ? Math.sign(gearOmega) * (0.28 + upperLevel * 0.35)
        : 0;
      const netTorque = windTorque - viscousDrag - bearingFriction - pumpLoad;
      const alpha = netTorque / CRANK_INERTIA;

      gearOmega += alpha * dt;
      if (Math.abs(gearOmega) < 0.05 && Math.abs(windTorque) < staticBreakaway) {
        gearOmega = 0;
        crankStalled = true;
      }
    }
    gearOmega = clamp(gearOmega, -6.2, 6.2);

    // Compute crank momentum L = I·ω (using the 16T crank flywheel ratio 24/16 = 1.5)
    const crankOmega = -gearOmega * (24 / 16);
    crankMomentum = CRANK_INERTIA * crankOmega;
    crankKE = 0.5 * CRANK_INERTIA * crankOmega * crankOmega;

    const absSpeed = Math.abs(gearOmega);
    const speedDelta = absSpeed - prevGearSpeed;
    if (crankStalled) crankTrend = "STALLED";
    else if (speedDelta > 0.0025) crankTrend = "GAINING";
    else if (speedDelta < -0.0025) crankTrend = "LOSING";
    else crankTrend = "STEADY";
    prevGearSpeed = absSpeed;

    rotorAngle += (windSpeed / 20) * 5.1 * windDir * dt;
    anemometerAngle += (windSpeed / 20) * 7.8 * windDir * dt;
    mainGearAngle += gearOmega * dt;
    sunburstAngle += gearOmega * 1.35 * dt;
    escapementAngle = Math.sin(mainGearAngle * 2) * 0.42;
    beltPhase += gearOmega * 42 * dt;
    flowPhase += dt * (0.65 + (windSpeed / 20) * 1.8);

    // Record recent crank handle angles for speed/momentum motion trail arc
    crankTrail.push({ angle: mainGearAngle * GEARS[3].ratio, speed: Math.abs(crankOmega) });
    if (crankTrail.length > 14) crankTrail.shift();

    // Pump flow driven by gear speed (rectified via one-way check valves, +25% when L2 Pump latch closed!)
    const l2Mul = LATCHES[1].latched ? 1.25 : 1.0;
    const pumpRate = Math.abs(gearOmega) * 0.032 * diffCfg.pumpMul * l2Mul; // tank fill fraction / sec
    pumpFlowLpm = Math.abs(gearOmega) * 16.5 * diffCfg.pumpMul * l2Mul;

    const canPump = lowerLevel > 0.16 && upperLevel < 0.96 && pumpRate > 0.001;
    const actualPump = canPump ? Math.min(pumpRate * dt, 0.96 - upperLevel, lowerLevel - 0.16) : 0;
    if (actualPump > 0) {
      upperLevel += actualPump;
      lowerLevel -= actualPump * 0.5;
      upperSloshVel += Math.sin(mainGearAngle * -1.5) * 0.25 * dt;
    }

    // Upper tank spillway cascade (modulated smoothly by Spillway Valve Lever)
    const spillwayThreshold = 0.22;
    let cascadeRate = 0;
    if (valveOpen && valveAmount > 0.05 && upperLevel > spillwayThreshold) {
      const headFactor = (upperLevel - spillwayThreshold) / (1 - spillwayThreshold);
      cascadeRate = (0.015 + headFactor * 0.095) * diffCfg.drainMul * valveAmount;
    }
    const actualDrain = Math.min(cascadeRate * dt, Math.max(0, upperLevel - spillwayThreshold));
    if (actualDrain > 0) {
      upperLevel -= actualDrain;
      lowerLevel = Math.min(0.86, lowerLevel + actualDrain * 0.5);
      lowerSloshVel += actualDrain * 3.2;
    }

    cascadeFlowLpm = (actualDrain / Math.max(dt, 0.001)) * UPPER_TANK.capacityL * 60;
    const cascadeNorm = clamp(cascadeFlowLpm / 110, 0, 1);

    // Stored gravitational potential energy (m * g * h scaled nicely in Joules)
    const waterMassKg = upperLevel * UPPER_TANK.capacityL;
    energyStoredJ = waterMassKg * 9.81 * (1.8 + upperLevel * 1.1);

    // Hydro turbine driven by waterfall cascade
    const targetTurbineOmega = cascadeNorm * 7.2;
    turbineOmega += (targetTurbineOmega - turbineOmega) * Math.min(1, dt * 3.2);
    turbineAngle += turbineOmega * dt;

    powerOutW = Math.round(cascadeNorm * 165 * (0.65 + upperLevel * 0.45));

    // Gentle slosh springs
    upperSloshVel += (-upperSlosh * 18 - upperSloshVel * 2.8) * dt;
    upperSlosh += upperSloshVel * dt;
    lowerSloshVel += (-lowerSlosh * 14 - lowerSloshVel * 2.6) * dt;
    lowerSlosh += lowerSloshVel * dt;

    // 10-second periodic rising water tide that submerges the lower control levers
    tideTimer = (tideTimer + dt) % TIDE_PERIOD;
    let tideNorm = 0; // 0 = dry, 1 = full flood over console
    if (tideTimer >= 6.0 && tideTimer < 7.8) {
      tideNorm = (tideTimer - 6.0) / 1.8;
    } else if (tideTimer >= 7.8 && tideTimer < 9.2) {
      tideNorm = 1.0;
    } else if (tideTimer >= 9.2) {
      tideNorm = 1.0 - (tideTimer - 9.2) / 0.8;
    }
    tideSurfaceY = (STAGE_H + 24) - tideNorm * (STAGE_H + 24 - 594);
    leversSubmerged = tideSurfaceY <= 650;
    if (leversSubmerged && activeLever) {
      activeLever = null;
      canvas.classList.remove("grabbing");
    }

    // Clouds & wind streaks
    const windVel = (18 + windSpeed * 18) * windDir;
    for (const c of clouds) {
      c.x += (12 + windSpeed * 4.5) * c.speed * windDir * dt;
      if (c.x > STAGE_W + 130) c.x = -130;
      if (c.x < -130) c.x = STAGE_W + 130;
    }

    for (const w of windStreaks) {
      w.x += windVel * w.speedMul * dt;
      w.wave += dt * (2 + windSpeed * 0.25);
      if (w.x > STAGE_W + 140) {
        w.x = -140;
        w.y = rand(55, FLOOR_Y - 40);
      } else if (w.x < -140) {
        w.x = STAGE_W + 140;
        w.y = rand(55, FLOOR_Y - 40);
      }
    }

    // Pipe pulses rising from pump to upper tank
    if (pumpFlowLpm > 0.4) {
      const pSpeed = 0.2 + (pumpFlowLpm / 55) * 0.95;
      for (const p of pipePulses) {
        p.t = (p.t + pSpeed * dt) % 1;
      }
    }

    // Tank bubbles
    for (const b of upperBubbles) {
      b.y -= b.speed * dt * (actualPump > 0 ? 1.8 : 0.7);
      if (b.y < 0) {
        b.y = 1;
        b.x = rand(12, UPPER_TANK.w - 12);
      }
    }
    for (const b of lowerBubbles) {
      b.y -= b.speed * dt * (cascadeNorm > 0.1 ? 1.6 : 0.65);
      if (b.y < 0) {
        b.y = 1;
        b.x = rand(16, LOWER_TANK.w - 16);
      }
    }

    // Falling water drops & splashes on the hydro wheel
    if (cascadeNorm > 0.04 && waterDrops.length < 130) {
      const spawnCount = Math.ceil(cascadeNorm * 4);
      for (let i = 0; i < spawnCount; i++) {
        waterDrops.push({
          x: UPPER_TANK.x + UPPER_TANK.w + 38 + rand(-6, 6),
          y: UPPER_TANK.y + 128 + rand(-2, 4),
          vx: rand(12, 40) + cascadeNorm * 35,
          vy: rand(20, 75),
          r: rand(2.5, 5.2),
          color: Math.random() < 0.35 ? "#e6fbff" : "#35c6d4",
          life: 1.0,
        });
      }
    }

    for (let i = waterDrops.length - 1; i >= 0; i--) {
      const d = waterDrops[i];
      d.vy += 660 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      // Bounce slightly off turbine outer rim
      const dx = d.x - TURBINE.x;
      const dy = d.y - TURBINE.y;
      const dist = Math.hypot(dx, dy);
      if (dist < TURBINE.r + 6 && d.y < TURBINE.y + 24 && d.x > TURBINE.x - 10) {
        d.vx = rand(15, 78);
        d.vy = rand(-55, 65);
        if (Math.random() < 0.45) {
          splashes.push({
            x: d.x,
            y: d.y,
            vx: rand(-55, 75),
            vy: rand(-90, -20),
            r: rand(1.8, 3.8),
            life: 0.45,
          });
        }
      }

      if (d.y > LOWER_TANK.y + LOWER_TANK.h * (1 - lowerLevel) + 8) {
        splashes.push({
          x: d.x,
          y: LOWER_TANK.y + LOWER_TANK.h * (1 - lowerLevel),
          vx: rand(-45, 45),
          vy: rand(-65, -18),
          r: rand(2, 3.6),
          life: 0.42,
        });
        waterDrops.splice(i, 1);
      }
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.life -= dt;
      s.vy += 290 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) splashes.splice(i, 1);
    }

    // Gentle wind chimes on gust
    if (gustBoost > 2 && Math.random() < dt * 2.4) {
      audio.chime(gustBoost / 8);
    }

    audio.update(windSpeed, cascadeNorm);
    updateTutorial();
    updateChallenge();
    checkLevelCompletion();
    checkFailureConditions(dt);
    updateUI();
  }

  function updateUI() {
    const bm = computeBimetalPhysics();
    const activeLatches = LATCHES.filter((l) => l.latched).map((l) => l.id.toUpperCase());
    const crankRpm = Math.round(Math.abs((gearOmega * (24 / 16) * 60) / (Math.PI * 2)));

    metricWind.textContent = `${windSpeed.toFixed(1)} m/s`;
    metricHeat.textContent = `${Math.round(heatTemp)}°C`;
    metricBend.textContent = `${bm.bendDeg >= 0 ? "+" : ""}${Math.round(bm.bendDeg)}°`;
    metricRpm.textContent = crankStalled ? "STALL" : `${crankRpm}`;
    metricLevel.textContent = `${Math.round(upperLevel * 100)}%`;
    metricLatches.textContent = activeLatches.length > 0 ? activeLatches.join(" ") : "0/3";
    metricPower.textContent = `${powerOutW} W`;

    barWind.style.width = `${clamp((powerWindW / 620) * 100, 0, 100)}%`;
    barStrips.style.width = `${clamp((powerStripsW / 350) * 100, 0, 100)}%`;
    barGears.style.width = `${clamp((powerGearsW / 300) * 100, 0, 100)}%`;
    barWater.style.width = `${clamp(upperLevel * 100, 0, 100)}%`;
    barOut.style.width = `${clamp((powerOutW / 180) * 100, 0, 100)}%`;

    valWindW.textContent = `${Math.round(powerWindW)}W`;
    valStripsW.textContent = `${Math.round(powerStripsW)}W`;
    valGearsW.textContent = `${Math.round(powerGearsW)}W`;
    valWaterJ.textContent = `${Math.round(energyStoredJ)}J`;
    valOutW.textContent = `${powerOutW}W`;

    updateInspectorLive();
  }

  // ===== RENDERING =====

  function drawSkyAndBackdrop() {
    // Full-viewport sunlit coastal sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    const warm = clamp((windSpeed - 12) / 10, 0, 1);
    sky.addColorStop(0, warm > 0.3 ? "#53b0f5" : "#62c1ff");
    sky.addColorStop(0.55, "#c6ecff");
    sky.addColorStop(1, "#fff6e2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // Sun glow in upper-left background
    const sunX = stageX + 95 * stageScale;
    const sunY = stageY + 72 * stageScale;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 8 * stageScale, sunX, sunY, 190 * stageScale);
    sunGrad.addColorStop(0, "rgba(255, 250, 214, 0.95)");
    sunGrad.addColorStop(0.28, "rgba(255, 234, 156, 0.42)");
    sunGrad.addColorStop(1, "rgba(255, 234, 156, 0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 190 * stageScale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStageEnvironment() {
    // Soft stylized clouds
    for (const c of clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.s, c.s);
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(28, -8, 22, 0, Math.PI * 2);
      ctx.arc(52, 2, 19, 0, Math.PI * 2);
      ctx.arc(-24, 6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Distant rolling colorful pastel hills
    ctx.fillStyle = "#b9e4d8";
    ctx.beginPath();
    ctx.moveTo(-260, FLOOR_Y);
    ctx.quadraticCurveTo(180, 420, 560, 510);
    ctx.quadraticCurveTo(960, 405, 1540, FLOOR_Y);
    ctx.lineTo(-260, FLOOR_Y);
    ctx.fill();

    ctx.fillStyle = "#8ccdbb";
    ctx.beginPath();
    ctx.moveTo(-260, FLOOR_Y);
    ctx.quadraticCurveTo(280, 465, 690, 525);
    ctx.quadraticCurveTo(1060, 445, 1540, FLOOR_Y);
    ctx.lineTo(-260, FLOOR_Y);
    ctx.fill();

    // Background hanging metallic spinner garland
    ctx.save();
    ctx.strokeStyle = "rgba(23, 48, 66, 0.18)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(270, 128);
    ctx.quadraticCurveTo(585, 178, 882, 132);
    ctx.stroke();
    for (let i = 0; i < garlandSpinners.length; i++) {
      const sp = garlandSpinners[i];
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(mainGearAngle * (1.8 + (i % 3) * 0.35));
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = 0.72;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(sp.r * 0.48, 0, sp.r * 0.48, sp.r * 0.18, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Subtle wind streamlines
    ctx.save();
    ctx.lineCap = "round";
    for (const w of windStreaks) {
      const alpha = w.alpha * clamp(windSpeed / 12, 0.08, 1);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2 + (windSpeed / 20) * 1.6;
      ctx.beginPath();
      const yOff = Math.sin(w.wave) * 7;
      ctx.moveTo(w.x, w.y + yOff);
      ctx.bezierCurveTo(
        w.x + w.len * 0.33 * windDir,
        w.y - yOff,
        w.x + w.len * 0.66 * windDir,
        w.y + yOff * 1.2,
        w.x + w.len * windDir,
        w.y
      );
      ctx.stroke();
    }
    ctx.restore();

    // Architectural drafting floor deck
    const deckGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H + 140);
    deckGrad.addColorStop(0, "#f5efe1");
    deckGrad.addColorStop(1, "#ddd3bf");
    ctx.fillStyle = deckGrad;
    ctx.fillRect(-500, FLOOR_Y, STAGE_W + 1000, 360);

    // Top deck trim
    ctx.fillStyle = "#2b4a5e";
    ctx.fillRect(-500, FLOOR_Y, STAGE_W + 1000, 7);

    // Blueprint ruler ticks along the deck
    ctx.strokeStyle = "rgba(23, 48, 66, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -200; x <= STAGE_W + 200; x += 40) {
      ctx.moveTo(x, FLOOR_Y + 7);
      ctx.lineTo(x, FLOOR_Y + (x % 120 === 0 ? 22 : 14));
    }
    ctx.stroke();

    // Ground contact shadows beneath sculptures
    ctx.fillStyle = "rgba(23, 48, 66, 0.12)";
    ctx.beginPath();
    ctx.ellipse(TOWER_X, FLOOR_Y + 8, 92, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(545, FLOOR_Y + 8, 195, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(982, FLOOR_Y + 8, 224, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHighlightHalo(partId) {
    if (hoveredPart !== partId && selectedPart !== partId) return;
    const p = PARTS.find((item) => item.id === partId);
    if (!p) return;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color + "18";
    ctx.lineWidth = selectedPart === partId ? 3.2 : 2.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(p.x - 4, p.y - 4, p.w + 8, p.h + 8, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawDriveBeltAndFrames() {
    // Structural bridge truss supporting Upper Tank
    ctx.save();
    ctx.strokeStyle = "#d16838";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    // Legs down to deck
    ctx.beginPath();
    ctx.moveTo(896, UPPER_TANK.y + UPPER_TANK.h);
    ctx.lineTo(896, LOWER_TANK.y);
    ctx.moveTo(1048, UPPER_TANK.y + UPPER_TANK.h);
    ctx.lineTo(1048, LOWER_TANK.y);
    ctx.stroke();
    // Diagonal bracing
    ctx.strokeStyle = "#e8a838";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(896, UPPER_TANK.y + UPPER_TANK.h + 10);
    ctx.lineTo(1048, LOWER_TANK.y - 8);
    ctx.moveTo(1048, UPPER_TANK.y + UPPER_TANK.h + 10);
    ctx.lineTo(896, LOWER_TANK.y - 8);
    ctx.stroke();

    // Platform shelf under upper tank
    ctx.fillStyle = "#2b4a5e";
    ctx.beginPath();
    ctx.roundRect(UPPER_TANK.x - 10, UPPER_TANK.y + UPPER_TANK.h, UPPER_TANK.w + 20, 14, 5);
    ctx.fill();

    // Gear train structural pedestal frame
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(392, FLOOR_Y);
    ctx.lineTo(430, 412);
    ctx.lineTo(525, 373);
    ctx.lineTo(604, 436);
    ctx.lineTo(720, 428);
    ctx.lineTo(744, FLOOR_Y);
    ctx.moveTo(604, 436);
    ctx.lineTo(604, FLOOR_Y);
    ctx.stroke();

    // Plinths
    ctx.fillStyle = "#e07a5f";
    ctx.beginPath();
    ctx.roundRect(352, FLOOR_Y - 22, 410, 22, 8);
    ctx.fill();
    ctx.fillStyle = "#3d5a80";
    ctx.beginPath();
    ctx.roundRect(148, FLOOR_Y - 24, 134, 24, 8);
    ctx.fill();

    // Drive belt connecting Tower Hub (215, 385) -> Gear 1 (430, 412)
    ctx.strokeStyle = "#23394a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(TOWER_X, 368);
    ctx.lineTo(430, 386);
    ctx.moveTo(TOWER_X, 404);
    ctx.lineTo(430, 436);
    ctx.stroke();

    // Animated belt tension dashes
    ctx.strokeStyle = "#ffcf5c";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = -beltPhase;
    ctx.beginPath();
    ctx.moveTo(TOWER_X, 368);
    ctx.lineTo(430, 386);
    ctx.lineDashOffset = beltPhase;
    ctx.moveTo(TOWER_X, 404);
    ctx.lineTo(430, 436);
    ctx.stroke();
    ctx.setLineDash([]);

    // Tower Drive Pulley
    ctx.fillStyle = "#415e73";
    ctx.beginPath();
    ctx.arc(TOWER_X, 386, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e8a838";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function getStripGradient(mat, x1, y1, x2, y2, shimmer) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    const s = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(shimmer));
    if (mat === "gold") {
      g.addColorStop(0, "#b87a1d");
      g.addColorStop(clamp(s, 0.1, 0.9), "#fff0a8");
      g.addColorStop(1, "#c78823");
    } else if (mat === "copper") {
      g.addColorStop(0, "#8f3f1c");
      g.addColorStop(clamp(s, 0.1, 0.9), "#ffbe99");
      g.addColorStop(1, "#a64c24");
    } else if (mat === "teal") {
      g.addColorStop(0, "#0b6e78");
      g.addColorStop(clamp(s, 0.1, 0.9), "#a6fff6");
      g.addColorStop(1, "#148f9c");
    } else {
      g.addColorStop(0, "#6c8496");
      g.addColorStop(clamp(s, 0.1, 0.9), "#f8fdff");
      g.addColorStop(1, "#829cb0");
    }
    return g;
  }

  function drawWindTower() {
    // Tall sculptural steel mast
    const mastGrad = ctx.createLinearGradient(TOWER_X - 14, 0, TOWER_X + 14, 0);
    mastGrad.addColorStop(0, "#4f6d82");
    mastGrad.addColorStop(0.5, "#9bb3c4");
    mastGrad.addColorStop(1, "#375163");
    ctx.fillStyle = mastGrad;
    ctx.beginPath();
    ctx.roundRect(TOWER_X - 10, ROTOR_Y - 12, 20, FLOOR_Y - 22 - (ROTOR_Y - 12), 6);
    ctx.fill();

    // Sweeping flexing bimetallic strips attached along the tower head
    const heatNorm = clamp(heatTemp / 120, 0, 1);
    const bm = computeBimetalPhysics();

    // Radiant heat emitter base & rising convection shimmer waves
    if (heatNorm > 0.08) {
      ctx.save();
      const glowGrad = ctx.createRadialGradient(TOWER_X, FLOOR_Y - 26, 8, TOWER_X, FLOOR_Y - 90, 150);
      glowGrad.addColorStop(0, `rgba(255, 118, 66, ${(0.42 * heatNorm).toFixed(2)})`);
      glowGrad.addColorStop(1, "rgba(255, 118, 66, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(TOWER_X, FLOOR_Y - 75, 150, 0, Math.PI * 2);
      ctx.fill();

      for (const hw of heatWaves) {
        const a = clamp(hw.life / hw.maxLife, 0, 1) * heatNorm * 0.42;
        ctx.strokeStyle = `rgba(255, 130, 72, ${a.toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(hw.x, hw.y, hw.r, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cooling frost mist crystals when below room temperature
    if (heatTemp < 23 && frostParticles.length > 0) {
      ctx.save();
      const coolNorm = clamp((25 - heatTemp) / 25, 0, 1);
      const cGrad = ctx.createRadialGradient(TOWER_X, FLOOR_Y - 32, 8, TOWER_X, FLOOR_Y - 82, 135);
      cGrad.addColorStop(0, `rgba(98, 200, 255, ${(0.34 * coolNorm).toFixed(2)})`);
      cGrad.addColorStop(1, "rgba(98, 200, 255, 0)");
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(TOWER_X, FLOOR_Y - 68, 135, 0, Math.PI * 2);
      ctx.fill();

      for (const fp of frostParticles) {
        const a = clamp(fp.life / fp.maxLife, 0, 1) * 0.85;
        ctx.fillStyle = `rgba(215, 244, 255, ${a.toFixed(3)})`;
        ctx.strokeStyle = `rgba(56, 168, 232, ${(a * 0.8).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, fp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Small glowing thermal emitter coil bar on top of tower plinth (blue when cooling, red/amber when heating)
    ctx.save();
    if (heatTemp < 22) {
      const coolAmt = clamp((22 - heatTemp) / 22, 0, 1);
      ctx.fillStyle = `rgb(${Math.round(90 - coolAmt * 55)}, ${Math.round(165 + coolAmt * 45)}, 245)`;
    } else if (heatTemp > 32) {
      const hotAmt = clamp((heatTemp - 32) / 88, 0, 1);
      ctx.fillStyle = `rgb(${Math.round(150 + hotAmt * 105)}, ${Math.round(115 - hotAmt * 45)}, 48)`;
    } else {
      ctx.fillStyle = "#5f7a8c";
    }
    ctx.beginPath();
    ctx.roundRect(TOWER_X - 48, FLOOR_Y - 31, 96, 8, 4);
    ctx.fill();
    ctx.restore();

    // Large visible glass-bulb Thermometer Gauge mounted cleanly beside the tower
    drawTemperatureGauge(94, 344, 186);

    const flexAmount = clamp(windSpeed / 16, 0.08, 1.35) * windDir * bm.windCatch;
    const towerLenMul = 0.55 + bm.lenRatio * 0.45;
    for (let i = 0; i < strips.length; i++) {
      const st = strips[i];
      const wave = Math.sin(elapsed * st.freq * (0.6 + windSpeed * 0.1) + st.phase);
      // True differential thermal bending driven by selected metal pair (Δα × ΔT × L_free)!
      const bimetalDeflect = smoothedBendRad * 96 * bm.lenRatio;
      const userDeflect = manualBend * 105 * bm.lenRatio;
      const sway = (flexAmount * 36 * bm.lenRatio) + wave * (10 + windSpeed * 1.4) * bm.lenRatio + bimetalDeflect + userDeflect;
      const effAngle = st.baseAngle + bm.mountRad * 0.72;
      const effLen = st.len * towerLenMul;
      const baseX = TOWER_X;
      const baseY = ROTOR_Y + (i - 3) * 10;
      const tipX = TOWER_X + Math.cos(effAngle) * effLen * 0.55 + sway;
      const tipY = ROTOR_Y + Math.sin(effAngle) * effLen * 0.85 - Math.abs(wave) * 14 + Math.abs(bm.bendRad) * 20 + Math.abs(manualBend) * 18;
      const cpX = TOWER_X + sway * 0.42 + Math.cos(effAngle - 0.5) * 44 * towerLenMul;
      const cpY = ROTOR_Y + Math.sin(effAngle) * 34 * towerLenMul - 28 * towerLenMul;

      // Approximate tangent normal offset so BOTH bonded metal layers are visible!
      const nx = 0;
      const ny = st.w * 0.28;

      ctx.save();
      ctx.lineCap = "round";
      ctx.shadowColor = heatTemp > 60 ? `rgba(255, 118, 66, ${(clamp((heatTemp - 60) / 60, 0, 1) * 0.5).toFixed(2)})` : "rgba(23, 48, 66, 0.18)";
      ctx.shadowBlur = heatTemp > 60 ? 14 : 7;
      ctx.shadowOffsetY = 3;

      // Layer A (top/outer bonded metal)
      ctx.strokeStyle = bm.pair.aColor;
      ctx.lineWidth = Math.max(5.5, st.w * 0.52);
      ctx.beginPath();
      ctx.moveTo(baseX + nx, baseY - ny);
      ctx.quadraticCurveTo(cpX + nx, cpY - ny, tipX + nx, tipY - ny);
      ctx.stroke();

      // Layer B (bottom/inner bonded metal)
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = bm.pair.bColor;
      ctx.lineWidth = Math.max(5.5, st.w * 0.52);
      ctx.beginPath();
      ctx.moveTo(baseX - nx, baseY + ny);
      ctx.quadraticCurveTo(cpX - nx, cpY + ny, tipX - nx, tipY + ny);
      ctx.stroke();

      // Crisp dark bond seam line between the two metals
      ctx.strokeStyle = "rgba(23, 48, 66, 0.36)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(cpX, cpY, tipX, tipY);
      ctx.stroke();

      // Specular metallic highlight sheen
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY - ny - 1.5);
      ctx.quadraticCurveTo(cpX, cpY - ny - 1.5, tipX, tipY - ny - 1.5);
      ctx.stroke();
      ctx.restore();
    }

    // Spinning 6-blade kinetic wind rotor with metallic curved blades
    ctx.save();
    ctx.translate(TOWER_X, ROTOR_Y);
    ctx.rotate(rotorAngle);
    for (let i = 0; i < 6; i++) {
      ctx.rotate((Math.PI * 2) / 6);
      const bGrad = ctx.createLinearGradient(0, -10, 92, 16);
      bGrad.addColorStop(0, i % 2 === 0 ? "#476a82" : "#c76c38");
      bGrad.addColorStop(0.55, i % 2 === 0 ? "#dcebf7" : "#ffd2a6");
      bGrad.addColorStop(1, i % 2 === 0 ? "#1e9be6" : "#e8a838");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(46, -24, 96, -3);
      ctx.quadraticCurveTo(54, 14, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(23, 48, 66, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // Rotor hub cap
    ctx.fillStyle = "#2b4a5e";
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffcf5c";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Live floating Bending Strength pill right beneath the tower's top strips
    ctx.save();
    const bsCol =
      bm.strengthPct >= 78 ? "#7c3aed" : bm.strengthPct >= 50 ? "#e75c54" : bm.strengthPct >= 22 ? "#e58e26" : "#0e9aa7";
    const bx = TOWER_X + 66;
    const by = 148;
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.strokeStyle = bsCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, 108, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4e6b7e";
    ctx.font = "800 8.5px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("BEND STRENGTH", bx + 8, by + 11);
    ctx.fillStyle = bsCol;
    ctx.font = "900 10.5px ui-monospace, Consolas, monospace";
    ctx.fillText(`${Math.round(bm.strengthPct)}% · ${bm.torqueMnM.toFixed(1)}mN·m`, bx + 8, by + 25);
    ctx.restore();

    // Small weathervane flag at top of tower
    ctx.save();
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(TOWER_X, ROTOR_Y - 12);
    ctx.lineTo(TOWER_X, 118);
    ctx.stroke();
    ctx.fillStyle = "#e75c54";
    ctx.beginPath();
    const fWave = Math.sin(elapsed * (3 + windSpeed * 0.4)) * 5;
    ctx.moveTo(TOWER_X, 120);
    ctx.quadraticCurveTo(TOWER_X + 22 * windDir, 124 + fWave, TOWER_X + 42 * windDir, 130 - fWave);
    ctx.lineTo(TOWER_X, 142);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGear(gear, angle) {
    const { x, y, teeth, radius, color, rim, hub } = gear;
    const outerR = radius + 8;
    const innerR = radius - 6;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Subtle drop shadow
    ctx.shadowColor = "rgba(23, 48, 66, 0.22)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Tooth outline
    ctx.fillStyle = color;
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.72;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = "transparent";

    // Inner bevel circle
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 12, 0, Math.PI * 2);
    ctx.fill();

    // Spokes cutouts (recessed light sky look)
    const spokeCount = radius > 50 ? 6 : 4;
    if (radius > 30) {
      for (let k = 0; k < spokeCount; k++) {
        const a = (k / spokeCount) * Math.PI * 2;
        ctx.fillStyle = "#f2efe6";
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (radius * 0.52), Math.sin(a) * (radius * 0.52), radius * 0.19, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center hub + rivets
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(10, radius * 0.22), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffefc2";
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, radius * 0.085), 0, Math.PI * 2);
    ctx.fill();

    // Rotation indicator stripe
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius * 0.72, 0);
    ctx.stroke();

    // Subtle curved direction arrow showing live CW/CCW spin!
    if (Math.abs(gearOmega) > 0.12 && radius >= 40) {
      const spinDir = Math.sign(gearOmega * gear.ratio);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2;
      const ar = radius * 0.42;
      ctx.beginPath();
      ctx.arc(0, 0, ar, -0.9, 0.6);
      ctx.stroke();
      const tipA = spinDir >= 0 ? 0.6 : -0.9;
      const tx = Math.cos(tipA) * ar;
      const ty = Math.sin(tipA) * ar;
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawWindDrivenSculptures() {
    // Vertical bevel shaft driven by 12T Copper Pinion (525, 373) up to the Sunburst Sculpture (525, 224)
    const sx = 525;
    const sunY = 232;
    const cupY = 172;

    ctx.save();
    // Vertical steel support & spinning drive shaft
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, 373);
    ctx.lineTo(sx, cupY);
    ctx.stroke();

    // Animated diagonal bevel-twist highlight stripes showing shaft spin
    ctx.strokeStyle = "#ffdf8c";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -mainGearAngle * 28;
    ctx.beginPath();
    ctx.moveTo(sx, 366);
    ctx.lineTo(sx, cupY + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small bevel collar coupling above 12T Copper Pinion
    ctx.fillStyle = "#d87344";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx - 13, 326, 26, 12, 4);
    ctx.fill();
    ctx.stroke();

    // === Twin Counter-Rotating Kinetic Sunburst Rings ===
    // Outer ring (12 curved petal blades rotating CCW/CW)
    ctx.save();
    ctx.translate(sx, sunY);
    ctx.rotate(sunburstAngle);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillStyle = i % 2 === 0 ? "#19a1ad" : "#ffcf5c";
      ctx.strokeStyle = "rgba(23, 48, 66, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.quadraticCurveTo(44, -12, 58, 0);
      ctx.quadraticCurveTo(40, 8, 18, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating brushed copper/rose star ring
    ctx.save();
    ctx.translate(sx, sunY);
    ctx.rotate(-sunburstAngle * 1.45);
    for (let i = 0; i < 8; i++) {
      ctx.rotate((Math.PI * 2) / 8);
      ctx.fillStyle = i % 2 === 0 ? "#e07a5f" : "#dcebf7";
      ctx.strokeStyle = "#2b4a5e";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(36, 0);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#2b4a5e";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffdf8c";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // === Top 3-Cup Rotating Anemometer ===
    ctx.save();
    ctx.translate(sx, cupY);
    const armLen = 30;
    const cupColors = ["#e75c54", "#1e9be6", "#f5a623"];
    for (let i = 0; i < 3; i++) {
      const a = anemometerAngle + (i * Math.PI * 2) / 3;
      const cx = Math.cos(a) * armLen;
      const cy = Math.sin(a) * 6.5; // foreshortened 3D orbit perspective!
      ctx.strokeStyle = "#2b4a5e";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      ctx.fillStyle = cupColors[i];
      ctx.strokeStyle = "#2b4a5e";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#2b4a5e";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // === Oscillating Kinetic Wing / Escapement Rocker driven by 24T Brass Gear ===
    const g1 = GEARS[0];
    const wingX = g1.x - 16;
    const wingY = 294;
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(g1.x, g1.y);
    ctx.lineTo(wingX, wingY);
    ctx.stroke();

    // Pushrod linkage from brass gear rim to rocking wing
    const pin1X = g1.x + Math.cos(mainGearAngle) * 34;
    const pin1Y = g1.y + Math.sin(mainGearAngle) * 34;
    const rockerEndX = wingX + Math.cos(escapementAngle) * 28;
    const rockerEndY = wingY + Math.sin(escapementAngle) * 28;
    ctx.strokeStyle = "#b57414";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pin1X, pin1Y);
    ctx.lineTo(rockerEndX, rockerEndY);
    ctx.stroke();

    // Balanced gull-wing kinetic arm
    ctx.save();
    ctx.translate(wingX, wingY);
    ctx.rotate(escapementAngle);
    ctx.fillStyle = "#4ecdc4";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-46, -4);
    ctx.quadraticCurveTo(-18, -18, 0, -4);
    ctx.quadraticCurveTo(18, -18, 46, -4);
    ctx.quadraticCurveTo(18, 6, 0, 5);
    ctx.quadraticCurveTo(-18, 6, -46, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffcf5c";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gear meshing ratio pill callouts when Labels overlay is active
    if (showLabels) {
      const ratios = [
        { x: 482, y: 392, text: "2:1" },
        { x: 562, y: 406, text: "3:7" },
        { x: 668, y: 432, text: "7:4" },
      ];
      ctx.font = "900 9px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const r of ratios) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.strokeStyle = "#d16838";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(r.x - 16, r.y - 8, 32, 16, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8a3e1b";
        ctx.fillText(r.text, r.x, r.y + 0.5);
      }
    }

    ctx.restore();
  }

  function drawGearTrainAndPump() {
    drawWindDrivenSculptures();
    for (const g of GEARS) {
      drawGear(g, mainGearAngle * g.ratio);
    }

    // Weighted Flywheel Crank on Steel Gear 4 driving the Piston Pump
    const g4 = GEARS[3];
    const g4Angle = mainGearAngle * g4.ratio;
    const pinX = g4.x + Math.cos(g4Angle) * CRANK_RADIUS;
    const pinY = g4.y + Math.sin(g4Angle) * CRANK_RADIUS;
    const pistonY = 368 + Math.sin(g4Angle) * CRANK_RADIUS;

    // Glowing flywheel momentum motion-trail arc behind crank handle
    const momRatio = clamp(Math.abs(crankMomentum) / 22, 0, 1);
    if (crankTrail.length > 2 && momRatio > 0.04) {
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 1; i < crankTrail.length; i++) {
        const prev = crankTrail[i - 1];
        const curr = crankTrail[i];
        const a = (i / crankTrail.length) * (0.2 + momRatio * 0.65);
        ctx.strokeStyle =
          crankTrend === "GAINING"
            ? `rgba(255, 196, 61, ${a.toFixed(3)})`
            : crankTrend === "LOSING"
            ? `rgba(110, 180, 224, ${a.toFixed(3)})`
            : `rgba(46, 196, 182, ${a.toFixed(3)})`;
        ctx.lineWidth = 3 + momRatio * 5 * (i / crankTrail.length);
        ctx.beginPath();
        ctx.arc(g4.x, g4.y, CRANK_RADIUS + 20, prev.angle, curr.angle, curr.angle < prev.angle);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Outer heavy brass flywheel momentum ring framing Gear 4
    ctx.save();
    ctx.strokeStyle = momRatio > 0.6 ? "#f5a623" : "#b57414";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(g4.x, g4.y, g4.radius + 14, 0, Math.PI * 2);
    ctx.stroke();

    // Sculpted counterweight crank arm rotating with Gear 4
    ctx.translate(g4.x, g4.y);
    ctx.rotate(g4Angle);
    ctx.fillStyle = "#2b4a5e";
    ctx.beginPath();
    ctx.arc(-14, 0, 11, 0, Math.PI * 2); // brass counterweight mass opposite pin
    ctx.fill();
    ctx.fillStyle = "#e8a838";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -6, CRANK_RADIUS + 20, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Connecting rod
    ctx.save();
    ctx.strokeStyle = "#354f63";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pinX, pinY);
    ctx.lineTo(PUMP_X, pistonY);
    ctx.stroke();
    ctx.strokeStyle = "#dce8f2";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pinX, pinY);
    ctx.lineTo(PUMP_X, pistonY);
    ctx.stroke();

    // Coral crank handle grip pin
    ctx.fillStyle = "#e75c54";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(pinX, pinY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Compact Live Crank Momentum Gauge Pill mounted cleanly below Gear 4
    const pillX = g4.x - 58;
    const pillY = 502;
    const trendColor =
      crankTrend === "STALLED"
        ? "#e75c54"
        : crankTrend === "GAINING"
        ? "#19a974"
        : crankTrend === "LOSING"
        ? "#e58e26"
        : "#1e9be6";
    const trendIcon =
      crankTrend === "STALLED" ? "■" : crankTrend === "GAINING" ? "▲" : crankTrend === "LOSING" ? "▼" : "●";
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.strokeStyle = trendColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, 116, 42, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4e6b7e";
    ctx.font = "800 8.5px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("CRANK MOMENTUM", pillX + 8, pillY + 12);

    ctx.fillStyle = trendColor;
    ctx.font = "900 10px ui-monospace, Consolas, monospace";
    ctx.fillText(
      crankStalled ? "■ STALLED (CALM)" : `${trendIcon} ${Math.abs(crankMomentum).toFixed(1)} kg·m²/s`,
      pillX + 8,
      pillY + 25
    );

    // Mini momentum progress bar
    ctx.fillStyle = "rgba(23, 48, 66, 0.12)";
    ctx.beginPath();
    ctx.roundRect(pillX + 8, pillY + 32, 100, 5, 999);
    ctx.fill();
    ctx.fillStyle = trendColor;
    ctx.beginPath();
    ctx.roundRect(pillX + 8, pillY + 32, Math.max(4, momRatio * 100), 5, 999);
    ctx.fill();
    ctx.restore();

    // Riser pipe from Pump top to Upper Tank
    ctx.save();
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 22;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(PUMP_X, PUMP_TOP_Y);
    ctx.lineTo(PUMP_X, 224);
    ctx.lineTo(UPPER_TANK.x + 14, 224);
    ctx.stroke();

    ctx.strokeStyle = "#c9eff5";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(PUMP_X, PUMP_TOP_Y);
    ctx.lineTo(PUMP_X, 224);
    ctx.lineTo(UPPER_TANK.x + 14, 224);
    ctx.stroke();

    // Flowing water pulses inside riser pipe
    const pPts = [
      { x: PUMP_X, y: PUMP_TOP_Y },
      { x: PUMP_X, y: 224 },
      { x: UPPER_TANK.x + 14, y: 224 },
    ];
    for (const p of pipePulses) {
      let px, py;
      if (p.t < 0.5) {
        const u = p.t / 0.5;
        px = pPts[0].x;
        py = pPts[0].y + (pPts[1].y - pPts[0].y) * u;
      } else {
        const u = (p.t - 0.5) / 0.5;
        px = pPts[1].x + (pPts[2].x - pPts[1].x) * u;
        py = pPts[1].y;
      }
      ctx.fillStyle = pumpFlowLpm > 0.4 ? "#19a7b8" : "rgba(25, 167, 184, 0.35)";
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Intake pipe into Lower Tank
    ctx.fillStyle = "#2b4a5e";
    ctx.fillRect(PUMP_X - 9, PUMP_BOT_Y - 2, 18, LOWER_TANK.y - PUMP_BOT_Y + 34);
    ctx.fillStyle = "#76d5df";
    ctx.fillRect(PUMP_X - 5, PUMP_BOT_Y - 2, 10, LOWER_TANK.y - PUMP_BOT_Y + 32);

    // Glass Piston Pump Cylinder
    const cylW = 48;
    const cylH = PUMP_BOT_Y - PUMP_TOP_Y;
    ctx.save();
    ctx.fillStyle = "rgba(218, 245, 252, 0.72)";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(PUMP_X - cylW / 2, PUMP_TOP_Y, cylW, cylH, 10);
    ctx.fill();
    ctx.stroke();

    // Water inside cylinder
    const waterH = Math.max(12, PUMP_BOT_Y - pistonY);
    const wGrad = ctx.createLinearGradient(0, pistonY, 0, PUMP_BOT_Y);
    wGrad.addColorStop(0, "rgba(46, 196, 182, 0.85)");
    wGrad.addColorStop(1, "rgba(14, 154, 167, 0.92)");
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.roundRect(PUMP_X - cylW / 2 + 3, pistonY, cylW - 6, waterH - 3, 6);
    ctx.fill();

    // Moving piston head
    ctx.fillStyle = "#d16838";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(PUMP_X - cylW / 2 + 4, pistonY - 7, cylW - 8, 14, 4);
    ctx.fill();
    ctx.stroke();
    // Brass pin
    ctx.fillStyle = "#ffcf5c";
    ctx.beginPath();
    ctx.arc(PUMP_X, pistonY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTank(tank, level, slosh, bubbles, labelText) {
    const { x, y, w, h } = tank;

    ctx.save();
    // Tank glass back tint
    ctx.fillStyle = "rgba(232, 249, 255, 0.56)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();

    // Clipped water body with sloshing sine wave surface
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 11);
    ctx.clip();

    const waterTopY = y + h * (1 - level);
    const wGrad = ctx.createLinearGradient(0, waterTopY, 0, y + h);
    wGrad.addColorStop(0, "#41d3c9");
    wGrad.addColorStop(0.5, "#19a7b8");
    wGrad.addColorStop(1, "#0d7385");
    ctx.fillStyle = wGrad;

    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 12) {
      const wave =
        Math.sin(elapsed * 3.8 + px * 0.045) * 3.2 +
        slosh * Math.cos((px / w) * Math.PI) * 14;
      ctx.lineTo(x + px, waterTopY + wave);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    // Water surface foam highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const wave =
        Math.sin(elapsed * 3.8 + px * 0.045) * 3.2 +
        slosh * Math.cos((px / w) * Math.PI) * 14;
      if (px === 0) ctx.moveTo(x + px, waterTopY + wave);
      else ctx.lineTo(x + px, waterTopY + wave);
    }
    ctx.stroke();

    // Rising bubbles
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    for (const b of bubbles) {
      const by = waterTopY + 6 + b.y * Math.max(0, y + h - waterTopY - 8);
      if (by > waterTopY + 4 && by < y + h - 4) {
        ctx.beginPath();
        ctx.arc(x + b.x, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Glass wall specular sheen
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.beginPath();
    ctx.roundRect(x + 10, y + 10, 14, h - 20, 6);
    ctx.fill();

    // Metric graduation ticks on glass side
    ctx.strokeStyle = "rgba(23, 48, 66, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 1; i <= 4; i++) {
      const ty = y + (h * i) / 5;
      ctx.moveTo(x + w - 16, ty);
      ctx.lineTo(x + w - 4, ty);
    }
    ctx.stroke();

    // Thick glass rim border
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.stroke();

    // Subtle percentage stamp inside top-left
    ctx.fillStyle = "rgba(23, 48, 66, 0.72)";
    ctx.font = "800 12px ui-monospace, Consolas, monospace";
    ctx.fillText(`${Math.round(level * 100)}% ${labelText}`, x + 14, y + 22);
    ctx.restore();
  }

  function drawSpillwayAndTurbine() {
    const spoutX = UPPER_TANK.x + UPPER_TANK.w;
    const spoutY = UPPER_TANK.y + 114;

    // Spillway chute pipe
    ctx.save();
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX - 2, spoutY);
    ctx.lineTo(spoutX + 38, spoutY + 14);
    ctx.stroke();

    ctx.strokeStyle = valveOpen ? "#52d5e0" : "#93a7b8";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(spoutX - 2, spoutY);
    ctx.lineTo(spoutX + 38, spoutY + 14);
    ctx.stroke();

    // Valve wheel marker rotated by valveAmount
    ctx.save();
    ctx.translate(spoutX + 18, spoutY - 8);
    ctx.rotate((1 - valveAmount) * Math.PI * 1.5);
    ctx.fillStyle = valveAmount > 0.05 ? "#19a974" : "#e75c54";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Falling water stream curtain behind/over wheel
    if (valveOpen && valveAmount > 0.05 && upperLevel > 0.23) {
      const flowThick = 6 + clamp(cascadeFlowLpm / 80, 0, 1) * 14;
      const streamGrad = ctx.createLinearGradient(0, spoutY + 12, 0, LOWER_TANK.y + 40);
      streamGrad.addColorStop(0, "rgba(77, 224, 232, 0.88)");
      streamGrad.addColorStop(1, "rgba(18, 168, 184, 0.65)");
      ctx.save();
      ctx.strokeStyle = streamGrad;
      ctx.lineWidth = flowThick;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(spoutX + 36, spoutY + 14);
      ctx.quadraticCurveTo(spoutX + 58, spoutY + 62, TURBINE.x - 10, LOWER_TANK.y + 26);
      ctx.stroke();
      ctx.restore();
    }

    // Water drops & splashes
    for (const d of waterDrops) {
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of splashes) {
      ctx.globalAlpha = clamp(s.life / 0.45, 0, 1);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Hydro Turbine mount pole & glowing output lamp beacon
    ctx.save();
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(TURBINE.x, TURBINE.y);
    ctx.lineTo(TURBINE.x, LOWER_TANK.y + 18);
    ctx.moveTo(TURBINE.x + 36, TURBINE.y);
    ctx.lineTo(TURBINE.x + 52, LOWER_TANK.y + 18);
    ctx.stroke();

    // Lamp mast atop turbine generator
    const lampX = TURBINE.x + 48;
    const lampY = 334;
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(TURBINE.x + 28, TURBINE.y - 16);
    ctx.lineTo(lampX, lampY + 14);
    ctx.stroke();

    const glow = clamp(powerOutW / 140, 0, 1);
    if (glow > 0.05) {
      const lGrad = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 46);
      lGrad.addColorStop(0, `rgba(255, 232, 110, ${(0.85 * glow).toFixed(2)})`);
      lGrad.addColorStop(1, "rgba(255, 232, 110, 0)");
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = glow > 0.08 ? `rgba(255, 234, 115, ${0.45 + glow * 0.55})` : "#dce6ee";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Colorful 8-paddle Hydro Turbine Wheel
    const paddleColors = ["#19a974", "#1e9be6", "#f5a623", "#e75c54"];
    ctx.save();
    ctx.translate(TURBINE.x, TURBINE.y);
    ctx.rotate(turbineAngle);
    for (let i = 0; i < TURBINE.paddles; i++) {
      ctx.rotate((Math.PI * 2) / TURBINE.paddles);
      ctx.fillStyle = paddleColors[i % paddleColors.length];
      ctx.strokeStyle = "#2b4a5e";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(12, -8, TURBINE.r - 12, 16, 4);
      ctx.fill();
      ctx.stroke();
    }
    // Outer ring
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, TURBINE.r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    // Hub
    ctx.fillStyle = "#19a974";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawEnergyFlowOverlay() {
    if (!showFlow) return;
    const paths = [
      { pts: [[84, 240], [180, 232]], color: "#1e9be6" },
      { pts: [[260, 355], [395, 392]], color: "#e58e26" },
      { pts: [[640, 412], [770, 385]], color: "#d16838" },
      { pts: [[830, 238], [895, 224]], color: "#0e9aa7" },
      { pts: [[1065, 290], [1110, 360]], color: "#19a974" },
    ];

    ctx.save();
    for (const path of paths) {
      const [[x1, y1], [x2, y2]] = path.pts;
      ctx.strokeStyle = path.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -flowPhase * 28;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Animated energy bead
      const t = (flowPhase * 0.85) % 1;
      const bx = x1 + (x2 - x1) * t;
      const by = y1 + (y2 - y1) * t;
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = path.color;
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawEducationalLabels() {
    if (!showLabels) return;
    ctx.save();
    ctx.font = "800 11px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const p of PARTS) {
      const isActive = hoveredPart === p.id || selectedPart === p.id;
      const textW = ctx.measureText(p.label).width;
      const bw = textW + 22;
      const bh = 25;
      const bx = p.anchor.x - bw / 2;
      const by = p.anchor.y - bh / 2;

      ctx.fillStyle = isActive ? p.color : "rgba(255, 255, 255, 0.9)";
      ctx.strokeStyle = p.color;
      ctx.lineWidth = isActive ? 2.4 : 1.6;
      ctx.shadowColor = "rgba(23, 48, 66, 0.14)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 999);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = "transparent";
      ctx.fillStyle = isActive ? "#ffffff" : "#173042";
      ctx.fillText(p.label, p.anchor.x, p.anchor.y + 0.5);
    }
    ctx.restore();
  }

  function drawTemperatureGauge(gx, gy, gh) {
    const tNorm = clamp(displayedTemp / 120, 0, 1);
    const tubeW = 20;
    const bulbR = 20;
    const fillCol =
      displayedTemp < 22
        ? "#2da8f2"
        : displayedTemp < 42
        ? "#2ec4b6"
        : displayedTemp < 78
        ? "#f5a623"
        : "#e75c54";

    ctx.save();

    // Backing placard card so the gauge pops crisply against the sunlit sky
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.strokeStyle = "rgba(23, 48, 66, 0.18)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(23, 48, 66, 0.14)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.roundRect(gx - 38, gy - 36, 94, gh + 88, 16);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = "transparent";

    // Top digital °C readout pill
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(gx - 28, gy - 26, 74, 22, 999);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${Math.round(displayedTemp)}°C`, gx + 9, gy - 14.5);

    // Outer glass tube
    ctx.fillStyle = "#ebf3f8";
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(gx - tubeW * 0.5, gy + 4, tubeW, gh - 12, 10);
    ctx.fill();
    ctx.stroke();

    // Colored mercury column
    const innerH = gh - 20;
    const fillH = Math.max(8, tNorm * innerH);
    const fillY = gy + 4 + (gh - 12) - 4 - fillH;
    const mGrad = ctx.createLinearGradient(gx - 6, 0, gx + 6, 0);
    mGrad.addColorStop(0, fillCol);
    mGrad.addColorStop(0.45, "#ffffff88");
    mGrad.addColorStop(1, fillCol);
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(gx - 6, fillY, 12, fillH + 14, 6);
    ctx.fill();
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.roundRect(gx - 6, fillY, 12, fillH + 14, 6);
    ctx.fill();

    // Bottom spherical glass bulb
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = "#2b4a5e";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(gx, gy + gh + 2, bulbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bulb glossy highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
    ctx.beginPath();
    ctx.ellipse(gx - 6, gy + gh - 5, 5, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Graduated scale ticks (0, 25 T0, 50, 75, 100, 120)
    const ticks = [0, 25, 50, 75, 100, 120];
    ctx.font = "800 9.5px ui-monospace, Consolas, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (const val of ticks) {
      const ty = gy + 4 + (gh - 12) - 4 - (val / 120) * innerH;
      const isRef = val === REF_TEMP;
      ctx.strokeStyle = isRef ? "#0e9aa7" : "rgba(23, 48, 66, 0.45)";
      ctx.lineWidth = isRef ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(gx + tubeW * 0.5 + 2, ty);
      ctx.lineTo(gx + tubeW * 0.5 + (isRef ? 13 : 9), ty);
      ctx.stroke();
      ctx.fillStyle = isRef ? "#0b7c87" : "#405c70";
      ctx.fillText(isRef ? "25°T₀" : `${val}°`, gx + tubeW * 0.5 + 14, ty);
    }

    // Bottom status stamp (COOLING / AMBIENT / HEATING)
    const statusText =
      displayedTemp < 22 ? "COOLING" : displayedTemp > 38 ? "HEATING" : "AMBIENT";
    ctx.fillStyle = fillCol;
    ctx.font = "900 9px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusText, gx + 9, gy + gh + 34);

    // Subtle brass feed pipe linking bulb to tower emitter
    ctx.strokeStyle = fillCol;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx + bulbR, gy + gh + 2);
    ctx.lineTo(TOWER_X - 48, FLOOR_Y - 27);
    ctx.stroke();

    ctx.restore();
  }

  function drawControlConsole() {
    const { x, y, w, h } = CONSOLE_BOX;

    ctx.save();
    // Subtle brass linkage conduits from console levers up to sculpture bases
    ctx.strokeStyle = "rgba(43, 74, 94, 0.26)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    const links = [
      [LEVERS[0].x + LEVERS[0].w * 0.5, y, TOWER_X - 18, FLOOR_Y],
      [LEVERS[1].x + LEVERS[1].w * 0.5, y, TOWER_X + 24, FLOOR_Y],
      [LEVERS[2].x + LEVERS[2].w * 0.5, y, 545, FLOOR_Y],
      [LEVERS[3].x + LEVERS[3].w * 0.5, y, 972, FLOOR_Y],
      [LEVERS[4].x + LEVERS[4].w * 0.5, y, TOWER_X + 48, FLOOR_Y],
    ];
    for (const [x1, y1, x2, y2] of links) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Console chassis
    const cGrad = ctx.createLinearGradient(0, y, 0, y + h);
    cGrad.addColorStop(0, "#2f4e63");
    cGrad.addColorStop(1, "#1e3444");
    ctx.fillStyle = cGrad;
    ctx.shadowColor = "rgba(17, 45, 68, 0.26)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Brass rim trim & corner rivets
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 16);
    ctx.stroke();

    const rivets = [
      [x + 16, y + 16],
      [x + w - 16, y + 16],
      [x + 16, y + h - 16],
      [x + w - 16, y + h - 16],
    ];
    ctx.fillStyle = "#ffdf8c";
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Left vertical tag badge
    ctx.save();
    ctx.fillStyle = "rgba(255, 223, 140, 0.88)";
    ctx.font = "900 9.5px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.translate(x + 30, y + h * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("LEVERS", 0, 0);
    ctx.restore();

    // Draw each interactive lever
    for (const lv of LEVERS) {
      const norm = lv.getNorm();
      const handleX = lv.x + norm * lv.w;
      const isHot = hoveredLever === lv.id || activeLever === lv.id;

      // Label row above track
      ctx.fillStyle = "#dcebf5";
      ctx.font = "800 10.5px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lv.label, lv.x, y + 21);

      ctx.fillStyle = isHot ? "#ffdf8c" : "#8ed8e8";
      ctx.font = "800 10.5px ui-monospace, Consolas, monospace";
      ctx.textAlign = "right";
      ctx.fillText(lv.readout(), lv.x + lv.w, y + 21);

      // Recessed lever slot track
      ctx.fillStyle = "#12212c";
      ctx.beginPath();
      ctx.roundRect(lv.x - 4, lv.y - 7, lv.w + 8, 14, 999);
      ctx.fill();

      // Active fill bar inside slot
      ctx.fillStyle = lv.color;
      ctx.beginPath();
      ctx.roundRect(lv.x - 1, lv.y - 4.5, Math.max(8, norm * lv.w + 2), 9, 999);
      ctx.fill();

      // Notch ticks below track
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1.6;
      const ticks = lv.id === "clutch" ? 2 : 4;
      for (let i = 0; i <= ticks; i++) {
        const tx = lv.x + (lv.w * i) / ticks;
        ctx.beginPath();
        ctx.moveTo(tx, lv.y + 11);
        ctx.lineTo(tx, lv.y + 17);
        ctx.stroke();
      }

      // Lever sub-caption
      ctx.fillStyle = "rgba(220, 235, 245, 0.6)";
      ctx.font = "700 9px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(lv.sub, lv.x + lv.w * 0.5, y + h - 13);

      // Physical brushed-metal lever handle knob
      ctx.save();
      ctx.translate(handleX, lv.y);
      const tilt = (norm - 0.5) * 0.28;
      ctx.rotate(tilt);

      // Lever stem shadow & shaft
      ctx.fillStyle = "#cfdbe4";
      ctx.strokeStyle = "#12212c";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-5, -22, 10, 26, 4);
      ctx.fill();
      ctx.stroke();

      // T-bar colorful enamel grip
      if (isHot) {
        ctx.shadowColor = lv.color;
        ctx.shadowBlur = 14;
      }
      ctx.fillStyle = lv.color;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = isHot ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.roundRect(-14, -27, 28, 16, 7);
      ctx.fill();
      ctx.stroke();

      // Grip ridges
      ctx.shadowBlur = 0;
      ctx.strokeStyle = lv.dark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5, -22);
      ctx.lineTo(-5, -16);
      ctx.moveTo(0, -22);
      ctx.lineTo(0, -16);
      ctx.moveTo(5, -22);
      ctx.lineTo(5, -16);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function renderBimetalLab() {
    if (!bmCtx || !showBimetalLab) return;
    const { pair, dT, dAlpha, lenRatio, mountRad, bendRad, bendDeg, expA, expB, deflectMm, torqueMnM, strengthPct } = computeBimetalPhysics();

    // Update numeric readouts, positioning labels, bending strength meter & explanation
    if (bmDtEl) bmDtEl.textContent = `${dT >= 0 ? "+" : ""}${Math.round(dT)}°C`;
    if (bmDaEl) bmDaEl.textContent = `${dAlpha >= 0 ? "+" : ""}${dAlpha.toFixed(1)}`;
    if (bmAngleEl) bmAngleEl.textContent = `${bendDeg >= 0 ? "+" : ""}${Math.round(bendDeg)}°`;
    if (stripAngleVal) stripAngleVal.textContent = `${Math.round(stripMountAngleDeg)}°`;
    if (stripLenVal) stripLenVal.textContent = `${Math.round(stripFreeLenPct)}%`;
    if (bmStrengthVal) bmStrengthVal.textContent = `${Math.round(strengthPct)}% • ${torqueMnM.toFixed(1)} mN·m`;
    if (bmStrengthFill) bmStrengthFill.style.width = `${strengthPct.toFixed(1)}%`;
    if (bmDeflectVal) bmDeflectVal.textContent = `Deflection: ${deflectMm.toFixed(1)} mm`;
    if (bmStrengthTier) {
      let tier = "IDLE";
      let cls = "strength-tier";
      if (strengthPct >= 78) { tier = "PEAK"; cls += " peak"; }
      else if (strengthPct >= 50) { tier = "STRONG"; cls += " high"; }
      else if (strengthPct >= 22) { tier = "MODERATE"; cls += " mid"; }
      else if (strengthPct >= 4) { tier = "GENTLE"; cls += " low"; }
      bmStrengthTier.textContent = tier;
      bmStrengthTier.className = cls;
    }
    if (bmExplainEl) {
      if (Math.abs(dAlpha) < 0.01) {
        bmExplainEl.textContent = `Control test: Both layers are ${pair.aName} (same α). They expand equally, so the strip stays perfectly straight!`;
      } else if (Math.abs(dT) < 1) {
        bmExplainEl.textContent = `At room temperature (25°C), ΔT = 0°C. Slide Temp up or click Heat 120°C / Cool 0°C to watch differential bending!`;
      } else if (dT > 0) {
        const longer = dAlpha > 0 ? pair.aName : pair.bName;
        const shorter = dAlpha > 0 ? pair.bName : pair.aName;
        bmExplainEl.textContent = `Heated (+${Math.round(dT)}°C): ${longer} expands more than ${shorter}, forcing the bonded strip to bend toward the ${shorter} side.`;
      } else {
        const shrinksMore = dAlpha > 0 ? pair.aName : pair.bName;
        const staysLonger = dAlpha > 0 ? pair.bName : pair.aName;
        bmExplainEl.textContent = `Cooled (${Math.round(dT)}°C): ${shrinksMore} shrinks more than ${staysLonger}, reversing the curve toward the ${shrinksMore} side!`;
      }
    }

    const w = bimetalCanvas.width;
    const h = bimetalCanvas.height;
    bmCtx.clearRect(0, 0, w, h);

    // Background subtly shifts cool blue when cold, warm peach when hot
    const bgGrad = bmCtx.createLinearGradient(0, 0, 0, h);
    if (dT < -3) {
      const c = clamp(Math.abs(dT) / 25, 0, 1);
      bgGrad.addColorStop(0, `rgba(210, 236, 255, ${0.4 + c * 0.45})`);
      bgGrad.addColorStop(1, "#f8fbfe");
    } else if (dT > 3) {
      const c = clamp(dT / 95, 0, 1);
      bgGrad.addColorStop(0, `rgba(255, 218, 198, ${0.28 + c * 0.55})`);
      bgGrad.addColorStop(1, "#fffaf6");
    } else {
      bgGrad.addColorStop(0, "#eef6fb");
      bgGrad.addColorStop(1, "#f8fbfe");
    }
    bmCtx.fillStyle = bgGrad;
    bmCtx.fillRect(0, 0, w, h);

    // Subtle measurement grid
    bmCtx.strokeStyle = "rgba(23, 48, 66, 0.06)";
    bmCtx.lineWidth = 1;
    bmCtx.beginPath();
    for (let gx = 20; gx < w; gx += 20) {
      bmCtx.moveTo(gx, 0);
      bmCtx.lineTo(gx, h);
    }
    for (let gy = 20; gy < h; gy += 20) {
      bmCtx.moveTo(0, gy);
      bmCtx.lineTo(w, gy);
    }
    bmCtx.stroke();

    // === Top Half: Bonded Bimetallic Strip Bending into True Circular Arc ===
    const anchorX = 160;
    const anchorY = 148;
    const stripLen = 104 * lenRatio;
    const clampedStubLen = 104 - stripLen;
    const layerThick = 11;

    // Rotate entire strip assembly by adjustable mount angle!
    bmCtx.save();
    bmCtx.translate(anchorX, anchorY);
    bmCtx.rotate(mountRad);

    // Clamped stub showing portion tucked behind the clamp when Free Length < 100%
    if (clampedStubLen > 2) {
      bmCtx.fillStyle = "rgba(43, 74, 94, 0.25)";
      bmCtx.fillRect(-layerThick, 2, layerThick, Math.min(22, clampedStubLen));
      bmCtx.fillStyle = "rgba(110, 134, 153, 0.25)";
      bmCtx.fillRect(0, 2, layerThick, Math.min(22, clampedStubLen));
    }

    // Adjustable brass mounting clamp
    bmCtx.fillStyle = "#2b4a5e";
    bmCtx.strokeStyle = "#e8b343";
    bmCtx.lineWidth = 2;
    bmCtx.beginPath();
    bmCtx.roundRect(-30, -2, 60, 15, 4);
    bmCtx.fill();
    bmCtx.stroke();

    // Reference straight dashed axis (shows ΔT = 0 position at current mount angle)
    bmCtx.save();
    bmCtx.strokeStyle = "rgba(23, 48, 66, 0.22)";
    bmCtx.lineWidth = 1.4;
    bmCtx.setLineDash([4, 4]);
    bmCtx.beginPath();
    bmCtx.moveTo(0, 0);
    bmCtx.lineTo(0, -stripLen - 12);
    bmCtx.stroke();
    bmCtx.setLineDash([]);
    bmCtx.restore();

    // Sample points along circular arc of angle bendRad (in clamp-local coordinates)
    const segs = 28;
    const ptsA = [];
    const ptsB = [];
    const ptsMid = [];
    const halfT = layerThick * 0.5;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const s = u * stripLen;
      let cx, cy, nx, ny;
      if (Math.abs(smoothedBendRad) < 0.008) {
        cx = 0;
        cy = -s;
        nx = -1;
        ny = 0;
      } else {
        const R = stripLen / smoothedBendRad; // signed radius of curvature
        const theta = smoothedBendRad * u;
        cx = R * (1 - Math.cos(theta));
        cy = -R * Math.sin(theta);
        nx = -Math.cos(theta);
        ny = Math.sin(theta);
      }
      ptsMid.push({ x: cx, y: cy, nx, ny });
      ptsA.push({ x: cx + nx * halfT, y: cy + ny * halfT });
      ptsB.push({ x: cx - nx * halfT, y: cy - ny * halfT });
    }

    // Draw Layer A (left side of straight strip)
    bmCtx.lineCap = "butt";
    bmCtx.lineJoin = "round";
    bmCtx.strokeStyle = pair.aColor;
    bmCtx.lineWidth = layerThick;
    bmCtx.beginPath();
    ptsA.forEach((p, idx) => (idx === 0 ? bmCtx.moveTo(p.x, p.y) : bmCtx.lineTo(p.x, p.y)));
    bmCtx.stroke();

    // Draw Layer B (right side of straight strip)
    bmCtx.strokeStyle = pair.bColor;
    bmCtx.lineWidth = layerThick;
    bmCtx.beginPath();
    ptsB.forEach((p, idx) => (idx === 0 ? bmCtx.moveTo(p.x, p.y) : bmCtx.lineTo(p.x, p.y)));
    bmCtx.stroke();

    // Bonded weld seam
    bmCtx.strokeStyle = "rgba(23, 48, 66, 0.55)";
    bmCtx.lineWidth = 1.4;
    bmCtx.beginPath();
    ptsMid.forEach((p, idx) => (idx === 0 ? bmCtx.moveTo(p.x, p.y) : bmCtx.lineTo(p.x, p.y)));
    bmCtx.stroke();

    // Vibrating atomic lattice dots (jiggle faster with temperature!)
    const jiggleAmp = 0.4 + clamp(heatTemp / 120, 0, 1) * 1.9;
    const jiggleFreq = 6 + clamp(heatTemp / 120, 0, 1) * 18;
    for (const atom of LAB_ATOMS) {
      const idx = Math.min(segs, Math.round(atom.u * segs));
      const base = atom.row === 0 ? ptsA[idx] : ptsB[idx];
      const jx = Math.sin(elapsed * jiggleFreq + atom.phase) * jiggleAmp;
      const jy = Math.cos(elapsed * jiggleFreq * 1.13 + atom.phase) * jiggleAmp;
      bmCtx.fillStyle = atom.row === 0 ? "rgba(255, 255, 255, 0.8)" : "rgba(255, 238, 200, 0.72)";
      bmCtx.beginPath();
      bmCtx.arc(base.x + jx, base.y + jy, 1.8, 0, Math.PI * 2);
      bmCtx.fill();
    }

    // Bending direction arrow & contact pin threshold markers in the lab
    const contactR = stripLen * 0.92;
    const pinDefs = [
      { deg: 14, col: "#e58e26", latched: LATCHES[1].latched },
      { deg: 30, col: "#e75c54", latched: LATCHES[2].latched },
    ];
    for (const pd of pinDefs) {
      const a = (pd.deg * Math.PI) / 180;
      const px = Math.sin(a) * contactR;
      const py = -Math.cos(a) * contactR;
      bmCtx.fillStyle = pd.latched ? pd.col : "#ffffff";
      bmCtx.strokeStyle = pd.col;
      bmCtx.lineWidth = 2;
      bmCtx.beginPath();
      bmCtx.arc(px, py, pd.latched ? 5 : 4, 0, Math.PI * 2);
      bmCtx.fill();
      bmCtx.stroke();
    }

    const tip = ptsMid[segs];
    if (Math.abs(bendDeg) >= 3) {
      bmCtx.strokeStyle = "#e75c54";
      bmCtx.fillStyle = "#e75c54";
      bmCtx.lineWidth = 2;
      bmCtx.beginPath();
      bmCtx.moveTo(0, -stripLen * 0.72);
      bmCtx.quadraticCurveTo(tip.x * 0.5, -stripLen * 0.92, tip.x, tip.y);
      bmCtx.stroke();
      bmCtx.beginPath();
      bmCtx.arc(tip.x, tip.y, 3.5, 0, Math.PI * 2);
      bmCtx.fill();
    }
    bmCtx.restore();

    // Metal side legend labels at top corners
    bmCtx.save();
    bmCtx.font = "800 10px ui-sans-serif, system-ui, sans-serif";
    bmCtx.textBaseline = "middle";
    bmCtx.textAlign = "left";
    bmCtx.fillStyle = pair.aColor;
    bmCtx.fillRect(10, 12, 10, 10);
    bmCtx.strokeStyle = pair.aRim;
    bmCtx.lineWidth = 1;
    bmCtx.strokeRect(10, 12, 10, 10);
    bmCtx.fillStyle = "#173042";
    bmCtx.fillText(`${pair.aName} (α=${pair.aAlpha})`, 24, 17);

    bmCtx.fillStyle = pair.bColor;
    bmCtx.fillRect(10, 27, 10, 10);
    bmCtx.strokeStyle = pair.bRim;
    bmCtx.strokeRect(10, 27, 10, 10);
    bmCtx.fillStyle = "#173042";
    bmCtx.fillText(`${pair.bName} (α=${pair.bAlpha})`, 24, 32);

    // Live temperature stamp top-right
    bmCtx.textAlign = "right";
    bmCtx.font = "900 13px ui-monospace, Consolas, monospace";
    bmCtx.fillStyle = dT > 8 ? "#d94f3d" : dT < -3 ? "#0e7fc4" : "#365063";
    bmCtx.fillText(`${Math.round(heatTemp)}°C`, w - 12, 19);
    bmCtx.restore();

    // === Bottom Section: Unbonded Comparison Bars (Magnified ΔL) ===
    const barX = 76;
    const baseBarW = 160;
    const scaleMag = 32000; // visual magnification so micro-strain ΔL/L0 reads clearly!
    const lenA = clamp(baseBarW + expA * scaleMag, 95, 226);
    const lenB = clamp(baseBarW + expB * scaleMag, 95, 226);

    bmCtx.save();
    bmCtx.fillStyle = "rgba(23, 48, 66, 0.05)";
    bmCtx.fillRect(0, 170, w, 62);
    bmCtx.strokeStyle = "rgba(23, 48, 66, 0.12)";
    bmCtx.beginPath();
    bmCtx.moveTo(0, 170);
    bmCtx.lineTo(w, 170);
    bmCtx.stroke();

    bmCtx.font = "800 9px ui-monospace, Consolas, monospace";
    bmCtx.fillStyle = "#4e6b7e";
    bmCtx.textAlign = "left";
    bmCtx.fillText("IF SEPARATED (EXAGGERATED LENGTH ΔL):", 10, 181);

    // L0 reference dashed vertical line
    bmCtx.strokeStyle = "rgba(23, 48, 66, 0.35)";
    bmCtx.setLineDash([3, 3]);
    bmCtx.beginPath();
    bmCtx.moveTo(barX + baseBarW, 188);
    bmCtx.lineTo(barX + baseBarW, 225);
    bmCtx.stroke();
    bmCtx.setLineDash([]);

    // Bar A
    bmCtx.fillStyle = "#173042";
    bmCtx.font = "800 10px ui-sans-serif, system-ui, sans-serif";
    bmCtx.textAlign = "right";
    bmCtx.fillText(pair.aName, barX - 6, 198);
    bmCtx.fillStyle = pair.aColor;
    bmCtx.strokeStyle = pair.aRim;
    bmCtx.lineWidth = 1.2;
    bmCtx.beginPath();
    bmCtx.roundRect(barX, 191, lenA, 12, 3);
    bmCtx.fill();
    bmCtx.stroke();

    // Bar B
    bmCtx.fillStyle = "#173042";
    bmCtx.fillText(pair.bName, barX - 6, 217);
    bmCtx.fillStyle = pair.bColor;
    bmCtx.strokeStyle = pair.bRim;
    bmCtx.beginPath();
    bmCtx.roundRect(barX, 210, lenB, 12, 3);
    bmCtx.fill();
    bmCtx.stroke();

    // Exact micro-strain readouts on far right
    bmCtx.textAlign = "right";
    bmCtx.font = "800 9.5px ui-monospace, Consolas, monospace";
    bmCtx.fillStyle = "#173042";
    bmCtx.fillText(`${expA >= 0 ? "+" : ""}${(expA * 1000).toFixed(2)}mm/m`, w - 8, 198);
    bmCtx.fillText(`${expB >= 0 ? "+" : ""}${(expB * 1000).toFixed(2)}mm/m`, w - 8, 217);
    bmCtx.restore();
  }

  function drawCircuitLatches() {
    ctx.save();

    // Copper trace wires connecting each latch to its target sculpture mechanism
    for (const l of LATCHES) {
      ctx.strokeStyle = l.latched ? l.color : "rgba(43, 74, 94, 0.28)";
      ctx.lineWidth = l.latched ? 3.5 : 2;
      ctx.setLineDash(l.latched ? [8, 8] : [4, 6]);
      if (l.latched) ctx.lineDashOffset = -elapsed * 56;
      ctx.beginPath();
      ctx.moveTo(l.x + 28, l.y);
      ctx.lineTo(l.wireEnd.x, l.wireEnd.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Vertical latch relay panel positioned cleanly below belt & left of Gear 1
    ctx.fillStyle = "rgba(26, 46, 61, 0.92)";
    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(274, 430, 92, 134, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffdf8c";
    ctx.font = "900 7.5px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("CIRCUIT LATCHES", 320, 441);

    // Each individual snap-contact latch switch
    for (const l of LATCHES) {
      const lx = l.x;
      const ly = l.y;

      // Latch plate
      ctx.fillStyle = l.latched ? l.color + "33" : "rgba(255,255,255,0.06)";
      ctx.strokeStyle = l.latched ? l.color : "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(lx - 37, ly - 16, 80, 32, 7);
      ctx.fill();
      ctx.stroke();

      // Contact bridge arm (open = angled up, latched = snapped flat closed!)
      ctx.strokeStyle = l.latched ? "#ffffff" : "#93a8b8";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx - 26, ly + 4);
      ctx.lineTo(lx - 4, l.latched ? ly + 4 : ly - 6);
      ctx.stroke();

      // Terminal pin dot
      ctx.fillStyle = l.latched ? l.color : "#6e8699";
      if (l.latched) {
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 10 + l.flash * 14;
      }
      ctx.beginPath();
      ctx.arc(lx - 4, ly + 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Latch text & live state
      ctx.textAlign = "left";
      ctx.fillStyle = "#eef5fb";
      ctx.font = "900 8.5px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(l.label, lx + 4, ly - 3);
      ctx.fillStyle = l.latched ? l.color : "#9fb3c4";
      ctx.font = "800 7.5px ui-monospace, Consolas, monospace";
      ctx.fillText(l.latched ? "LATCHED ●" : l.reqText, lx + 4, ly + 8);
    }

    // Electric snap sparks when a latch triggers!
    for (const sp of latchSparks) {
      ctx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawTideFlood() {
    if (tideSurfaceY >= STAGE_H + 16) return;

    ctx.save();
    const grad = ctx.createLinearGradient(0, tideSurfaceY, 0, STAGE_H + 40);
    grad.addColorStop(0, "rgba(38, 198, 218, 0.56)");
    grad.addColorStop(0.45, "rgba(14, 154, 167, 0.72)");
    grad.addColorStop(1, "rgba(9, 98, 112, 0.84)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(-400, STAGE_H + 80);
    for (let x = -400; x <= STAGE_W + 400; x += 28) {
      const wave = Math.sin(elapsed * 4.5 + x * 0.03) * 4.5;
      ctx.lineTo(x, tideSurfaceY + wave);
    }
    ctx.lineTo(STAGE_W + 400, STAGE_H + 80);
    ctx.closePath();
    ctx.fill();

    // Bright water surface foam line
    ctx.strokeStyle = "rgba(230, 252, 255, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -400; x <= STAGE_W + 400; x += 28) {
      const wave = Math.sin(elapsed * 4.5 + x * 0.03) * 4.5;
      if (x === -400) ctx.moveTo(x, tideSurfaceY + wave);
      else ctx.lineTo(x, tideSurfaceY + wave);
    }
    ctx.stroke();

    // Status pill when levers are submerged
    if (leversSubmerged) {
      ctx.fillStyle = "rgba(13, 62, 74, 0.88)";
      ctx.strokeStyle = "#7ce8f5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(STAGE_W * 0.5 - 120, tideSurfaceY - 34, 240, 26, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e6fbff";
      ctx.font = "900 11px ui-monospace, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("HIGH TIDE • LEVERS SUBMERGED", STAGE_W * 0.5, tideSurfaceY - 21);
    }
    ctx.restore();
  }

  function render() {
    drawSkyAndBackdrop();

    ctx.save();
    ctx.translate(stageX, stageY);
    ctx.scale(stageScale, stageScale);

    drawStageEnvironment();

    for (const p of PARTS) drawHighlightHalo(p.id);

    drawDriveBeltAndFrames();
    drawCircuitLatches();
    drawWindTower();
    drawGearTrainAndPump();
    drawTank(UPPER_TANK, upperLevel, upperSlosh, upperBubbles, "UPPER");
    drawTank(LOWER_TANK, lowerLevel, lowerSlosh, lowerBubbles, "BASIN");
    drawSpillwayAndTurbine();
    drawControlConsole();
    drawTideFlood();
    drawEnergyFlowOverlay();
    drawEducationalLabels();

    ctx.restore();

    renderBimetalLab();
  }

  function loop(now) {
    if (!lastTime) lastTime = now;
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (!paused && dt > 0.0001) {
      update(dt);
    }
    render();
    requestAnimationFrame(loop);
  }

  // ===== CONTROLS & EVENTS =====
  function selectDifficulty(key) {
    if (!DIFFICULTIES[key]) return;
    difficulty = key;
    const cfg = DIFFICULTIES[key];
    metricDiff.textContent = cfg.name;
    btnMenu.classList.remove("tutorial", "easy", "medium", "hard", "challenge");
    btnMenu.classList.add(key);
    diffGoalLine.innerHTML = cfg.goalHtml;
    for (const card of diffCards) {
      const isSelected = card.dataset.diff === key;
      card.classList.toggle("selected", isSelected);
      card.setAttribute("aria-checked", String(isSelected));
    }
  }

  function setWindSpeed(v) {
    baseWindSpeed = clamp(v, 0, 20);
    windSlider.value = String(baseWindSpeed);
    windLabelVal.textContent = `${baseWindSpeed.toFixed(1)} m/s`;
  }

  function setHeatTemp(v) {
    heatTemp = clamp(v, 0, 120);
    heatSlider.value = String(Math.round(heatTemp));
    heatLabelVal.textContent = `${Math.round(heatTemp)}°C • ${thermalTrend}`;
  }

  function cycleThermalRate() {
    thermalRateMul = thermalRateMul === 1 ? 2 : thermalRateMul === 2 ? 4 : 1;
    btnThermalRate.textContent = `${thermalRateMul}×`;
  }

  function selectMetalPair(key) {
    if (!METAL_PAIRS[key]) return;
    selectedPairKey = key;
    for (const btn of metalBtns) {
      btn.classList.toggle("active", btn.dataset.pair === key);
    }
    renderBimetalLab();
  }

  function toggleBimetalLab(force) {
    showBimetalLab = force === undefined ? !showBimetalLab : Boolean(force);
    bimetalPanel.classList.toggle("hidden", !showBimetalLab);
    syncToggleBtn(btnBimetal, showBimetalLab);
    if (showBimetalLab) {
      // Keep only one left-side floating panel open at a time for clean visual clarity
      selectedPart = null;
      inspCard.classList.add("hidden");
      renderBimetalLab();
    }
  }

  function syncClutchBtn() {
    btnClutch.textContent = `Clutch: ${gearClutch.toFixed(1)}×`;
  }

  function cycleClutch() {
    gearClutch = gearClutch < 0.8 ? 1.0 : gearClutch < 1.2 ? 1.5 : 0.6;
    syncClutchBtn();
  }

  function setStripMountAngle(deg) {
    stripMountAngleDeg = clamp(deg, -60, 60);
    if (stripAngleSlider) stripAngleSlider.value = String(Math.round(stripMountAngleDeg));
    if (stripAngleVal) stripAngleVal.textContent = `${Math.round(stripMountAngleDeg)}°`;
  }

  function setStripFreeLen(pct) {
    stripFreeLenPct = clamp(pct, 40, 100);
    if (stripLenSlider) stripLenSlider.value = String(Math.round(stripFreeLenPct));
    if (stripLenVal) stripLenVal.textContent = `${Math.round(stripFreeLenPct)}%`;
  }

  function resetSystem() {
    const cfg = DIFFICULTIES[difficulty];
    setWindSpeed(cfg.baseWind);
    setHeatTemp(35);
    setStripMountAngle(0);
    setStripFreeLen(100);
    gearClutch = 1.0;
    syncClutchBtn();
    valveAmount = 1.0;
    valveOpen = true;
    syncToggleBtn(btnValve, true, "Spillway: 100%");
    gustBoost = 0;
    gustPull = 0;
    manualBend = 0;
    bendVelocity = 0;
    gearOmega = 0;
    crankMomentum = 0;
    crankKE = 0;
    crankTrail.length = 0;
    resetLatches();
    upperLevel = 0.46;
    lowerLevel = 0.62;
    windMode = 0;
    weatherState = "BREEZE";
    weatherTimer = 5.5;
    weatherTargetMul = 1.0;
    weatherCurrentMul = 1.0;
    crankStalled = false;
    tideTimer = 0;
    tideSurfaceY = STAGE_H + 30;
    leversSubmerged = false;
    levelCompleted = false;
    levelFailed = false;
    overheatTimer = 0;
    stallTimer = 0;
    floodedControlAttempts = 0;
    if (victoryOverlay) victoryOverlay.classList.add("hidden");
    if (failureOverlay) failureOverlay.classList.add("hidden");
    btnDir.textContent = `Mode: ${WIND_MODES[windMode]}`;
  }

  function startSimulation() {
    const cfg = DIFFICULTIES[difficulty];
    setWindSpeed(cfg.baseWind);
    menuOpen = false;
    paused = false;
    btnPause.setAttribute("aria-pressed", "false");
    iconPause.classList.remove("hidden");
    iconPlay.classList.add("hidden");
    startOverlay.classList.add("hidden");
    tutorialActive = difficulty === "tutorial";
    tutorialStep = 0;
    if (tutorialCard) tutorialCard.classList.toggle("hidden", !tutorialActive);
    challengeActive = difficulty === "challenge";
    chDone1 = false;
    chDone2 = false;
    chDone3 = false;
    levelCompleted = false;
    levelFailed = false;
    overheatTimer = 0;
    stallTimer = 0;
    floodedControlAttempts = 0;
    if (victoryOverlay) victoryOverlay.classList.add("hidden");
    if (failureOverlay) failureOverlay.classList.add("hidden");
    if (challengeCard) challengeCard.classList.toggle("hidden", !challengeActive);
    if (tutorialActive || challengeActive) {
      resetSystem();
      updateTutorial();
      updateChallenge();
    }
    if (!muted) {
      audio.enable();
      audio.chime(0.9);
    }
  }

  function openMenu() {
    menuOpen = true;
    startOverlay.classList.remove("hidden");
  }

  for (const card of diffCards) {
    card.addEventListener("click", () => selectDifficulty(card.dataset.diff));
  }
  btnPlayStart.addEventListener("click", startSimulation);
  btnMenu.addEventListener("click", openMenu);

  function syncToggleBtn(btn, active, label) {
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
    if (label) btn.textContent = label;
  }

  windSlider.addEventListener("input", () => {
    setWindSpeed(parseFloat(windSlider.value));
  });

  heatSlider.addEventListener("input", () => {
    setHeatTemp(parseFloat(heatSlider.value));
  });

  btnClutch.addEventListener("click", cycleClutch);
  btnReset.addEventListener("click", resetSystem);
  if (btnResetLatches) btnResetLatches.addEventListener("click", resetLatches);
  if (btnVicContinue) {
    btnVicContinue.addEventListener("click", () => {
      if (victoryOverlay) victoryOverlay.classList.add("hidden");
    });
  }
  if (btnVicMenu) {
    btnVicMenu.addEventListener("click", () => {
      if (victoryOverlay) victoryOverlay.classList.add("hidden");
      openMenu();
    });
  }
  if (btnFailRestart) {
    btnFailRestart.addEventListener("click", () => {
      paused = false;
      resetSystem();
    });
  }
  if (btnFailMenu) {
    btnFailMenu.addEventListener("click", () => {
      if (failureOverlay) failureOverlay.classList.add("hidden");
      paused = false;
      resetSystem();
      openMenu();
    });
  }
  if (btnTutSkip) {
    btnTutSkip.addEventListener("click", () => {
      tutorialActive = false;
      if (tutorialCard) tutorialCard.classList.add("hidden");
    });
  }
  btnBimetal.addEventListener("click", () => toggleBimetalLab());
  btnCloseBimetal.addEventListener("click", () => toggleBimetalLab(false));
  btnTempCold.addEventListener("click", () => setHeatTemp(0));
  btnTempRoom.addEventListener("click", () => setHeatTemp(25));
  btnTempHot.addEventListener("click", () => setHeatTemp(120));
  btnThermalRate.addEventListener("click", cycleThermalRate);

  // Cool & Heat buttons: click nudges ±5°C, press-and-hold ramps continuously!
  btnCoolStep.addEventListener("click", () => setHeatTemp(heatTemp - 5));
  btnHeatStep.addEventListener("click", () => setHeatTemp(heatTemp + 5));
  btnCoolStep.addEventListener("pointerdown", () => { activeThermalHold = -1; });
  btnHeatStep.addEventListener("pointerdown", () => { activeThermalHold = 1; });
  const stopThermalHold = () => { activeThermalHold = 0; };
  window.addEventListener("pointerup", stopThermalHold);
  window.addEventListener("pointercancel", stopThermalHold);
  window.addEventListener("blur", stopThermalHold);
  for (const btn of metalBtns) {
    btn.addEventListener("click", () => selectMetalPair(btn.dataset.pair));
  }
  if (stripAngleSlider) {
    stripAngleSlider.addEventListener("input", () => setStripMountAngle(parseFloat(stripAngleSlider.value)));
  }
  if (stripLenSlider) {
    stripLenSlider.addEventListener("input", () => setStripFreeLen(parseFloat(stripLenSlider.value)));
  }

  // Direct drag positioning on the Bimetallic Lab canvas (X = mount angle, Y = free length!)
  if (bimetalCanvas) {
    let bmDragging = false;
    let bmStartX = 0;
    let bmStartY = 0;
    let bmStartAngle = 0;
    let bmStartLen = 100;
    bimetalCanvas.addEventListener("pointerdown", (e) => {
      bmDragging = true;
      bmStartX = e.clientX;
      bmStartY = e.clientY;
      bmStartAngle = stripMountAngleDeg;
      bmStartLen = stripFreeLenPct;
      if (bimetalCanvas.setPointerCapture) {
        try { bimetalCanvas.setPointerCapture(e.pointerId); } catch {}
      }
      e.preventDefault();
    });
    bimetalCanvas.addEventListener("pointermove", (e) => {
      if (!bmDragging) return;
      setStripMountAngle(bmStartAngle + (e.clientX - bmStartX) * 0.65);
      setStripFreeLen(bmStartLen - (e.clientY - bmStartY) * 0.45);
    });
    const stopBmDrag = (e) => {
      bmDragging = false;
      if (e && bimetalCanvas.releasePointerCapture) {
        try { bimetalCanvas.releasePointerCapture(e.pointerId); } catch {}
      }
    };
    bimetalCanvas.addEventListener("pointerup", stopBmDrag);
    bimetalCanvas.addEventListener("pointercancel", stopBmDrag);
  }

  btnGust.addEventListener("click", () => {
    gustBoost = Math.min(12, gustBoost + 7.5);
    audio.enable();
    audio.chime(1.2);
  });

  btnDir.addEventListener("click", () => {
    windMode = (windMode + 1) % WIND_MODES.length;
    btnDir.textContent = `Mode: ${WIND_MODES[windMode]}`;
  });

  btnValve.addEventListener("click", () => {
    if (valveOpen && valveAmount > 0.05) {
      valveOpen = false;
      valveAmount = 0;
    } else {
      valveOpen = true;
      valveAmount = 1;
    }
    syncToggleBtn(btnValve, valveOpen, `Spillway: ${valveOpen ? "100%" : "Closed"}`);
  });

  btnFlow.addEventListener("click", () => {
    showFlow = !showFlow;
    syncToggleBtn(btnFlow, showFlow);
  });

  btnLabels.addEventListener("click", () => {
    showLabels = !showLabels;
    syncToggleBtn(btnLabels, showLabels);
  });

  btnMute.addEventListener("click", () => {
    muted = !muted;
    btnMute.setAttribute("aria-pressed", String(!muted));
    iconSoundOn.classList.toggle("hidden", muted);
    iconSoundOff.classList.toggle("hidden", !muted);
    if (!muted) {
      audio.enable();
      audio.chime(0.8);
    }
  });

  function togglePause() {
    paused = !paused;
    btnPause.setAttribute("aria-pressed", String(paused));
    iconPause.classList.toggle("hidden", paused);
    iconPlay.classList.toggle("hidden", !paused);
    audio.update(windSpeed, 0);
  }

  btnPause.addEventListener("click", togglePause);
  btnCloseInsp.addEventListener("click", () => {
    selectedPart = null;
    inspCard.classList.add("hidden");
  });

  // Unified pointer events so levers & metallic strips drag smoothly with mouse, touch, or stylus
  let pointerMovedDuringDrag = false;
  let stripDragStartX = 0;
  let stripDragStartBend = 0;

  canvas.addEventListener("pointerdown", (e) => {
    if (menuOpen) return;
    const pt = screenToStage(e.clientX, e.clientY);
    const lv = findLeverAt(pt.x, pt.y);
    if (lv && leversSubmerged) {
      floodedControlAttempts += 1;
      if (floodedControlAttempts >= 2) {
        triggerFailure(
          "Controls <span>Flooded!</span>",
          "The lower control levers were submerged by the rising tide and became inaccessible."
        );
      }
      return;
    }
    if (lv && !leversSubmerged) {
      activeLever = lv.id;
      pointerMovedDuringDrag = true;
      updateLeverFromPoint(lv, pt.x);
      canvas.classList.add("grabbing");
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      }
      if (!muted) audio.enable();
      e.preventDefault();
      return;
    }

    // Direct mouse/touch drag on the metallic wind strips bends them!
    const stripsPart = PARTS[0];
    if (
      pt.x >= stripsPart.x &&
      pt.x <= stripsPart.x + stripsPart.w &&
      pt.y >= stripsPart.y &&
      pt.y <= stripsPart.y + stripsPart.h
    ) {
      bendingStrips = true;
      stripDragStartX = pt.x;
      stripDragStartBend = manualBend;
      pointerMovedDuringDrag = false;
      canvas.classList.add("grabbing");
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      }
      if (!muted) audio.enable();
      return;
    }

    pointerMovedDuringDrag = false;
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = screenToStage(e.clientX, e.clientY);
    if (activeLever) {
      const lv = LEVERS.find((item) => item.id === activeLever);
      if (lv) updateLeverFromPoint(lv, pt.x);
      return;
    }
    if (bendingStrips) {
      const dx = pt.x - stripDragStartX;
      if (Math.abs(dx) > 6) pointerMovedDuringDrag = true;
      manualBend = clamp(stripDragStartBend + dx / 130, -1, 1);
      bendVelocity = 0;
      return;
    }
    const lv = findLeverAt(pt.x, pt.y);
    hoveredLever = lv && !leversSubmerged ? lv.id : null;
    if (lv && !leversSubmerged) {
      hoveredPart = null;
      canvas.classList.add("grabbable");
      canvas.classList.remove("clickable");
    } else {
      hoveredPart = findPartAt(pt.x, pt.y);
      canvas.classList.toggle("grabbable", hoveredPart === "strips");
      canvas.classList.toggle("clickable", Boolean(hoveredPart) && hoveredPart !== "strips");
    }
  });

  function releaseLever(e) {
    if (bendingStrips) {
      bendingStrips = false;
      if (Math.abs(manualBend) > 0.25) {
        gustBoost = Math.min(12, gustBoost + Math.abs(manualBend) * 4.5);
        audio.chime(0.6 + Math.abs(manualBend) * 0.5);
      }
      canvas.classList.remove("grabbing");
      if (e && canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch {}
      }
      return;
    }
    if (!activeLever) return;
    if (activeLever === "gust") {
      // Pull & snap launches a gust boost scaled by how far the lever was pulled!
      const boost = Math.max(5.5, gustPull * 11.5);
      gustBoost = Math.min(14, gustBoost + boost);
      audio.enable();
      audio.chime(0.8 + gustPull * 0.6);
    }
    activeLever = null;
    canvas.classList.remove("grabbing");
    if (e && canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
    }
  }

  // Mouse wheel adjusts Wind Speed (or Strip Heat when holding Shift)
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (menuOpen) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      if (e.shiftKey) {
        setHeatTemp(heatTemp + delta * 5);
      } else {
        setWindSpeed(baseWindSpeed + delta * 0.5);
      }
    },
    { passive: false }
  );

  canvas.addEventListener("pointerup", releaseLever);
  canvas.addEventListener("pointercancel", releaseLever);

  canvas.addEventListener("pointerleave", () => {
    if (!activeLever) {
      hoveredLever = null;
      hoveredPart = null;
      canvas.classList.remove("clickable", "grabbable");
    }
  });

  canvas.addEventListener("click", (e) => {
    if (menuOpen) return;
    if (pointerMovedDuringDrag) {
      pointerMovedDuringDrag = false;
      return;
    }
    const pt = screenToStage(e.clientX, e.clientY);
    if (findLeverAt(pt.x, pt.y)) return;
    const hit = findPartAt(pt.x, pt.y);
    if (hit) {
      openInspector(hit);
      if (!muted) {
        audio.enable();
        audio.chime(0.75);
      }
    } else {
      selectedPart = null;
      inspCard.classList.add("hidden");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && e.target.tagName === "INPUT") return;
    if (menuOpen) {
      if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        startSimulation();
      }
      return;
    }

    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "BracketLeft", "BracketRight", "Space"].includes(e.code)
    ) {
      e.preventDefault();
    }
    heldKeys.add(e.code);

    if (e.code === "Space") {
      togglePause();
    } else if (e.code === "KeyG") {
      btnGust.click();
    } else if (e.code === "KeyC") {
      cycleClutch();
    } else if (e.code === "KeyD") {
      btnDir.click();
    } else if (e.code === "KeyV") {
      btnValve.click();
    } else if (e.code === "KeyE") {
      btnFlow.click();
    } else if (e.code === "KeyL") {
      btnLabels.click();
    } else if (e.code === "KeyB") {
      toggleBimetalLab();
    } else if (e.code === "KeyT") {
      cycleThermalRate();
    } else if (e.code === "KeyU") {
      resetLatches();
    } else if (e.code === "Digit1") {
      selectMetalPair("brass-steel");
    } else if (e.code === "Digit2") {
      selectMetalPair("al-invar");
    } else if (e.code === "Digit3") {
      selectMetalPair("cu-ni");
    } else if (e.code === "Digit4") {
      selectMetalPair("steel-steel");
    } else if (e.code === "Digit5") {
      selectMetalPair("invar-brass");
    } else if (e.code === "KeyM") {
      btnMute.click();
    } else if (e.code === "KeyR") {
      resetSystem();
    } else if (e.code === "Escape") {
      selectedPart = null;
      inspCard.classList.add("hidden");
    }
  });

  window.addEventListener("keyup", (e) => {
    heldKeys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    heldKeys.clear();
  });

  window.addEventListener("resize", resize);

  // Start state
  selectDifficulty("medium");
  iconSoundOn.classList.add("hidden");
  iconSoundOff.classList.remove("hidden");
  initParticles();
  resize();
  requestAnimationFrame(loop);
})();
