const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const foodCountEl = document.getElementById("food-count");
const escortCountEl = document.getElementById("escort-count");
const rescuedCountEl = document.getElementById("rescued-count");
const deliveredCountEl = document.getElementById("delivered-count");

const invTotalEl = document.getElementById("inv-total");
const invCollectedEl = document.getElementById("inv-collected");
const invRemainingEl = document.getElementById("inv-remaining");
const invSlotCarriedEl = document.getElementById("inv-slot-carried");
const invSlotDistributedEl = document.getElementById("inv-slot-distributed");
const invSlotDeliveredEl = document.getElementById("inv-slot-delivered");
const invSlotCratesEl = document.getElementById("inv-slot-crates");
const restartBtn = document.getElementById("restart-btn");
const menuBtn = document.getElementById("menu-btn");

const menuOverlay = document.getElementById("menu-overlay");
const mainMenuPanel = document.getElementById("main-menu");
const levelsPanel = document.getElementById("levels-panel");
const howtoPanel = document.getElementById("howto-panel");
const settingsPanel = document.getElementById("settings-panel");
const levelGrid = document.getElementById("level-grid");
const selectedLevelLabel = document.getElementById("selected-level-label");

const btnPlay = document.getElementById("btn-play");
const btnLevels = document.getElementById("btn-levels");
const btnHowto = document.getElementById("btn-howto");
const btnSettings = document.getElementById("btn-settings");
const btnPlaySelected = document.getElementById("btn-play-selected");

const settingSpeed = document.getElementById("setting-speed");
const settingGrid = document.getElementById("setting-grid");
const settingLabels = document.getElementById("setting-labels");
const settingSound = document.getElementById("setting-sound");

const WORLD_W = canvas.width;
const WORLD_H = canvas.height;
const TILE = 40;

const keys = new Set();

const rescueArea = {
  x: 34,
  y: 34,
  w: 176,
  h: 136,
};

const settings = {
  playerSpeed: 220,
  showGrid: false,
  showLabels: true,
  soundEnabled: true,
};

// Static camp scenery (single-screen layout)
const campRoads = [
  // Main horizontal road from rescue zone to east camp
  { x: 205, y: 86, w: 710, h: 52 },
  // Vertical spine down the middle crossroads
  { x: 454, y: 86, w: 54, h: 456 },
  // Lower horizontal road connecting south tents
  { x: 110, y: 428, w: 790, h: 48 },
  // West connector from rescue zone southwards
  { x: 102, y: 165, w: 48, h: 311 },
  // East connector road
  { x: 850, y: 86, w: 50, h: 390 },
];

const damagedTents = [
  { x: 265, y: 178, w: 92, h: 66, color: "#6d8b58", trim: "#465c37", angle: -0.06, torn: true },
  { x: 610, y: 176, w: 98, h: 68, color: "#b86b4f", trim: "#7a432f", angle: 0.08, torn: true },
  { x: 255, y: 492, w: 88, h: 62, color: "#587b8c", trim: "#39525e", angle: 0.04, torn: true },
  { x: 615, y: 492, w: 96, h: 64, color: "#c29248", trim: "#84612c", angle: -0.05, torn: true },
];

const campTrees = [
  { x: 54, y: 235, r: 26, variant: 0 },
  { x: 58, y: 345, r: 24, variant: 1 },
  { x: 64, y: 525, r: 28, variant: 0 },
  { x: 398, y: 46, r: 25, variant: 1 },
  { x: 565, y: 44, r: 24, variant: 0 },
  { x: 755, y: 48, r: 27, variant: 1 },
  { x: 926, y: 205, r: 25, variant: 0 },
  { x: 922, y: 340, r: 27, variant: 1 },
  { x: 922, y: 520, r: 26, variant: 0 },
  { x: 382, y: 295, r: 23, variant: 1 },
  { x: 582, y: 300, r: 22, variant: 0 },
  { x: 760, y: 342, r: 25, variant: 1 },
];

const campRocks = [
  { x: 222, y: 318, r: 16 },
  { x: 390, y: 372, r: 14 },
  { x: 568, y: 380, r: 17 },
  { x: 745, y: 228, r: 16 },
  { x: 405, y: 525, r: 15 },
  { x: 805, y: 526, r: 18 },
];

const campfire = { x: 481, y: 286, r: 22 };

// Decorative grass tufts (generated once)
const grassTufts = [];
for (let i = 0; i < 65; i++) {
  grassTufts.push({
    x: 24 + ((i * 137) % (WORLD_W - 48)),
    y: 24 + ((i * 97 + 41) % (WORLD_H - 48)),
    s: 0.7 + ((i * 19) % 10) * 0.06,
  });
}

const LEVELS = [
  {
    name: "Level 1 — Outskirts",
    description: "5 survivors • 8 supply boxes",
    survivors: [
      { id: 1, x: 760, y: 112, radius: 14, name: "Ava",  shirt: "#e06c65", hair: "#3d2618", skin: "#f5cba7", style: "ponytail", foodNeeded: 1, startHunger: 82 },
      { id: 2, x: 874, y: 452, radius: 14, name: "Leo",  shirt: "#e88f4c", hair: "#2b2b2b", skin: "#e0ac69", style: "cap",      foodNeeded: 2, startHunger: 68 },
      { id: 3, x: 482, y: 452, radius: 14, name: "Maya", shirt: "#d977a6", hair: "#5c3317", skin: "#c68642", style: "bun",      foodNeeded: 1, startHunger: 74 },
      { id: 4, x: 126, y: 452, radius: 14, name: "Sam",  shirt: "#5b8fd9", hair: "#8d5524", skin: "#f1c27d", style: "bandana",  foodNeeded: 2, startHunger: 60 },
      { id: 5, x: 482, y: 112, radius: 14, name: "Omar", shirt: "#6ea87c", hair: "#1f1f1f", skin: "#8d5524", style: "beard",    foodNeeded: 1, startHunger: 78 },
    ],
    foodBoxes: [
      { x: 310, y: 112, size: 28 },
      { x: 630, y: 112, size: 28 },
      { x: 650, y: 282, size: 28 },
      { x: 874, y: 256, size: 28 },
      { x: 224, y: 382, size: 28 },
      { x: 696, y: 452, size: 28 },
      { x: 482, y: 185, size: 28 },
      { x: 126, y: 310, size: 28 },
    ],
  },
  {
    name: "Level 2 — Crossroads",
    description: "5 survivors • 8 supply boxes",
    survivors: [
      { id: 1, x: 874, y: 112, radius: 14, name: "Noah", shirt: "#e06c65" },
      { id: 2, x: 874, y: 452, radius: 14, name: "Zara", shirt: "#d977a6" },
      { id: 3, x: 482, y: 112, radius: 14, name: "Eli", shirt: "#e88f4c" },
      { id: 4, x: 482, y: 520, radius: 14, name: "Iris", shirt: "#7fa6e8" },
      { id: 5, x: 126, y: 452, radius: 14, name: "Kai", shirt: "#8ec46b" },
    ],
    foodBoxes: [
      { x: 290, y: 112, size: 28 },
      { x: 690, y: 112, size: 28 },
      { x: 874, y: 280, size: 28 },
      { x: 482, y: 210, size: 28 },
      { x: 126, y: 310, size: 28 },
      { x: 688, y: 452, size: 28 },
      { x: 300, y: 452, size: 28 },
      { x: 482, y: 372, size: 28 },
    ],
  },
  {
    name: "Level 3 — Dead Zone",
    description: "6 survivors • 10 supply boxes",
    survivors: [
      { id: 1, x: 874, y: 112, radius: 14, name: "Jude", shirt: "#e06c65" },
      { id: 2, x: 874, y: 286, radius: 14, name: "Mina", shirt: "#d977a6" },
      { id: 3, x: 874, y: 452, radius: 14, name: "Theo", shirt: "#e88f4c" },
      { id: 4, x: 540, y: 452, radius: 14, name: "Nora", shirt: "#7fa6e8" },
      { id: 5, x: 290, y: 452, radius: 14, name: "Owen", shirt: "#8ec46b" },
      { id: 6, x: 540, y: 112, radius: 14, name: "Luna", shirt: "#b88be0" },
    ],
    foodBoxes: [
      { x: 280, y: 112, size: 28 },
      { x: 700, y: 112, size: 28 },
      { x: 482, y: 185, size: 28 },
      { x: 650, y: 282, size: 28 },
      { x: 874, y: 196, size: 28 },
      { x: 126, y: 290, size: 28 },
      { x: 482, y: 375, size: 28 },
      { x: 745, y: 452, size: 28 },
      { x: 380, y: 452, size: 28 },
      { x: 126, y: 410, size: 28 },
    ],
  },
];

let selectedLevelIndex = 0;
let gameState = "menu"; // "menu" | "playing"
let player;
let survivors;
let foodBoxes;
let deliveredFood;
let totalSurvivors;
let rescuedSurvivors;
let pulseTime = 0;

function playTone(freq, duration = 0.09, type = "sine") {
  if (!settings.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playTone.ctx) playTone.ctx = new AudioCtx();
    const audioCtx = playTone.ctx;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors when blocked by browser autoplay policy
  }
}

function showPanel(panelEl) {
  [mainMenuPanel, levelsPanel, howtoPanel, settingsPanel].forEach((p) => {
    p.classList.add("hidden");
  });
  panelEl.classList.remove("hidden");
}

function openMenu(panelEl = mainMenuPanel) {
  gameState = "menu";
  keys.clear();
  menuOverlay.classList.remove("hidden");
  showPanel(panelEl);
}

function startGame() {
  initGame();
  gameState = "playing";
  menuOverlay.classList.add("hidden");
  playTone(440, 0.12, "triangle");
}

function renderLevelGrid() {
  levelGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-card" + (idx === selectedLevelIndex ? " active" : "");
    btn.innerHTML = `
      <div>
        <div class="level-card-title">${lvl.name}</div>
        <div class="level-card-meta">${lvl.description}</div>
      </div>
      <span>${idx === selectedLevelIndex ? "✓" : ""}</span>
    `;
    btn.addEventListener("click", () => {
      selectedLevelIndex = idx;
      selectedLevelLabel.textContent = lvl.name;
      renderLevelGrid();
      initGame();
    });
    levelGrid.appendChild(btn);
  });
}

let dustPuffs = [];
let dustTimer = 0;
let floatingTexts = [];
const INTERACT_RANGE = 68;

function addFloatingText(x, y, text, color = "#fde68a") {
  floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
}

function getNearestInteractableSurvivor() {
  let best = null;
  let bestDist = INTERACT_RANGE;
  for (const s of survivors) {
    if (s.state !== "waiting") continue;
    const d = distance(player.x, player.y, s.x, s.y);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

function getNearestSupplyCrate() {
  let best = null;
  let bestDist = INTERACT_RANGE;
  for (const box of foodBoxes) {
    if (box.remaining <= 0) continue;
    const d = distance(player.x, player.y, box.x, box.y);
    if (d < bestDist) {
      bestDist = d;
      best = box;
    }
  }
  return best;
}

function interactWithSurvivor() {
  if (gameState !== "playing") return;

  // 1. Prioritize nearby waiting survivor
  const s = getNearestInteractableSurvivor();
  if (s) {
    if (player.foodCarried > 0 && s.foodReceived < s.foodNeeded) {
      player.foodCarried -= 1;
      s.foodReceived += 1;
      s.hunger = Math.min(100, s.hunger + 38);
      if (s.foodReceived >= s.foodNeeded) {
        s.state = "following";
        s.hunger = 100;
        addFloatingText(s.x, s.y - 34, "Following you!", "#86efac");
        playTone(620, 0.14, "triangle");
      } else {
        addFloatingText(s.x, s.y - 34, `Fed ${s.foodReceived}/${s.foodNeeded}`, "#fde68a");
        playTone(500, 0.1, "sine");
      }
      updateHUD();
    } else {
      addFloatingText(s.x, s.y - 34, `Need ${s.foodNeeded - s.foodReceived} food!`, "#fca5a5");
      playTone(220, 0.1, "sawtooth");
    }
    return;
  }

  // 2. Otherwise collect from nearby food supply crate
  const box = getNearestSupplyCrate();
  if (box && box.remaining > 0) {
    box.remaining -= 1;
    if (box.remaining <= 0) {
      box.collected = true;
    }
    player.foodCarried += 1;
    addFloatingText(box.x, box.y - 26, "+1 Food", "#fde68a");
    playTone(580, 0.08, "sine");
    updateHUD();
  }
}

function initGame() {
  const level = LEVELS[selectedLevelIndex];
  player = {
    x: rescueArea.x + rescueArea.w / 2,
    y: rescueArea.y + rescueArea.h + 44,
    radius: 16,
    speed: settings.playerSpeed,
    vx: 0,
    vy: 0,
    foodCarried: 0,
    dirX: 0,
    dirY: 1,
    angle: Math.PI / 2,
    animState: "idle", // "idle" | "walk" | "run"
    animTime: 0,
  };
  dustPuffs = [];
  dustTimer = 0;
  floatingTexts = [];

  survivors = level.survivors.map((s) => ({
    ...s,
    state: "waiting",
    foodReceived: 0,
    hunger: s.startHunger ?? 75,
  }));

  foodBoxes = level.foodBoxes.map((b, i) => {
    const qty = b.amount ?? (i % 3 === 0 ? 2 : 1);
    return {
      ...b,
      amount: qty,
      remaining: qty,
      collected: false,
    };
  });

  deliveredFood = 0;
  totalSurvivors = survivors.length;
  rescuedSurvivors = 0;
  updateHUD();
}

function updateHUD() {
  const escorting = survivors.filter((s) => s.state === "following").length;
  foodCountEl.textContent = player.foodCarried;
  escortCountEl.textContent = escorting;
  rescuedCountEl.textContent = `${rescuedSurvivors} / ${totalSurvivors}`;
  deliveredCountEl.textContent = deliveredFood;

  // Food inventory calculations
  const totalFood = foodBoxes.reduce((sum, b) => sum + (b.amount ?? 0), 0);
  const remainingInCrates = foodBoxes.reduce((sum, b) => sum + (b.remaining ?? 0), 0);
  const distributedToSurvivors = survivors.reduce((sum, s) => sum + (s.foodReceived ?? 0), 0);
  const collectedFood = totalFood - remainingInCrates;

  invTotalEl.textContent = totalFood;
  invCollectedEl.textContent = collectedFood;
  invRemainingEl.textContent = remainingInCrates;

  invSlotCarriedEl.textContent = player.foodCarried;
  invSlotDistributedEl.textContent = distributedToSurvivors;
  invSlotDeliveredEl.textContent = deliveredFood;
  invSlotCratesEl.textContent = remainingInCrates;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function isInsideRescueArea(x, y) {
  return (
    x >= rescueArea.x &&
    x <= rescueArea.x + rescueArea.w &&
    y >= rescueArea.y &&
    y <= rescueArea.y + rescueArea.h
  );
}

function resolveCircleObstacle(entity, ox, oy, orad) {
  const dx = entity.x - ox;
  const dy = entity.y - oy;
  const dist = Math.hypot(dx, dy);
  const minDist = entity.radius + orad;
  if (dist > 0 && dist < minDist) {
    const push = minDist - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
  }
}

function resolveRectObstacle(entity, rx, ry, rw, rh) {
  const closestX = clamp(entity.x, rx, rx + rw);
  const closestY = clamp(entity.y, ry, ry + rh);
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const dist = Math.hypot(dx, dy);
  if (dist > 0 && dist < entity.radius) {
    const push = entity.radius - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
  }
}

function applyEnvironmentCollisions(entity) {
  entity.x = clamp(entity.x, entity.radius + 14, WORLD_W - entity.radius - 14);
  entity.y = clamp(entity.y, entity.radius + 14, WORLD_H - entity.radius - 14);

  for (const t of campTrees) {
    resolveCircleObstacle(entity, t.x, t.y, t.r * 0.62);
  }
  for (const r of campRocks) {
    resolveCircleObstacle(entity, r.x, r.y, r.r * 0.92);
  }
  resolveCircleObstacle(entity, campfire.x, campfire.y, campfire.r * 0.85);

  for (const tent of damagedTents) {
    resolveRectObstacle(
      entity,
      tent.x - tent.w / 2 + 6,
      tent.y - tent.h / 2 + 6,
      tent.w - 12,
      tent.h - 12
    );
  }
}

function update(dt) {
  pulseTime += dt;
  if (gameState !== "playing") return;

  player.speed = settings.playerSpeed;

  // Player smooth velocity-based movement (WASD + Arrows, Shift to Run)
  let inputX = 0;
  let inputY = 0;
  if (keys.has("ArrowUp") || keys.has("KeyW")) inputY -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) inputY += 1;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) inputX -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) inputX += 1;

  const isRunning = keys.has("ShiftLeft") || keys.has("ShiftRight");
  const hasInput = inputX !== 0 || inputY !== 0;

  let targetVx = 0;
  let targetVy = 0;
  if (hasInput) {
    const len = Math.hypot(inputX, inputY);
    inputX /= len;
    inputY /= len;
    const maxSpeed = isRunning ? player.speed * 1.48 : player.speed;
    targetVx = inputX * maxSpeed;
    targetVy = inputY * maxSpeed;
  }

  // Smooth acceleration and deceleration
  const accel = hasInput ? 14 : 16;
  const blend = 1 - Math.exp(-accel * dt);
  player.vx += (targetVx - player.vx) * blend;
  player.vy += (targetVy - player.vy) * blend;

  const speedNow = Math.hypot(player.vx, player.vy);
  if (speedNow < 4 && !hasInput) {
    player.vx = 0;
    player.vy = 0;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Update facing direction & animation state
  if (speedNow > 12) {
    player.dirX = player.vx / speedNow;
    player.dirY = player.vy / speedNow;
    player.angle = Math.atan2(player.dirY, player.dirX);
    if (isRunning && hasInput) {
      player.animState = "run";
      player.animTime += dt * 15;
    } else {
      player.animState = "walk";
      player.animTime += dt * 9.5;
    }
  } else {
    player.animState = "idle";
    player.animTime += dt * 2.8;
  }

  // Dust puffs while running
  dustTimer -= dt;
  if (player.animState === "run" && dustTimer <= 0) {
    dustTimer = 0.08;
    dustPuffs.push({
      x: player.x - player.dirX * 10 + (Math.random() - 0.5) * 8,
      y: player.y - player.dirY * 10 + 10 + (Math.random() - 0.5) * 6,
      r: 4 + Math.random() * 3,
      life: 0.35,
      maxLife: 0.35,
    });
  }
  for (let i = dustPuffs.length - 1; i >= 0; i--) {
    dustPuffs[i].life -= dt;
    dustPuffs[i].r += dt * 12;
    if (dustPuffs[i].life <= 0) dustPuffs.splice(i, 1);
  }

  applyEnvironmentCollisions(player);

  // Food crates are now collected manually with [E] when nearby
  let hudDirty = false;

  // Survivor hunger decay & following (waiting survivors require interaction with E)
  let targetX = player.x;
  let targetY = player.y;

  for (const s of survivors) {
    if (s.state === "waiting") {
      s.hunger = Math.max(8, s.hunger - dt * 1.15);
    }

    if (s.state === "following") {
      const d = distance(s.x, s.y, targetX, targetY);
      const followGap = 36;
      if (d > followGap) {
        const move = Math.min(d - followGap, 200 * dt);
        s.x += ((targetX - s.x) / d) * move;
        s.y += ((targetY - s.y) / d) * move;
      }
      applyEnvironmentCollisions(s);
      targetX = s.x;
      targetY = s.y;
    }
  }

  // Update floating feedback texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].life -= dt;
    floatingTexts[i].y -= dt * 26;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }

  // Rescue area drop-off
  if (isInsideRescueArea(player.x, player.y)) {
    if (player.foodCarried > 0) {
      deliveredFood += player.foodCarried;
      player.foodCarried = 0;
      hudDirty = true;
      playTone(660, 0.12, "triangle");
    }

    for (const s of survivors) {
      if (s.state === "following") {
        s.state = "rescued";
        rescuedSurvivors += 1;
        const idx = rescuedSurvivors - 1;
        s.x = rescueArea.x + 38 + (idx % 3) * 48;
        s.y = rescueArea.y + 56 + Math.floor(idx / 3) * 44;
        hudDirty = true;
        playTone(760, 0.14, "sine");
      }
    }
  }

  if (hudDirty) {
    updateHUD();
  }
}

function drawGround() {
  // Base warm mossy grass
  const grad = ctx.createRadialGradient(WORLD_W * 0.5, WORLD_H * 0.5, 80, WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W * 0.72);
  grad.addColorStop(0, "#5b7c46");
  grad.addColorStop(1, "#3f5932");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Soft grass patch variation
  ctx.fillStyle = "rgba(116, 152, 82, 0.28)";
  ctx.beginPath();
  ctx.ellipse(290, 220, 140, 85, -0.2, 0, Math.PI * 2);
  ctx.ellipse(690, 230, 150, 90, 0.15, 0, Math.PI * 2);
  ctx.ellipse(480, 310, 120, 80, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cartoon grass tufts
  ctx.strokeStyle = "rgba(42, 66, 30, 0.45)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (const g of grassTufts) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 4 * g.s, g.y - 6 * g.s);
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x, g.y - 8 * g.s);
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x + 4 * g.s, g.y - 5 * g.s);
    ctx.stroke();
  }

  // Optional grid overlay
  if (settings.showGrid) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= WORLD_W; x += TILE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
      ctx.stroke();
    }
    for (let y = 0; y <= WORLD_H; y += TILE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
      ctx.stroke();
    }
  }
}

function drawRoads() {
  ctx.save();
  // Dark dirt border outline
  ctx.fillStyle = "#7a6342";
  for (const r of campRoads) {
    ctx.beginPath();
    ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.fill();
  }
  // Main packed dirt fill
  ctx.fillStyle = "#b89a6a";
  for (const r of campRoads) {
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 9);
    ctx.fill();
  }
  // Lighter center wear track
  ctx.fillStyle = "rgba(232, 210, 170, 0.35)";
  for (const r of campRoads) {
    if (r.w > r.h) {
      ctx.fillRect(r.x + 12, r.y + r.h * 0.32, r.w - 24, r.h * 0.36);
    } else {
      ctx.fillRect(r.x + r.w * 0.32, r.y + 12, r.w * 0.36, r.h - 24);
    }
  }
  ctx.restore();
}

function drawFence() {
  ctx.save();
  ctx.strokeStyle = "#4d3822";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, WORLD_W - 10, WORLD_H - 10);

  ctx.strokeStyle = "#8a6640";
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, WORLD_W - 10, WORLD_H - 10);

  // Fence posts
  ctx.fillStyle = "#5c4228";
  for (let x = 20; x < WORLD_W; x += 60) {
    ctx.fillRect(x - 4, 1, 8, 10);
    ctx.fillRect(x - 4, WORLD_H - 11, 8, 10);
  }
  for (let y = 20; y < WORLD_H; y += 60) {
    ctx.fillRect(1, y - 4, 10, 8);
    ctx.fillRect(WORLD_W - 11, y - 4, 10, 8);
  }
  ctx.restore();
}

function drawRescueArea() {
  const pulse = 0.5 + 0.5 * Math.sin(pulseTime * 3.5);

  ctx.save();
  // Concrete evac pad shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  ctx.roundRect(rescueArea.x + 4, rescueArea.y + 5, rescueArea.w, rescueArea.h, 12);
  ctx.fill();

  // Concrete pad base
  ctx.fillStyle = "#5c665f";
  ctx.strokeStyle = "#2f3632";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(rescueArea.x, rescueArea.y, rescueArea.w, rescueArea.h, 12);
  ctx.fill();
  ctx.stroke();

  // Inner safe zone glow
  ctx.fillStyle = `rgba(74, 222, 128, ${0.14 + pulse * 0.08})`;
  ctx.beginPath();
  ctx.roundRect(rescueArea.x + 8, rescueArea.y + 8, rescueArea.w - 16, rescueArea.h - 16, 8);
  ctx.fill();

  // Dashed green border
  ctx.strokeStyle = `rgba(110, 231, 160, ${0.7 + pulse * 0.3})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.strokeRect(rescueArea.x + 10, rescueArea.y + 10, rescueArea.w - 20, rescueArea.h - 20);
  ctx.setLineDash([]);

  // Painted rescue cross/circle
  const cx = rescueArea.x + rescueArea.w / 2;
  const cy = rescueArea.y + rescueArea.h / 2 + 12;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(74, 222, 128, 0.85)";
  ctx.fillRect(cx - 5, cy - 16, 10, 32);
  ctx.fillRect(cx - 16, cy - 5, 32, 10);

  // Corner beacons
  const corners = [
    [rescueArea.x + 8, rescueArea.y + 8],
    [rescueArea.x + rescueArea.w - 8, rescueArea.y + 8],
    [rescueArea.x + 8, rescueArea.y + rescueArea.h - 8],
    [rescueArea.x + rescueArea.w - 8, rescueArea.y + rescueArea.h - 8],
  ];
  for (const [bx, by] of corners) {
    ctx.fillStyle = `rgba(74, 222, 128, ${0.55 + pulse * 0.45})`;
    ctx.beginPath();
    ctx.arc(bx, by, 5 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Banner label
  ctx.fillStyle = "#dcfce7";
  ctx.font = "800 13px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RESCUE ZONE", cx, rescueArea.y + 28);

  ctx.restore();
}

function drawCampfire() {
  const flicker = 0.85 + Math.sin(pulseTime * 11) * 0.15;
  ctx.save();
  ctx.translate(campfire.x, campfire.y);

  // Warm light halo
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 68 * flicker);
  halo.addColorStop(0, "rgba(255, 168, 60, 0.35)");
  halo.addColorStop(1, "rgba(255, 168, 60, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 68 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Ash pit
  ctx.fillStyle = "#3a352f";
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  // Stone ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? "#8c8f88" : "#6f736d";
    ctx.strokeStyle = "#363834";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Crossed logs
  ctx.strokeStyle = "#5e3c1e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(10, 8);
  ctx.moveTo(10, -8);
  ctx.lineTo(-10, 8);
  ctx.stroke();

  // Animated flame
  ctx.fillStyle = "#ff7b29";
  ctx.beginPath();
  ctx.arc(0, 0, 9 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffd95c";
  ctx.beginPath();
  ctx.arc(0, 0, 5 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawDamagedTents() {
  for (const tent of damagedTents) {
    ctx.save();
    ctx.translate(tent.x, tent.y);
    ctx.rotate(tent.angle);

    const hw = tent.w / 2;
    const hh = tent.h / 2;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.roundRect(-hw + 6, -hh + 8, tent.w, tent.h, 8);
    ctx.fill();

    // Guy ropes
    ctx.strokeStyle = "rgba(235, 224, 198, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(-hw - 10, -hh - 8);
    ctx.moveTo(hw, -hh);
    ctx.lineTo(hw + 10, -hh - 8);
    ctx.moveTo(-hw, hh);
    ctx.lineTo(-hw - 10, hh + 8);
    ctx.moveTo(hw, hh);
    ctx.lineTo(hw + 10, hh + 8);
    ctx.stroke();

    // Tent main canvas
    ctx.fillStyle = tent.color;
    ctx.strokeStyle = "#2b2f26";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, tent.w, tent.h, 6);
    ctx.fill();
    ctx.stroke();

    // Darker bottom slope for 3D cartoon depth
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(-hw + 2, 0, tent.w - 4, hh - 2);

    // Ridge beam line
    ctx.strokeStyle = tent.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-hw + 4, 0);
    ctx.lineTo(hw - 4, 0);
    ctx.stroke();

    // Center support pole caps
    ctx.fillStyle = "#dfd4b8";
    ctx.beginPath();
    ctx.arc(-hw + 8, 0, 3.5, 0, Math.PI * 2);
    ctx.arc(hw - 8, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Damaged tear / rip patch
    if (tent.torn) {
      ctx.fillStyle = "#26231f";
      ctx.beginPath();
      ctx.moveTo(hw * 0.25, -hh * 0.55);
      ctx.lineTo(hw * 0.55, -hh * 0.2);
      ctx.lineTo(hw * 0.15, -hh * 0.08);
      ctx.closePath();
      ctx.fill();

      // Patch tape on the opposite side
      ctx.fillStyle = "rgba(219, 198, 152, 0.85)";
      ctx.save();
      ctx.translate(-hw * 0.35, hh * 0.38);
      ctx.rotate(-0.35);
      ctx.fillRect(-10, -4, 20, 8);
      ctx.restore();
    }

    ctx.restore();
  }
}

function drawTrees() {
  for (const t of campTrees) {
    ctx.save();
    ctx.translate(t.x, t.y);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(5, 7, t.r * 0.95, t.r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer dark canopy
    ctx.fillStyle = t.variant === 0 ? "#284d27" : "#2e592c";
    ctx.strokeStyle = "#1c331b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mid canopy puffs
    ctx.fillStyle = t.variant === 0 ? "#3f7a38" : "#4b8c3f";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + t.variant * 0.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * t.r * 0.42, Math.sin(a) * t.r * 0.42, t.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top sunlit highlight
    ctx.fillStyle = "#6cb553";
    ctx.beginPath();
    ctx.arc(-t.r * 0.22, -t.r * 0.22, t.r * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawRocks() {
  for (const r of campRocks) {
    ctx.save();
    ctx.translate(r.x, r.y);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(4, 5, r.r * 1.05, r.r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rock body
    ctx.fillStyle = "#7c847d";
    ctx.strokeStyle = "#363b36";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r.r, 0);
    ctx.lineTo(-r.r * 0.6, -r.r * 0.8);
    ctx.lineTo(r.r * 0.5, -r.r * 0.72);
    ctx.lineTo(r.r, -r.r * 0.1);
    ctx.lineTo(r.r * 0.65, r.r * 0.75);
    ctx.lineTo(-r.r * 0.55, r.r * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight facet
    ctx.fillStyle = "#a3aba3";
    ctx.beginPath();
    ctx.moveTo(-r.r * 0.5, -r.r * 0.62);
    ctx.lineTo(r.r * 0.35, -r.r * 0.55);
    ctx.lineTo(0, -r.r * 0.05);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

function drawFoodBoxes() {
  const nearestCrate = gameState === "playing" && !getNearestInteractableSurvivor()
    ? getNearestSupplyCrate()
    : null;

  for (const box of foodBoxes) {
    const half = box.size / 2;
    const isEmpty = box.remaining <= 0;
    const isNear = nearestCrate === box;
    const bob = isEmpty ? 0 : Math.sin(pulseTime * 3.5 + box.x * 0.05) * 1.8;

    ctx.save();
    ctx.translate(box.x, box.y + bob);

    if (!isEmpty) {
      // Pickup glow
      ctx.fillStyle = isNear ? "rgba(253, 224, 71, 0.38)" : "rgba(255, 212, 82, 0.2)";
      ctx.beginPath();
      ctx.arc(0, 0, half + (isNear ? 11 : 7), 0, Math.PI * 2);
      ctx.fill();
    }

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, half + 3 - bob, half * 0.9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden supply crate body (dimmed when empty)
    ctx.fillStyle = isEmpty ? "#574a3a" : "#c98b32";
    ctx.strokeStyle = isNear ? "#fde047" : "#3e2712";
    ctx.lineWidth = isNear ? 3 : 2.5;
    ctx.beginPath();
    ctx.roundRect(-half, -half, box.size, box.size, 5);
    ctx.fill();
    ctx.stroke();

    if (isEmpty) {
      // Empty / opened crate interior
      ctx.fillStyle = "#332a21";
      ctx.fillRect(-half + 4, -half + 4, box.size - 8, box.size - 8);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "700 8px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("EMPTY", 0, 0.5);
    } else {
      // Plank line
      ctx.fillStyle = "#e3ad54";
      ctx.fillRect(-half + 3, -half + 3, box.size - 6, box.size - 6);

      // Ration cross emblem
      ctx.fillStyle = "#b93c2e";
      ctx.fillRect(-half + 6, -3, box.size - 12, 6);
      ctx.fillRect(-3, -half + 6, 6, box.size - 12);

      // Remaining supply badge on crate corner
      ctx.fillStyle = "#161815";
      ctx.strokeStyle = "#f2b749";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(half - 2, -half + 2, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      ctx.font = "800 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(box.remaining, half - 2, -half + 2.5);

      // Interactive prompt when player approaches
      if (isNear) {
        ctx.fillStyle = "#f2b749";
        ctx.beginPath();
        ctx.roundRect(-38, -half - 26, 76, 16, 5);
        ctx.fill();

        ctx.fillStyle = "#161815";
        ctx.font = "800 10px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("[E] Take Food", 0, -half - 17.5);
      }
    }

    ctx.restore();
  }
}

function drawSurvivors() {
  const nearest = gameState === "playing" ? getNearestInteractableSurvivor() : null;

  for (const s of survivors) {
    ctx.save();
    ctx.translate(s.x, s.y);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, s.radius + 2, s.radius * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Status ring for waiting survivors
    if (s.state === "waiting") {
      const isNear = nearest && nearest.id === s.id;
      const r = s.radius + (isNear ? 10 : 8) + Math.sin(pulseTime * 4 + s.id) * 2.5;
      ctx.strokeStyle = isNear ? "rgba(253, 224, 71, 0.95)" : "rgba(248, 113, 113, 0.85)";
      ctx.lineWidth = isNear ? 3 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shoulders / shirt
    if (s.state === "rescued") {
      ctx.fillStyle = "#4ade80";
    } else if (s.state === "following") {
      ctx.fillStyle = "#60a5fa";
    } else {
      ctx.fillStyle = s.shirt || "#e06c65";
    }
    ctx.strokeStyle = "#202420";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, s.radius * 0.95, s.radius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head with unique skin tone
    ctx.fillStyle = s.skin || "#f2c6a0";
    ctx.beginPath();
    ctx.arc(0, -1, s.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unique hairstyle / accessory
    ctx.fillStyle = s.hair || "#2b2b2b";
    if (s.style === "ponytail") {
      ctx.beginPath();
      ctx.arc(0, -4, 7.2, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-8, -3, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.style === "cap") {
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(0, -3.5, 7.6, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-2, -3.5, 10, 3.2);
    } else if (s.style === "bun") {
      ctx.beginPath();
      ctx.arc(0, -3.5, 7.2, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -10.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.style === "bandana") {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-7.5, -6, 15, 4);
      ctx.beginPath();
      ctx.moveTo(-7.5, -4);
      ctx.lineTo(-12, -1);
      ctx.lineTo(-7.5, -1);
      ctx.closePath();
      ctx.fill();
    } else if (s.style === "beard") {
      ctx.beginPath();
      ctx.arc(0, -4, 7, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 2.5, 5.5, 0, Math.PI);
      ctx.fill();
    }

    // Above-head UI for waiting survivors: hunger bar + food requirement badge
    if (s.state === "waiting") {
      const barW = 36;
      const barH = 5;
      const barY = -s.radius - 13;
      const pct = clamp(s.hunger / 100, 0, 1);

      ctx.fillStyle = "rgba(15, 20, 16, 0.85)";
      ctx.beginPath();
      ctx.roundRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2, 3);
      ctx.fill();

      ctx.fillStyle = pct > 0.55 ? "#4ade80" : pct > 0.3 ? "#fbbf24" : "#f87171";
      ctx.beginPath();
      ctx.roundRect(-barW / 2, barY, barW * pct, barH, 2);
      ctx.fill();

      // Food requirement pill
      const pillY = barY - 12;
      ctx.fillStyle = "rgba(20, 24, 21, 0.9)";
      ctx.strokeStyle = "#f2b749";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-21, pillY - 8, 42, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Tiny food crate icon inside pill
      ctx.fillStyle = "#e3ad54";
      ctx.fillRect(-15, pillY - 4, 8, 8);
      ctx.fillStyle = "#b93c2e";
      ctx.fillRect(-12, pillY - 4, 2, 8);
      ctx.fillRect(-15, pillY - 1, 8, 2);

      // Requirement text (e.g. 0/2)
      ctx.fillStyle = "#fff";
      ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`${s.foodReceived}/${s.foodNeeded}`, -4, pillY + 0.5);

      // Interactive prompt when player is close
      if (nearest && nearest.id === s.id) {
        const promptText = player.foodCarried > 0 ? "[E] Feed" : "[E] Need Food";
        const pw = player.foodCarried > 0 ? 58 : 82;
        const py = pillY - 20;
        ctx.fillStyle = player.foodCarried > 0 ? "#4ade80" : "#f87171";
        ctx.beginPath();
        ctx.roundRect(-pw / 2, py - 8, pw, 16, 5);
        ctx.fill();

        ctx.fillStyle = "#111612";
        ctx.font = "800 10px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(promptText, 0, py + 0.5);
      }
    }

    // Name tag
    if (settings.showLabels) {
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "rgba(0,0,0,0.65)";
      ctx.lineWidth = 3;
      ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.strokeText(s.name, 0, s.radius + 14);
      ctx.fillText(s.name, 0, s.radius + 14);
    }

    ctx.restore();
  }
}

function drawFloatingTexts() {
  for (const ft of floatingTexts) {
    const alpha = clamp(ft.life / ft.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "800 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function drawPlayer() {
  // Draw running dust puffs behind player
  for (const p of dustPuffs) {
    const alpha = (p.life / p.maxLife) * 0.42;
    ctx.fillStyle = `rgba(226, 210, 178, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const isRunning = player.animState === "run";
  const isWalking = player.animState === "walk";
  const swing = isRunning
    ? Math.sin(player.animTime) * 7
    : isWalking
    ? Math.sin(player.animTime) * 4.5
    : 0;
  const bob = isRunning
    ? Math.abs(Math.sin(player.animTime)) * -3.5
    : isWalking
    ? Math.abs(Math.sin(player.animTime)) * -2
    : Math.sin(player.animTime) * 1.1;

  ctx.save();
  ctx.translate(player.x, player.y + bob);

  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
  ctx.beginPath();
  ctx.ellipse(0, player.radius + 3 - bob, player.radius * 0.9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated body rotated toward movement direction
  ctx.save();
  ctx.rotate(player.angle);

  // Feet / boots (stride animation)
  ctx.fillStyle = "#3b2c1e";
  ctx.beginPath();
  ctx.ellipse(swing, -7, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(-swing, 7, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Backpack
  ctx.fillStyle = "#6e4e2d";
  ctx.strokeStyle = "#241c13";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-15, -9, 10, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Swinging arms
  ctx.fillStyle = "#f2b749";
  ctx.beginPath();
  ctx.ellipse(-swing * 0.7 + 2, -13, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(swing * 0.7 + 2, 13, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shoulders / survival vest
  ctx.fillStyle = isRunning ? "#fbbf24" : "#f2b749";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = "#f5caa4";
  ctx.beginPath();
  ctx.arc(2, 0, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cap & visor
  ctx.fillStyle = "#2e3d30";
  ctx.beginPath();
  ctx.arc(1, 0, 8.2, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8.5, 0, 4.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Label
  if (settings.showLabels) {
    ctx.fillStyle = "#fde68a";
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 3;
    ctx.font = "800 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("YOU", 0, -player.radius - 8);
    ctx.fillText("YOU", 0, -player.radius - 8);
  }

  // Carrying badge
  if (player.foodCarried > 0) {
    ctx.fillStyle = "#161815";
    ctx.strokeStyle = "#f2b749";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.radius - 1, -player.radius + 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f2b749";
    ctx.font = "800 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(player.foodCarried, player.radius - 1, -player.radius + 1.5);
  }

  ctx.restore();
}

function draw() {
  drawGround();
  drawRoads();
  drawFence();
  drawRescueArea();
  drawCampfire();
  drawDamagedTents();
  drawRocks();
  drawFoodBoxes();
  drawSurvivors();
  drawPlayer();
  drawTrees();
  drawFloatingTexts();
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  if ((e.code === "KeyE" || e.code === "Space") && !e.repeat) {
    interactWithSurvivor();
  }
  keys.add(e.code);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

restartBtn.addEventListener("click", () => {
  initGame();
  if (gameState !== "playing") {
    startGame();
  }
});

menuBtn.addEventListener("click", () => openMenu(mainMenuPanel));

btnPlay.addEventListener("click", startGame);
btnPlaySelected.addEventListener("click", startGame);
btnLevels.addEventListener("click", () => {
  renderLevelGrid();
  showPanel(levelsPanel);
});
btnHowto.addEventListener("click", () => showPanel(howtoPanel));
btnSettings.addEventListener("click", () => showPanel(settingsPanel));

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => showPanel(mainMenuPanel));
});

settingSpeed.addEventListener("change", (e) => {
  settings.playerSpeed = Number(e.target.value);
});
settingGrid.addEventListener("change", (e) => {
  settings.showGrid = e.target.checked;
});
settingLabels.addEventListener("change", (e) => {
  settings.showLabels = e.target.checked;
});
settingSound.addEventListener("change", (e) => {
  settings.soundEnabled = e.target.checked;
});

renderLevelGrid();
initGame();
openMenu(mainMenuPanel);
requestAnimationFrame(loop);
