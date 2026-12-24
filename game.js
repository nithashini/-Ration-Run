const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const foodCountEl = document.getElementById("food-count");
const escortCountEl = document.getElementById("escort-count");
const rescuedCountEl = document.getElementById("rescued-count");
const deliveredCountEl = document.getElementById("delivered-count");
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
  x: 28,
  y: 28,
  w: 170,
  h: 130,
};

const settings = {
  playerSpeed: 220,
  showGrid: true,
  showLabels: true,
  soundEnabled: true,
};

const LEVELS = [
  {
    name: "Level 1 — Outskirts",
    description: "4 survivors • 6 food boxes",
    survivors: [
      { id: 1, x: 760, y: 120, radius: 14, name: "Ava" },
      { id: 2, x: 840, y: 450, radius: 14, name: "Leo" },
      { id: 3, x: 470, y: 490, radius: 14, name: "Maya" },
      { id: 4, x: 160, y: 460, radius: 14, name: "Sam" },
    ],
    foodBoxes: [
      { x: 420, y: 130, size: 28 },
      { x: 640, y: 260, size: 28 },
      { x: 850, y: 250, size: 28 },
      { x: 310, y: 360, size: 28 },
      { x: 690, y: 470, size: 28 },
      { x: 520, y: 310, size: 28 },
    ],
  },
  {
    name: "Level 2 — Crossroads",
    description: "5 survivors • 8 food boxes",
    survivors: [
      { id: 1, x: 880, y: 90, radius: 14, name: "Noah" },
      { id: 2, x: 880, y: 500, radius: 14, name: "Zara" },
      { id: 3, x: 510, y: 90, radius: 14, name: "Eli" },
      { id: 4, x: 520, y: 510, radius: 14, name: "Iris" },
      { id: 5, x: 120, y: 490, radius: 14, name: "Kai" },
    ],
    foodBoxes: [
      { x: 320, y: 110, size: 28 },
      { x: 690, y: 140, size: 28 },
      { x: 760, y: 290, size: 28 },
      { x: 480, y: 280, size: 28 },
      { x: 280, y: 330, size: 28 },
      { x: 650, y: 430, size: 28 },
      { x: 360, y: 500, size: 28 },
      { x: 860, y: 340, size: 28 },
    ],
  },
  {
    name: "Level 3 — Dead Zone",
    description: "6 survivors • 10 food boxes",
    survivors: [
      { id: 1, x: 900, y: 80, radius: 14, name: "Jude" },
      { id: 2, x: 900, y: 290, radius: 14, name: "Mina" },
      { id: 3, x: 890, y: 510, radius: 14, name: "Theo" },
      { id: 4, x: 580, y: 520, radius: 14, name: "Nora" },
      { id: 5, x: 310, y: 515, radius: 14, name: "Owen" },
      { id: 6, x: 540, y: 80, radius: 14, name: "Luna" },
    ],
    foodBoxes: [
      { x: 330, y: 95, size: 28 },
      { x: 720, y: 95, size: 28 },
      { x: 470, y: 200, size: 28 },
      { x: 690, y: 220, size: 28 },
      { x: 840, y: 190, size: 28 },
      { x: 250, y: 320, size: 28 },
      { x: 550, y: 340, size: 28 },
      { x: 770, y: 390, size: 28 },
      { x: 420, y: 430, size: 28 },
      { x: 130, y: 440, size: 28 },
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

function initGame() {
  const level = LEVELS[selectedLevelIndex];
  player = {
    x: rescueArea.x + rescueArea.w / 2,
    y: rescueArea.y + rescueArea.h + 44,
    radius: 16,
    speed: settings.playerSpeed,
    foodCarried: 0,
    dirX: 0,
    dirY: 1,
  };

  survivors = level.survivors.map((s) => ({
    ...s,
    state: "waiting",
  }));

  foodBoxes = level.foodBoxes.map((b) => ({
    ...b,
    collected: false,
  }));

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

function update(dt) {
  pulseTime += dt;
  if (gameState !== "playing") return;

  player.speed = settings.playerSpeed;

  // Player movement
  let dx = 0;
  let dy = 0;
  if (keys.has("ArrowUp") || keys.has("KeyW")) dy -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) dy += 1;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) dx -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    player.dirX = dx;
    player.dirY = dy;
    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;
  }

  player.x = clamp(player.x, player.radius + 10, WORLD_W - player.radius - 10);
  player.y = clamp(player.y, player.radius + 10, WORLD_H - player.radius - 10);

  // Food box pickup
  let hudDirty = false;
  for (const box of foodBoxes) {
    if (box.collected) continue;
    const d = distance(player.x, player.y, box.x, box.y);
    if (d < player.radius + box.size * 0.65) {
      box.collected = true;
      player.foodCarried += 1;
      hudDirty = true;
      playTone(580, 0.08, "sine");
    }
  }

  // Survivor recruitment & following
  let targetX = player.x;
  let targetY = player.y;

  for (const s of survivors) {
    if (s.state === "waiting") {
      const d = distance(player.x, player.y, s.x, s.y);
      if (d < 52) {
        s.state = "following";
        hudDirty = true;
        playTone(460, 0.1, "triangle");
      }
    }

    if (s.state === "following") {
      const d = distance(s.x, s.y, targetX, targetY);
      const followGap = 36;
      if (d > followGap) {
        const move = Math.min(d - followGap, 195 * dt);
        s.x += ((targetX - s.x) / d) * move;
        s.y += ((targetY - s.y) / d) * move;
      }
      targetX = s.x;
      targetY = s.y;
    }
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
        s.x = rescueArea.x + 36 + (idx % 3) * 48;
        s.y = rescueArea.y + 52 + Math.floor(idx / 3) * 44;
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
  ctx.fillStyle = "#262e26";
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Subtle grid
  if (settings.showGrid) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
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

  // Perimeter border
  ctx.strokeStyle = "#3c4a3e";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, WORLD_W - 6, WORLD_H - 6);
}

function drawRescueArea() {
  const pulse = 0.5 + 0.5 * Math.sin(pulseTime * 3);

  ctx.save();
  // Safe zone fill
  ctx.fillStyle = `rgba(74, 222, 128, ${0.11 + pulse * 0.06})`;
  ctx.fillRect(rescueArea.x, rescueArea.y, rescueArea.w, rescueArea.h);

  // Dashed border
  ctx.strokeStyle = `rgba(74, 222, 128, ${0.65 + pulse * 0.3})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.strokeRect(rescueArea.x, rescueArea.y, rescueArea.w, rescueArea.h);
  ctx.setLineDash([]);

  // Label
  ctx.fillStyle = "#86efac";
  ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RESCUE AREA", rescueArea.x + rescueArea.w / 2, rescueArea.y + 22);

  // Small cross beacon
  const cx = rescueArea.x + rescueArea.w - 22;
  const cy = rescueArea.y + 18;
  ctx.fillStyle = "#4ade80";
  ctx.fillRect(cx - 2, cy - 7, 4, 14);
  ctx.fillRect(cx - 7, cy - 2, 14, 4);
  ctx.restore();
}

function drawFoodBoxes() {
  for (const box of foodBoxes) {
    if (box.collected) continue;
    const half = box.size / 2;
    const bob = Math.sin(pulseTime * 3.5 + box.x * 0.05) * 2;

    ctx.save();
    ctx.translate(box.x, box.y + bob);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, half + 2 - bob, half * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crate body
    ctx.fillStyle = "#d99b38";
    ctx.strokeStyle = "#f9d689";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-half, -half, box.size, box.size, 5);
    ctx.fill();
    ctx.stroke();

    // Cross / ration stripe
    ctx.fillStyle = "#2b2112";
    ctx.fillRect(-half + 4, -3, box.size - 8, 6);
    ctx.fillRect(-3, -half + 4, 6, box.size - 8);

    ctx.restore();
  }
}

function drawSurvivors() {
  for (const s of survivors) {
    ctx.save();
    ctx.translate(s.x, s.y);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, s.radius + 2, s.radius * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Status ring for waiting survivors
    if (s.state === "waiting") {
      const r = s.radius + 7 + Math.sin(pulseTime * 4 + s.id) * 2;
      ctx.strokeStyle = "rgba(248, 113, 113, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body color by state
    if (s.state === "rescued") {
      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = "#dcfce7";
    } else if (s.state === "following") {
      ctx.fillStyle = "#60a5fa";
      ctx.strokeStyle = "#dbeafe";
    } else {
      ctx.fillStyle = "#e06c65";
      ctx.strokeStyle = "#fee2e2";
    }

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Name tag
    if (settings.showLabels) {
      ctx.fillStyle = "#eef3ec";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(s.name, 0, -s.radius - 8);
    }

    ctx.restore();
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
  ctx.beginPath();
  ctx.ellipse(0, player.radius + 3, player.radius * 0.9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer highlight
  ctx.fillStyle = "#f2b749";
  ctx.strokeStyle = "#fff3d1";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Facing indicator
  ctx.fillStyle = "#1f241f";
  ctx.beginPath();
  ctx.arc(player.dirX * 6, player.dirY * 6, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Label
  if (settings.showLabels) {
    ctx.fillStyle = "#fde68a";
    ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("YOU", 0, -player.radius - 8);
  }

  // Carrying badge
  if (player.foodCarried > 0) {
    ctx.fillStyle = "#161815";
    ctx.strokeStyle = "#f2b749";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(player.radius - 2, -player.radius + 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f2b749";
    ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(player.foodCarried, player.radius - 2, -player.radius + 2.5);
  }

  ctx.restore();
}

function draw() {
  drawGround();
  drawRescueArea();
  drawFoodBoxes();
  drawSurvivors();
  drawPlayer();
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
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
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
