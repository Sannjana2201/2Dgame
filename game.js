(() => {
  "use strict";

  const W = 960;
  const H = 600;
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("game-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayCopy = document.getElementById("overlay-copy");
  const overlayEyebrow = document.getElementById("overlay-eyebrow");
  const overlayAction = document.getElementById("overlay-action");
  const overlayControls = document.getElementById("overlay-controls");
  const deliveryCount = document.getElementById("delivery-count");
  const selectedFanName = document.getElementById("selected-fan-name");
  const fanStatusDot = document.getElementById("fan-status-dot");
  const fanStatusText = document.getElementById("fan-status-text");
  const fanAngle = document.getElementById("fan-angle");
  const toggleButton = document.getElementById("toggle-fan-button");
  const toggleLabel = document.getElementById("toggle-label");
  const soundButton = document.getElementById("sound-button");
  const pauseButton = document.getElementById("pause-button");
  const fanButtons = [
    document.getElementById("fan-one-button"),
    document.getElementById("fan-two-button")
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const levels = [{
    name: "The Workshop",
    floorY: 558,
    platforms: [
      { x: 345, y: 435, w: 142, h: 22 },
      { x: 555, y: 351, w: 150, h: 22 },
      { x: 727, y: 286, w: 90, h: 20 }
    ],
    goal: { x: 835, y: 154, w: 92, h: 116 },
    fans: [
      { x: 82, y: 540, angle: -0.86, active: true, range: 390, strength: 660, color: "#e88868" },
      { x: 674, y: 540, angle: -0.96, active: false, range: 370, strength: 710, color: "#4b9eaa" }
    ],
    items: [
      { name: "Paper ball", type: "ball", x: 112, y: 506, r: 13, vx: 0, vy: 0, mass: 1.15, drag: 0.48, gravity: 480, color: "#f1be69", delivered: false, goalTime: 0 },
      { name: "Feather", type: "feather", x: 151, y: 491, r: 12, vx: 0, vy: 0, mass: 0.42, drag: 0.72, gravity: 255, color: "#ed8e9b", delivered: false, goalTime: 0 },
      { name: "Balloon", type: "balloon", x: 192, y: 506, r: 14, vx: 0, vy: 0, mass: 0.72, drag: 0.34, gravity: 340, color: "#74b9a2", delivered: false, goalTime: 0 }
    ]
  }];

  function createCampaignLevel(name, platforms, goal, itemPositions, fanAngles, fanStrengths) {
    const firstLevel = levels[0];
    return {
      name,
      floorY: firstLevel.floorY,
      platforms: platforms.map(([x, y, w, h]) => ({ x, y, w, h })),
      goal: { ...goal },
      fans: firstLevel.fans.map((fan, index) => ({
        ...fan,
        angle: fanAngles[index],
        strength: fanStrengths[index],
        active: index === 0
      })),
      items: firstLevel.items.map((item, index) => ({
        ...item,
        x: itemPositions[index][0],
        y: itemPositions[index][1]
      }))
    };
  }

  levels.push(createCampaignLevel(
    "Rooftop Breeze",
    [[282, 412, 150, 20], [510, 325, 138, 20], [702, 250, 100, 20]],
    { x: 825, y: 126, w: 92, h: 116 },
    [[101, 505], [151, 486], [201, 503]],
    [-0.82, -0.98],
    [660, 710]
  ));

  levels.push(createCampaignLevel(
    "Twin Shelves",
    [[255, 442, 125, 18], [438, 360, 145, 18], [646, 270, 120, 18]],
    { x: 810, y: 145, w: 92, h: 116 },
    [[94, 507], [139, 484], [190, 501]],
    [-0.75, -1.05],
    [690, 720]
  ));

  levels.push(createCampaignLevel(
    "Hanging Garden",
    [[250, 455, 122, 18], [400, 378, 128, 18], [570, 312, 120, 18], [738, 245, 76, 18]],
    { x: 830, y: 128, w: 92, h: 116 },
    [[108, 500], [159, 480], [210, 499]],
    [-0.84, -0.91],
    [700, 740]
  ));

  levels.push(createCampaignLevel(
    "Paper Bridge",
    [[290, 430, 180, 18], [505, 345, 170, 18], [700, 265, 115, 18]],
    { x: 802, y: 156, w: 102, h: 108 },
    [[116, 500], [170, 477], [218, 498]],
    [-0.78, -1.12],
    [720, 760]
  ));

  levels.push(createCampaignLevel(
    "Golden Loft",
    [[240, 460, 110, 18], [370, 390, 105, 18], [500, 320, 105, 18], [630, 250, 105, 18]],
    { x: 824, y: 138, w: 92, h: 116 },
    [[89, 506], [143, 483], [195, 502]],
    [-0.9, -0.88],
    [740, 780]
  ));

  levels.push(createCampaignLevel(
    "Quiet Corner",
    [[320, 455, 135, 18], [515, 385, 126, 18], [680, 315, 120, 18]],
    { x: 790, y: 190, w: 108, h: 112 },
    [[123, 505], [174, 480], [224, 500]],
    [-0.72, -1.02],
    [760, 800]
  ));

  levels.push(createCampaignLevel(
    "Sunroom Lift",
    [[270, 420, 120, 18], [430, 350, 118, 18], [590, 280, 116, 18], [745, 220, 70, 18]],
    { x: 832, y: 110, w: 92, h: 116 },
    [[99, 503], [152, 482], [207, 501]],
    [-0.95, -0.83],
    [780, 820]
  ));

  levels.push(createCampaignLevel(
    "Crosswind Hall",
    [[280, 450, 155, 18], [460, 375, 145, 18], [640, 300, 145, 18]],
    { x: 815, y: 166, w: 96, h: 112 },
    [[110, 502], [165, 479], [215, 499]],
    [-0.86, -1.08],
    [800, 840]
  ));

  levels.push(createCampaignLevel(
    "Basket Stair",
    [[255, 465, 104, 18], [385, 395, 104, 18], [515, 325, 104, 18], [645, 255, 104, 18]],
    { x: 834, y: 146, w: 92, h: 116 },
    [[91, 505], [145, 482], [198, 502]],
    [-0.82, -0.94],
    [820, 860]
  ));

  levels.push(createCampaignLevel(
    "Cloud Steps",
    [[305, 430, 125, 18], [485, 350, 125, 18], [665, 270, 125, 18]],
    { x: 800, y: 122, w: 100, h: 116 },
    [[117, 503], [168, 480], [220, 501]],
    [-1.02, -0.76],
    [840, 880]
  ));

  levels.push(createCampaignLevel(
    "Gallery Glide",
    [[250, 445, 160, 18], [470, 380, 160, 18], [680, 315, 120, 18]],
    { x: 820, y: 180, w: 92, h: 108 },
    [[102, 500], [154, 478], [207, 499]],
    [-0.74, -1.12],
    [860, 900]
  ));

  levels.push(createCampaignLevel(
    "Lantern Lane",
    [[280, 455, 125, 18], [450, 395, 125, 18], [620, 335, 125, 18], [755, 265, 70, 18]],
    { x: 835, y: 156, w: 92, h: 116 },
    [[97, 504], [148, 482], [202, 500]],
    [-0.9, -0.9],
    [880, 920]
  ));

  levels.push(createCampaignLevel(
    "High Beam",
    [[335, 450, 128, 18], [500, 365, 128, 18], [665, 280, 128, 18]],
    { x: 808, y: 104, w: 104, h: 116 },
    [[127, 504], [178, 481], [229, 501]],
    [-1.12, -0.7],
    [900, 940]
  ));

  levels.push(createCampaignLevel(
    "Feather Run",
    [[260, 440, 145, 18], [455, 355, 145, 18], [650, 270, 145, 18]],
    { x: 828, y: 132, w: 92, h: 116 },
    [[93, 501], [146, 476], [199, 498]],
    [-0.88, -1.02],
    [920, 960]
  ));

  levels.push(createCampaignLevel(
    "Turbine Turn",
    [[300, 465, 115, 18], [445, 390, 115, 18], [590, 315, 115, 18], [730, 240, 82, 18]],
    { x: 836, y: 120, w: 92, h: 116 },
    [[105, 504], [157, 481], [209, 500]],
    [-1.04, -0.82],
    [940, 980]
  ));

  levels.push(createCampaignLevel(
    "Open Skylight",
    [[280, 430, 135, 18], [470, 355, 135, 18], [660, 280, 135, 18]],
    { x: 812, y: 92, w: 102, h: 116 },
    [[99, 502], [151, 480], [204, 500]],
    [-1.18, -0.7],
    [960, 1000]
  ));

  levels.push(createCampaignLevel(
    "Winding Workshop",
    [[250, 455, 122, 18], [420, 400, 122, 18], [590, 330, 122, 18], [735, 255, 78, 18]],
    { x: 842, y: 148, w: 92, h: 116 },
    [[87, 505], [139, 482], [192, 502]],
    [-0.8, -1.08],
    [980, 1020]
  ));

  levels.push(createCampaignLevel(
    "Breeze Maze",
    [[300, 455, 120, 18], [460, 390, 118, 18], [610, 325, 118, 18], [745, 255, 78, 18]],
    { x: 808, y: 174, w: 108, h: 108 },
    [[112, 502], [165, 479], [217, 500]],
    [-0.7, -1.16],
    [1000, 1040]
  ));

  levels.push(createCampaignLevel(
    "Grand Finale",
    [[268, 462, 110, 18], [416, 390, 110, 18], [564, 318, 110, 18], [712, 246, 94, 18]],
    { x: 836, y: 104, w: 92, h: 116 },
    [[94, 503], [147, 480], [201, 501]],
    [-1.1, -0.78],
    [1040, 1080]
  ));

  let items = [];
  let fans = [];
  let currentLevelIndex = 0;
  let unlockedLevelIndex = 0;
  let level = levels[currentLevelIndex];
  let selectedFan = 0;
  let state = "ready";
  let lastTime = 0;
  let worldTime = 0;
  let soundEnabled = false;
  let audioContext = null;
  let particles = [];
  let dpr = 1;
  let frameHandle = 0;
  const levelLabel = document.getElementById("level-label");
  const levelSelect = document.getElementById("level-select");
  const levelButtons = [];
  const progressKey = "fan-redirect-unlocked-level";

  function resetLevel() {
    loadLevel(currentLevelIndex);
  }

  function loadLevel(index) {
    if (!Number.isInteger(index) || index < 0 || index >= levels.length) {
      throw new RangeError(`Unknown level: ${index}`);
    }
    if (index > unlockedLevelIndex) return;
    currentLevelIndex = index;
    level = levels[currentLevelIndex];
    items = level.items.map(item => ({ ...item }));
    fans = level.fans.map(fan => ({ ...fan }));
    selectedFan = 0;
    particles = [];
    worldTime = 0;
    state = "ready";
    pauseButton.disabled = true;
    pauseButton.setAttribute("aria-label", "Pause game");
    pauseButton.innerHTML = 'Ⅱ <span>Pause</span>';
    setOverlay(`LEVEL ${currentLevelIndex + 1}`, level.name,
      "Select a fan, switch it on, then aim the airflow to float the paper ball, feather and balloon into the basket.",
      `Start level ${currentLevelIndex + 1}`, true);
    updateHud();
  }

  function readUnlockedLevel() {
    try {
      const saved = Number(window.localStorage.getItem(progressKey));
      return Number.isInteger(saved) && saved >= 0 && saved < levels.length ? saved : 0;
    } catch (error) {
      console.error("Unable to read saved campaign progress.", error);
      return 0;
    }
  }

  function saveUnlockedLevel() {
    try {
      window.localStorage.setItem(progressKey, String(unlockedLevelIndex));
    } catch (error) {
      console.error("Unable to save campaign progress.", error);
    }
  }

  function createLevelSelector() {
    levels.forEach((campaignLevel, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(index + 1);
      button.addEventListener("click", () => loadLevel(index));
      levelSelect.appendChild(button);
      levelButtons.push(button);
    });
  }

  function setOverlay(eyebrow, title, copy, buttonText, showControls) {
    overlayEyebrow.textContent = eyebrow;
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    overlayAction.innerHTML = `${buttonText} <span aria-hidden="true">→</span>`;
    overlayControls.hidden = !showControls;
    overlay.classList.remove("is-hidden");
  }

  function hideOverlay() {
    overlay.classList.add("is-hidden");
  }

  function startGame() {
    if (state === "won") resetLevel();
    state = "playing";
    hideOverlay();
    pauseButton.disabled = false;
    pauseButton.setAttribute("aria-label", "Pause game");
    pauseButton.innerHTML = 'Ⅱ <span>Pause</span>';
    lastTime = performance.now();
    if (soundEnabled) unlockAudio();
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      setOverlay("TAKE A BREATHER", "Game paused", "Your floaty friends are safely frozen in place.", "Resume game", false);
      pauseButton.setAttribute("aria-label", "Resume game");
      pauseButton.innerHTML = '▶ <span>Resume</span>';
    } else if (state === "paused") {
      startGame();
    }
  }

  function updateHud() {
    const fan = fans[selectedFan];
    const delivered = items.filter(item => item.delivered).length;
    levelLabel.textContent = `LEVEL ${currentLevelIndex + 1} · ${level.name.toUpperCase()}`;
    deliveryCount.textContent = `${delivered} / ${items.length}`;
    selectedFanName.textContent = `Fan ${selectedFan + 1}`;
    fanStatusDot.classList.toggle("is-off", !fan.active);
    fanStatusText.textContent = fan.active ? "ON" : "OFF";
    const degrees = Math.round(fan.angle * 180 / Math.PI);
    fanAngle.textContent = `${degrees < 0 ? "−" : "+"}${Math.abs(degrees)}°`;
    toggleButton.classList.toggle("is-off", !fan.active);
    toggleButton.setAttribute("aria-pressed", String(fan.active));
    toggleLabel.textContent = fan.active ? "Fan on" : "Fan off";
    fanButtons.forEach((button, index) => {
      const selected = index === selectedFan;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("objective").textContent =
      delivered === items.length ? "Every floaty friend made it!" : `Guide all ${items.length} items to the basket`;
    levelButtons.forEach((button, index) => {
      const locked = index > unlockedLevelIndex;
      button.disabled = locked;
      button.setAttribute("aria-label", `Level ${index + 1}: ${levels[index].name}${locked ? " (locked)" : ""}`);
      if (index === currentLevelIndex) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  }

  function selectFan(index) {
    selectedFan = index;
    updateHud();
  }

  function toggleFan() {
    const fan = fans[selectedFan];
    fan.active = !fan.active;
    if (fan.active) {
      addBurst(fan.x + Math.cos(fan.angle) * 28, fan.y - 22 + Math.sin(fan.angle) * 28, "#fff3bf", 9);
      playTone(480, 0.08, "sine");
    } else {
      playTone(260, 0.07, "sine");
    }
    updateHud();
  }

  function aimFan(amount) {
    const fan = fans[selectedFan];
    fan.angle = clamp(fan.angle + amount, -1.48, -0.08);
    updateHud();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    draw();
  }

  function update(dt) {
    worldTime += dt;
    for (const item of items) {
      if (item.delivered) continue;

      item.vy += item.gravity * dt;
      for (const fan of fans) {
        if (!fan.active) continue;
        const originX = fan.x + Math.cos(fan.angle) * 24;
        const originY = fan.y - 22 + Math.sin(fan.angle) * 24;
        const dx = item.x - originX;
        const dy = item.y - originY;
        const along = dx * Math.cos(fan.angle) + dy * Math.sin(fan.angle);
        if (along < 0 || along > fan.range) continue;
        const across = Math.abs(dx * -Math.sin(fan.angle) + dy * Math.cos(fan.angle));
        const width = 32 + along * 0.38;
        if (across > width) continue;
        const distanceFade = 1 - along / fan.range;
        const edgeFade = 1 - across / width;
        const fade = distanceFade * distanceFade * edgeFade;
        item.vx += Math.cos(fan.angle) * fan.strength * fade / item.mass * dt;
        item.vy += Math.sin(fan.angle) * fan.strength * fade / item.mass * dt;
      }

      const damping = Math.exp(-item.drag * dt);
      item.vx *= damping;
      item.vy *= damping;
      item.vx = clamp(item.vx, -390, 390);
      item.vy = clamp(item.vy, -470, 470);
      item.x += item.vx * dt;
      item.y += item.vy * dt;

      resolveWorldCollision(item);
      resolvePlatformCollisions(item);
      resolveGoalCollision(item);
      updateGoal(item, dt);
    }
    resolveItemCollisions();
    updateParticles(dt);
    if (items.every(item => item.delivered)) {
      state = "won";
      pauseButton.disabled = true;
      const nextLevelIndex = currentLevelIndex + 1;
      if (nextLevelIndex < levels.length) {
        if (nextLevelIndex > unlockedLevelIndex) {
          unlockedLevelIndex = nextLevelIndex;
          saveUnlockedLevel();
        }
        setOverlay("LEVEL COMPLETE", "A perfect delivery!",
          `Level ${nextLevelIndex + 1}, ${levels[nextLevelIndex].name}, is unlocked. Ready for the next breeze?`,
          "Next level", false);
      } else {
        setOverlay("CAMPAIGN COMPLETE", "Every delivery made!",
          "You guided every floaty friend through all 20 workshop levels. Wonderful work!",
          "Play level 20 again", false);
      }
      playTone(660, 0.12, "sine");
      window.setTimeout(() => playTone(880, 0.18, "sine"), 100);
      updateHud();
    }
  }

  function resolveWorldCollision(item) {
    if (item.x - item.r < 20) {
      item.x = 20 + item.r;
      item.vx = Math.max(0, item.vx) * 0.24;
    }
    if (item.x + item.r > W - 20) {
      item.x = W - 20 - item.r;
      item.vx = Math.min(0, item.vx) * 0.24;
    }
    if (item.y - item.r < 18) {
      item.y = 18 + item.r;
      item.vy = Math.max(0, item.vy) * 0.2;
    }
    if (item.y + item.r > level.floorY) {
      item.y = level.floorY - item.r;
      if (item.vy > 80) surfaceImpact(item, 0, -1);
      item.vy = item.vy > 80 ? -item.vy * 0.12 : 0;
      item.vx *= 0.86;
    }
  }

  function resolvePlatformCollisions(item) {
    for (const platform of level.platforms) {
      const closestX = clamp(item.x, platform.x, platform.x + platform.w);
      const closestY = clamp(item.y, platform.y, platform.y + platform.h);
      let dx = item.x - closestX;
      let dy = item.y - closestY;
      const distance = Math.hypot(dx, dy);
      if (distance >= item.r) continue;

      if (distance > 0.001) {
        const overlap = item.r - distance;
        dx /= distance;
        dy /= distance;
        item.x += dx * overlap;
        item.y += dy * overlap;
        if (Math.abs(dy) > Math.abs(dx)) {
          if (dy < 0) {
            if (item.vy > 75) surfaceImpact(item, 0, -1);
            item.vy = item.vy > 75 ? -item.vy * 0.12 : 0;
          } else item.vy = Math.max(0, item.vy) * 0.2;
        } else {
          item.vx = -item.vx * 0.2;
        }
      } else {
        const toLeft = Math.abs(item.x - platform.x);
        const toRight = Math.abs(platform.x + platform.w - item.x);
        const toTop = Math.abs(item.y - platform.y);
        const toBottom = Math.abs(platform.y + platform.h - item.y);
        const edge = Math.min(toLeft, toRight, toTop, toBottom);
        if (edge === toTop) {
          item.y = platform.y - item.r;
          if (item.vy > 75) surfaceImpact(item, 0, -1);
          item.vy = item.vy > 75 ? -item.vy * 0.12 : 0;
        } else if (edge === toBottom) {
          item.y = platform.y + platform.h + item.r;
          item.vy = Math.max(0, item.vy) * 0.2;
        } else if (edge === toLeft) {
          item.x = platform.x - item.r;
          item.vx = Math.min(0, item.vx) * 0.2;
        } else {
          item.x = platform.x + platform.w + item.r;
          item.vx = Math.max(0, item.vx) * 0.2;
        }
      }
    }
  }

  function resolveGoalCollision(item) {
    const goal = level.goal;
    const left = goal.x + 10;
    const right = goal.x + goal.w - 8;
    const bottom = goal.y + goal.h - 10;
    if (item.y + item.r > goal.y + 12 && item.y - item.r < bottom) {
      if (item.x < left + item.r && item.x > left - item.r) {
        item.x = left + item.r;
        item.vx = Math.max(0, item.vx) * 0.18;
      } else if (item.x > right - item.r && item.x < right + item.r) {
        item.x = right - item.r;
        item.vx = Math.min(0, item.vx) * 0.18;
      }
    }
    if (item.x > left && item.x < right && item.y + item.r > bottom && item.y < bottom + item.r) {
      item.y = bottom - item.r;
      item.vy = item.vy > 85 ? -item.vy * 0.1 : 0;
      item.vx *= 0.9;
    }
  }

  function resolveItemCollisions() {
    const active = items.filter(item => !item.delivered);
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i];
        const b = active[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        const minDistance = a.r + b.r;
        if (distance >= minDistance) continue;
        if (distance < 0.001) { dx = 1; dy = 0; distance = 1; }
        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = minDistance - distance;
        a.x -= nx * overlap * 0.5;
        a.y -= ny * overlap * 0.5;
        b.x += nx * overlap * 0.5;
        b.y += ny * overlap * 0.5;
        const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (relative < 0) {
          const impulse = -(1 + 0.28) * relative / (1 / a.mass + 1 / b.mass);
          a.vx -= impulse * nx / a.mass;
          a.vy -= impulse * ny / a.mass;
          b.vx += impulse * nx / b.mass;
          b.vy += impulse * ny / b.mass;
        }
      }
    }
  }

  function updateGoal(item, dt) {
    const goal = level.goal;
    const inside = item.x > goal.x + 10 && item.x < goal.x + goal.w - 8 &&
      item.y > goal.y + 12 && item.y < goal.y + goal.h - 10;
    if (inside) {
      item.goalTime += dt;
      if (item.goalTime >= 0.62) {
        item.delivered = true;
        item.vx = 0;
        item.vy = 0;
        addBurst(item.x, item.y, "#fff0a8", 18);
        playTone(720, 0.14, "triangle");
        updateHud();
      }
    } else {
      item.goalTime = Math.max(0, item.goalTime - dt * 2);
    }
  }

  function surfaceImpact(item, nx, ny) {
    if (Math.abs(item.vy) < 120) return;
    addBurst(item.x + nx * item.r, item.y + ny * item.r, item.color, 4);
    playTone(190 + Math.random() * 70, 0.035, "triangle", 0.025);
  }

  function addBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 100;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 20,
        life: 0.3 + Math.random() * 0.42, maxLife: 0.72,
        size: 2 + Math.random() * 3, color
      });
    }
  }

  function updateParticles(dt) {
    for (const particle of particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 100 * dt;
    }
    particles = particles.filter(particle => particle.life > 0);
  }

  function draw() {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    drawBackground();
    drawDecorations();
    drawGoal();
    drawPlatforms();
    drawAirflows();
    drawFans();
    drawItems();
    drawParticles();
    drawForeground();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#dcefed");
    sky.addColorStop(0.65, "#f5eede");
    sky.addColorStop(1, "#e8d8ba");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#f5eddb";
    ctx.fillRect(20, 20, W - 40, level.floorY - 20);
    ctx.fillStyle = "#d5e7df";
    ctx.fillRect(20, 20, W - 40, 13);
    ctx.fillStyle = "#c1d9ce";
    ctx.fillRect(20, 33, W - 40, 5);

    ctx.fillStyle = "#d8c6a5";
    ctx.fillRect(20, level.floorY, W - 40, H - level.floorY);
    ctx.fillStyle = "#bba887";
    ctx.fillRect(20, level.floorY, W - 40, 8);
    ctx.strokeStyle = "rgba(132,111,80,.15)";
    ctx.lineWidth = 2;
    for (let x = 35; x < W - 20; x += 74) {
      ctx.beginPath();
      ctx.moveTo(x, level.floorY + 9);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = level.floorY + 35; y < H; y += 37) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(W - 20, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#b9d1c7";
    ctx.fillRect(20, 20, 9, H - 20);
    ctx.fillRect(W - 29, 20, 9, H - 20);

    const windowGrad = ctx.createLinearGradient(75, 58, 75, 180);
    windowGrad.addColorStop(0, "#9ed8d3");
    windowGrad.addColorStop(1, "#d7f0dc");
    roundedRect(58, 58, 176, 116, 14, "#a78563");
    roundedRect(66, 66, 160, 100, 9, windowGrad);
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(146, 69); ctx.lineTo(146, 163);
    ctx.moveTo(70, 116); ctx.lineTo(222, 116);
    ctx.stroke();
    drawCloud(94, 92, 0.7);
    drawCloud(181, 137, 0.48);
  }

  function drawDecorations() {
    // Wall bunting
    const flags = ["#ee9a78", "#f0c16d", "#8cc3ae", "#a9b5d8", "#e99ca3"];
    for (let i = 0; i < 8; i++) {
      const x = 295 + i * 39;
      const y = 55 + Math.sin(i * 0.7) * 5;
      ctx.fillStyle = flags[i % flags.length];
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + 25, y + 3); ctx.lineTo(x + 13, y + 25);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#a78865";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(285, 53); ctx.quadraticCurveTo(435, 82, 610, 56); ctx.stroke();

    // Small wall shelf and jars
    roundedRect(63, 214, 143, 13, 5, "#a78059");
    roundedRect(82, 186, 27, 28, 7, "#f2c56f");
    roundedRect(119, 191, 24, 23, 6, "#e88e79");
    roundedRect(154, 183, 31, 31, 7, "#82b9a4");
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.fillRect(88, 192, 5, 15); ctx.fillRect(125, 196, 4, 12); ctx.fillRect(161, 188, 5, 19);

    // Hanging plant on the far wall
    roundedRect(858, 58, 43, 35, 8, "#d88c72");
    ctx.fillStyle = "#51967b";
    for (let i = 0; i < 5; i++) {
      const x = 863 + i * 8;
      ctx.beginPath();
      ctx.ellipse(x, 58 - (i % 2) * 6, 8, 15, (i - 2) * 0.23, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#b88157";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(861, 93); ctx.lineTo(898, 93); ctx.stroke();

    // Little wall stars
    drawStar(290, 157, 8, "#efbf72");
    drawStar(747, 94, 7, "#e99b86");
    drawStar(777, 180, 5, "#8dbdae");
    drawStar(263, 252, 5, "#e7a3a2");

    // Start zone marker
    ctx.fillStyle = "rgba(241,183,99,.13)";
    ctx.beginPath(); ctx.ellipse(145, 540, 82, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a28d6b";
    ctx.font = "800 11px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText("START", 143, 550);

    // Route dotted hint
    ctx.setLineDash([4, 9]);
    ctx.strokeStyle = "rgba(113,153,142,.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(230, 451); ctx.quadraticCurveTo(435, 304, 588, 333);
    ctx.quadraticCurveTo(730, 303, 824, 246); ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawCloud(x, y, scale) {
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath();
    ctx.ellipse(x, y, 23 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 9 * scale, y - 5 * scale, 11 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 5 * scale, y - 7 * scale, 13 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStar(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? r * 0.43 : r;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }

  function drawPlatforms() {
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      ctx.fillStyle = "rgba(73,82,66,.12)";
      roundedRect(p.x + 4, p.y + 7, p.w, p.h, 7, "rgba(73,82,66,.12)");
      const colors = ["#c98960", "#8eaa85", "#d4a967"];
      roundedRect(p.x, p.y, p.w, p.h, 7, colors[i]);
      roundedRect(p.x, p.y, p.w, 7, 5, i === 1 ? "#b5c6a0" : "#e4bd7d");
      ctx.strokeStyle = "rgba(95,75,48,.22)";
      ctx.lineWidth = 2;
      roundedRectOutline(p.x, p.y, p.w, p.h, 7);
      for (let x = p.x + 17; x < p.x + p.w - 8; x += 33) {
        ctx.fillStyle = "rgba(255,255,255,.28)";
        ctx.beginPath(); ctx.arc(x, p.y + 15, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawGoal() {
    const g = level.goal;
    const delivered = items.filter(item => item.delivered).length;
    const glow = delivered > 0 || items.some(item => {
      const inside = item.x > g.x + 10 && item.x < g.x + g.w - 8 && item.y > g.y + 12 && item.y < g.y + g.h - 10;
      return inside && !item.delivered;
    });
    ctx.save();
    ctx.shadowColor = glow ? "rgba(255,193,96,.8)" : "rgba(61,74,55,.15)";
    ctx.shadowBlur = glow ? 22 : 8;
    roundedRect(g.x, g.y, g.w, g.h, 17, "#d9a85d");
    ctx.restore();
    roundedRect(g.x + 7, g.y + 6, g.w - 14, g.h - 9, 13, "#f4d18c");
    roundedRect(g.x + 14, g.y + 17, g.w - 28, g.h - 27, 10, glow ? "#f8e9b9" : "#ead9a9");
    ctx.save();
    ctx.beginPath();
    roundedRectPath(g.x + 12, g.y + 13, g.w - 24, g.h - 20, 10);
    ctx.clip();
    for (let x = g.x + 17; x < g.x + g.w - 12; x += 13) {
      ctx.strokeStyle = "rgba(179,126,56,.57)";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, g.y + 19); ctx.lineTo(x + 13, g.y + g.h - 10); ctx.stroke();
    }
    ctx.restore();
    roundedRect(g.x + 7, g.y + 7, g.w - 14, 15, 8, "#e7b968");
    ctx.fillStyle = "#816644";
    ctx.font = "800 11px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText("BASKET", g.x + g.w / 2, g.y - 10);
    if (glow) {
      ctx.fillStyle = "#fff4c0";
      ctx.beginPath();
      ctx.arc(g.x + g.w / 2, g.y - 25 + Math.sin(worldTime * 5) * 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAirflows() {
    for (const fan of fans) {
      if (!fan.active) continue;
      const ox = fan.x + Math.cos(fan.angle) * 24;
      const oy = fan.y - 22 + Math.sin(fan.angle) * 24;
      const spread = Math.atan(0.38);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(fan.angle - spread) * fan.range, oy + Math.sin(fan.angle - spread) * fan.range);
      ctx.arc(ox, oy, fan.range, fan.angle - spread, fan.angle + spread);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(ox, oy, ox + Math.cos(fan.angle) * fan.range, oy + Math.sin(fan.angle) * fan.range);
      gradient.addColorStop(0, fan.color === "#e88868" ? "rgba(235,143,109,.19)" : "rgba(83,165,177,.18)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const progress = ((worldTime * (reducedMotion.matches ? 0.12 : 0.38) + i / 6) % 1);
        const distance = 35 + progress * (fan.range - 45);
        const side = Math.sin(worldTime * 2 + i * 2.4) * (9 + distance * 0.07);
        const x = ox + Math.cos(fan.angle) * distance - Math.sin(fan.angle) * side;
        const y = oy + Math.sin(fan.angle) * distance + Math.cos(fan.angle) * side;
        ctx.globalAlpha = (1 - progress) * 0.5;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2 + (1 - progress);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(fan.angle) * (12 + 10 * (1 - progress)), y + Math.sin(fan.angle) * (12 + 10 * (1 - progress)));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawFans() {
    fans.forEach((fan, index) => {
      const selected = selectedFan === index;
      const headX = fan.x;
      const headY = fan.y - 27;
      ctx.save();
      if (selected) {
        ctx.strokeStyle = "rgba(22,139,131,.75)";
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(fan.x, headY, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = "rgba(71,75,63,.15)";
      ctx.beginPath(); ctx.ellipse(fan.x, fan.y + 1, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
      roundedRect(fan.x - 6, headY + 21, 12, 21, 5, "#84979a");
      roundedRect(fan.x - 22, headY + 38, 44, 9, 5, "#657d82");
      ctx.fillStyle = fan.active ? "#ecaa65" : "#a8b2ae";
      ctx.beginPath(); ctx.arc(headX, headY, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#52676e";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(headX, headY, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(55,74,78,.58)";
      ctx.lineWidth = 1.4;
      for (let r = 5; r <= 20; r += 5) {
        ctx.beginPath(); ctx.arc(headX, headY, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.save();
      ctx.translate(headX, headY);
      if (!reducedMotion.matches && fan.active) ctx.rotate(worldTime * 6);
      ctx.fillStyle = fan.active ? "#ffedc5" : "#e2e5df";
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.ellipse(0, -10, 4.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#60777c";
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const arrowLength = 47;
      const ax = fan.x + Math.cos(fan.angle) * arrowLength;
      const ay = headY + Math.sin(fan.angle) * arrowLength;
      ctx.strokeStyle = fan.active ? "#fff" : "#68797b";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(fan.x, headY); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.cos(fan.angle - .55) * 10, ay - Math.sin(fan.angle - .55) * 10);
      ctx.lineTo(ax - Math.cos(fan.angle + .55) * 10, ay - Math.sin(fan.angle + .55) * 10);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#fffdf7";
      ctx.beginPath(); ctx.arc(fan.x + 23, headY - 19, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#526970";
      ctx.font = "800 11px Trebuchet MS";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(index + 1), fan.x + 23, headY - 19);
      ctx.restore();
    });
  }

  function drawItems() {
    for (const item of items) {
      if (item.delivered) continue;
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.shadowColor = "rgba(58,61,55,.22)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 3;
      if (item.type === "ball") {
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(0, 0, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#b98243";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, -3); ctx.quadraticCurveTo(0, -10, 8, -3);
        ctx.moveTo(-7, 4); ctx.quadraticCurveTo(0, 10, 7, 4);
        ctx.stroke();
      } else if (item.type === "feather") {
        ctx.rotate(Math.atan2(item.vy, item.vx) * 0.18 - 0.55);
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.moveTo(-item.r * .85, item.r * .9);
        ctx.quadraticCurveTo(-item.r * .2, -item.r * 1.3, item.r * .95, -item.r);
        ctx.quadraticCurveTo(item.r * .65, item.r * .65, -item.r * .85, item.r * .9);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#b8667a";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-2, 0, 9, -6); ctx.stroke();
      } else {
        ctx.fillStyle = item.color;
        ctx.beginPath(); ctx.ellipse(0, -2, item.r * .83, item.r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#477e72";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(0, item.r - 3); ctx.lineTo(-2, item.r + 4); ctx.lineTo(3, item.r + 7); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.6)";
        ctx.beginPath(); ctx.ellipse(-4, -7, 3, 5, -.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const particle of particles) {
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawForeground() {
    ctx.strokeStyle = "#bba987";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 20); ctx.lineTo(W - 20, 20);
    ctx.moveTo(20, 20); ctx.lineTo(20, level.floorY);
    ctx.moveTo(W - 20, 20); ctx.lineTo(W - 20, level.floorY);
    ctx.stroke();
  }

  function roundedRect(x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    roundedRectPath(x, y, w, h, r);
    ctx.fill();
  }

  function roundedRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function roundedRectOutline(x, y, w, h, r) {
    roundedRectPath(x, y, w, h, r);
    ctx.stroke();
  }

  function unlockAudio() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioContext = new AudioContextClass();
    }
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
  }

  function playTone(frequency, duration, type, volume) {
    if (!soundEnabled) return;
    unlockAudio();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type || "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume || 0.045, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function loop(now) {
    const dt = Math.min((now - (lastTime || now)) / 1000, 0.033);
    lastTime = now;
    if (state === "playing") update(dt);
    else updateParticles(dt);
    draw();
    frameHandle = window.requestAnimationFrame(loop);
  }

  function handleCanvasPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * W / rect.width;
    const y = (event.clientY - rect.top) * H / rect.height;
    let nearest = -1;
    let nearestDistance = Infinity;
    fans.forEach((fan, index) => {
      const distance = Math.hypot(x - fan.x, y - (fan.y - 24));
      if (distance < 50 && distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    if (nearest !== -1) selectFan(nearest);
  }

  function handleKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "arrowright" || key === " " || key === "a" || key === "d" || key === "f" || key === "escape") {
      event.preventDefault();
    }
    if (key === "arrowleft" || key === "a") aimFan(-0.055);
    else if (key === "arrowright" || key === "d") aimFan(0.055);
    else if (key === "f") toggleFan();
    else if (key === " " || key === "escape") {
      if (state === "ready") startGame();
      else if (state === "won") continueCampaign();
      else togglePause();
    } else if (key === "1") selectFan(0);
    else if (key === "2") selectFan(1);
  }

  function continueCampaign() {
    if (state === "won") {
      const nextLevelIndex = Math.min(currentLevelIndex + 1, levels.length - 1);
      loadLevel(nextLevelIndex);
    }
    startGame();
  }

  fanButtons.forEach((button, index) => button.addEventListener("click", () => selectFan(index)));
  document.getElementById("toggle-fan-button").addEventListener("click", toggleFan);
  document.getElementById("aim-left-button").addEventListener("click", () => aimFan(-0.055));
  document.getElementById("aim-right-button").addEventListener("click", () => aimFan(0.055));
  document.getElementById("reset-button").addEventListener("click", resetLevel);
  document.getElementById("pause-button").addEventListener("click", togglePause);
  overlayAction.addEventListener("click", continueCampaign);
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
    soundButton.innerHTML = `♫ <span>Sound ${soundEnabled ? "on" : "off"}</span>`;
    if (soundEnabled) {
      unlockAudio();
      playTone(520, 0.08, "sine");
    }
  });
  canvas.addEventListener("pointerdown", handleCanvasPointer);
  window.addEventListener("keydown", handleKey);
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("orientationchange", resizeCanvas);

  unlockedLevelIndex = readUnlockedLevel();
  createLevelSelector();
  resetLevel();
  resizeCanvas();
  frameHandle = window.requestAnimationFrame(loop);

  // Keep the single animation loop alive for the lifetime of the page.
  void frameHandle;
})();