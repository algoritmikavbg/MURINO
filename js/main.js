// main.js — с переходами между уровнями
import { initInput, isDown } from "./input.js";
import { Player } from "./player.js";
import { NPC } from "./npc.js";
import { Level } from "./level.js";
import { MilkVillageLevel } from "./milklevel.js";
import { Spider } from "./spider.js";
import { ParticleSystem } from "./particles.js";
import { QuestManager } from "./quest.js";
import { Menu, DIFFICULTY } from "./menu.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;

initInput();

let level, player, npcs, spiders, particles, quest;
let currentLevel = "murino"; // "murino" | "milk"
let cam = { x: 0, y: 0 };
let lastTime = 0;
let running = false;
let snowTimer = 0;

const hpEl = document.getElementById("hp");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");
const restartBtn = document.getElementById("restart-btn");
const giftsTotalEl = document.getElementById("gifts-total");
const treesEl = document.getElementById("trees");

let menu;
let savedDiff = null;

restartBtn.addEventListener("click", () => {
  overlay.classList.add("hidden");
  running = false;
  if (menu) menu.show();
});

function initGame(diffKey, cfg) {
  savedDiff = { diffKey, cfg };
  currentLevel = "murino";

  level = new Level(cfg.gifts);
  player = new Player(120, 560);
  player.maxHp = cfg.hp;
  player.hp = cfg.hp;
  player._eHeld = false;
  player.webSlow = 0;

  particles = new ParticleSystem();
  particles.reset();

  quest = new QuestManager(cfg.gifts);
  quest.setQuestText("Поговори с Котом-Калько");
  quest.updateGiftsUI();
  giftsTotalEl.textContent = String(cfg.gifts);
  treesEl.textContent = "0";

  spawnMurinoNPCs(cfg);
  spiders = [];

  cam.x = 0;
  cam.y = 0;
  snowTimer = 0;
  lastTime = performance.now();
  running = true;
  requestAnimationFrame(loop);
}

function spawnMurinoNPCs(cfg) {
  const baseNpcs = [
    new NPC({ type: "cat", name: "Кот-Калько", x: 300, y: 560, w: 90, h: 80, hostile: false }),
    new NPC({ type: "mellstroy", name: "MELLSTROY (союзник)", x: 1000, y: 560, w: 80, h: 90, hostile: false }),
  ];

  const enemyTemplates = [
    { type: "fog",        name: "THE FOG",          x: 1300, y: 560, speed: cfg.enemySpeed,        attackDamage: 20 },
    { type: "fog_guard",  name: "THE FOG · Страж",  x: 2500, y: 560, speed: cfg.enemySpeed * 0.7,  attackDamage: 30 },
    { type: "fog_shadow", name: "THE FOG · Тень",   x: 3600, y: 560, speed: cfg.enemySpeed * 1.4,  attackDamage: 15 },
    { type: "fog",        name: "THE FOG",          x: 4600, y: 560, speed: cfg.enemySpeed * 1.1,  attackDamage: 20 },
    { type: "fog_guard",  name: "THE FOG · Страж",  x: 5300, y: 560, speed: cfg.enemySpeed * 0.7,  attackDamage: 30 },
  ];

  const enemies = enemyTemplates.slice(0, cfg.enemies).map((e) => {
    const safeX = findSafeSpawnX(e.x, 500, player, baseNpcs);
    return new NPC({
      type: e.type,
      name: e.name,
      x: safeX, y: e.y, w: 80, h: 95,
      hostile: true,
      speed: e.speed,
      attackDamage: e.attackDamage,
      patrolMin: safeX - 150,
      patrolMax: safeX + 150,
      safeDistance: 260,
    });
  });

  npcs = [...baseNpcs, ...enemies];
}

function findSafeSpawnX(desiredX, minDist, player, baseNpcs) {
  let x = desiredX;
  const blockers = [player.x, ...baseNpcs.map((n) => n.x)];
  for (let i = 0; i < 20; i++) {
    let tooClose = false;
    for (const bx of blockers) {
      if (Math.abs(x - bx) < minDist) { tooClose = true; break; }
    }
    if (!tooClose) break;
    x += 300;
  }
  if (x > level.width - 200) x = level.width - 400;
  return x;
}

// ===== Переход на мини-уровень =====
function enterMilkVillage() {
  currentLevel = "milk";
  level = new MilkVillageLevel();

  // Возвращаем игрока к началу мини-уровня
  player.x = 120;
  player.y = 560;
  player.vx = 0;
  player.vy = 0;

  npcs = [];
  spiders = [];

  // Пауки — количество зависит от сложности
  const spiderCount = Math.min(5, 2 + Math.floor(DIFFICULTY[savedDiff.diffKey].enemies / 2) + 1);
  const spiderSpots = [
    { x: 700, y: 560 }, { x: 1200, y: 560 }, { x: 1800, y: 560 },
    { x: 2300, y: 560 }, { x: 2700, y: 560 },
  ];
  for (let i = 0; i < spiderCount; i++) {
    const s = spiderSpots[i % spiderSpots.length];
    spiders.push(new Spider(s.x, s.y));
  }

  cam.x = 0;
  cam.y = 0;
  showToast("🕷️ СЕЛО МОЛОЧНОЕ — опасно! Пауки повсюду!");
}

function returnToMurino() {
  currentLevel = "murino";
  level = new Level(savedDiff.cfg.gifts);

  // Восстанавливаем прогресс по подаркам и ёлкам? — проще оставить как есть,
  // но для чистоты: возвращаем игрока к баньке
  player.x = 5600;
  player.y = 560;
  player.vx = 0;
  player.vy = 0;

  spawnMurinoNPCs(savedDiff.cfg);
  spiders = [];

  cam.x = 0;
  cam.y = 0;
  showToast("🏠 Возврат в Мурино");
}

function showToast(text) {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = `
    position: absolute; top: 80px; left: 50%; transform: translateX(-50%);
    background: rgba(10,14,30,0.9); color: #ffd94a; padding: 10px 22px;
    border-radius: 10px; font-size: 16px; border: 1px solid #59a7ff;
    z-index: 30; pointer-events: none; transition: opacity 0.5s;
  `;
  document.getElementById("game-wrap").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; }, 2500);
  setTimeout(() => { el.remove(); }, 3000);
}

function loop(now) {
  if (!running) return;
  const dt = Math.min(0.033, (now - lastTime) / 1000 || 0.016);
  lastTime = now;

  update(dt);
  render();

  if (player.hp <= 0) { gameOver(); return; }
  if (quest.state === "done" && currentLevel === "murino") { winGame(); return; }

  requestAnimationFrame(loop);
}

function update(dt) {
  snowTimer += dt;
  if (snowTimer > 0.05) {
    for (let i = 0; i < 3; i++) particles.emitSnow(W, H);
    snowTimer = 0;
  }

  if (!quest.dialogueActive) {
    player.update(dt, level);
  } else {
    player.vx = 0;
  }

  // НПС (на мини-уровне npcs пуст)
  for (const npc of npcs) npc.update(dt, player, level);

  // Пауки
  for (const sp of spiders) sp.update(dt, player, level);

  // Подарки (только на основном уровне)
  if (currentLevel === "murino") {
    for (const g of level.gifts) {
      if (!g.collected && aabb(player, g)) {
        g.collected = true;
        player.gifts++;
        quest.onGiftCollected();
        particles.emitGift(g.x + g.w / 2, g.y + g.h / 2);
      }
    }

    if (quest.state === "activateTrees") {
      for (const tree of level.trees) {
        if (!tree.active && aabb(player, tree)) {
          tree.active = true;
          quest.onTreeActivated();
          particles.emitGift(tree.x + tree.w / 2, tree.y + tree.h / 2);
          treesEl.textContent = String(quest.treesActivated);
        }
      }
    }
  }

  // E — диалог / портал / взаимодействие
  const eDown = isDown("KeyE");
  if (eDown && !player._eHeld) {
    player._eHeld = true;

    if (quest.dialogueActive) {
      quest.advanceDialogue();
    } else {
      // Проверка порталов
      let usedPortal = false;
      for (const portal of level.portals || []) {
        if (aabb(player, portal)) {
          if (portal.target === "milk_village") {
            enterMilkVillage();
            usedPortal = true;
            break;
          } else if (portal.target === "murino") {
            returnToMurino();
            usedPortal = true;
            break;
          }
        }
      }
      // Диалоги с НПС
      if (!usedPortal) {
        for (const npc of npcs) {
          if (!npc.hostile && npc.isNear(player)) {
            handleNPCTalk(npc);
            break;
          }
        }
      }
    }
  }
  if (!eDown) player._eHeld = false;

  particles.update(dt, W, H);

  const targetX = player.x + player.w / 2 - W / 2;
  const targetY = player.y + player.h / 2 - H / 2;
  cam.x += (clamp(targetX, 0, level.width - W) - cam.x) * Math.min(1, dt * 6);
  cam.y += (clamp(targetY, 0, level.height - H) - cam.y) * Math.min(1, dt * 6);

  hpEl.textContent = String(Math.max(0, Math.floor(player.hp)));
}

function handleNPCTalk(npc) {
  if (npc.type === "cat") {
    if (quest.state === "start") {
      quest.startDialogue("Кот-Калько", [
        "Мяу... Новый год в Мурино отменили!",
        `Собери ${quest.giftsTotal} подарков по гигахрущёвкам!`,
        "Потом активируй 3 ёлки и вернись ко мне.",
        "Осторожно: THE FOG уже близко...",
        "А ещё в конце Мурино стоит странная БАНЬКА. Говорят, она ведёт в СЕЛО МОЛОЧНОЕ...",
      ], () => {
        quest.state = "collectGifts";
        quest.setQuestText(`Собери подарки (0/${quest.giftsTotal})`);
      });
    } else if (quest.state === "collectGifts") {
      quest.startDialogue("Кот-Калько", [
        `Собрано ${quest.giftsCollected}/${quest.giftsTotal}. Ищи выше, на балконах!`,
      ]);
    } else if (quest.state === "activateTrees") {
      quest.startDialogue("Кот-Калько", [
        "Подарки есть! Теперь активируй 3 ёлки в Мурино.",
        "Они стоят на земле, но путь к ним опасен.",
      ]);
    } else if (quest.state === "returnToCat") {
      quest.startDialogue("Кот-Калько", [
        "Ого! Ты активировал все ёлки!",
        "Теперь Новый год в Мурино спасён! Мяу-ура!",
        "THE FOG отступил... но помни: он всегда рядом.",
      ], () => { quest.state = "done"; });
    }
  } else if (npc.type === "mellstroy") {
    quest.startDialogue("MELLSTROY (союзник)", [
      "Бро, ты тоже за Новый год? Красавчик!",
      "Держи совет: прыгай двойным прыжком и бегай шифтом.",
      "THE FOG не ходит по воздуху — используй балконы!",
      "Слышал, в конце Мурино есть банька-портал в Село Молочное. Там пауки...",
    ]);
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  level.draw(ctx, cam, performance.now() / 1000);

  // Подарки (только основной уровень)
  if (currentLevel === "murino") {
    for (const g of level.gifts) {
      if (g.collected) continue;
      drawGift(ctx, g.x - cam.x, g.y - cam.y, g.w, g.h);
    }
  }

  for (const npc of npcs) npc.draw(ctx, cam);
  for (const sp of spiders) sp.draw(ctx, cam);
  player.draw(ctx, cam);
  particles.draw(ctx, cam);

  // Виньетка
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.9);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  drawInteractionHint();
}

function drawGift(ctx, x, y, w, h) {
  ctx.fillStyle = "#e63946";
  ctx.fillRect(x, y + 8, w, h - 8);
  ctx.fillStyle = "#ffd94a";
  ctx.fillRect(x - 2, y, w + 4, 10);
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x + w / 2 - 5, y - 2, 5, 0, Math.PI * 2);
  ctx.arc(x + w / 2 + 5, y - 2, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawInteractionHint() {
  if (quest.dialogueActive) return;

  // Портал
  for (const portal of level.portals || []) {
    if (aabb(player, portal)) {
      ctx.save();
      ctx.font = "bold 15px Segoe UI, Arial";
      ctx.textAlign = "center";
      const txt = "Нажми E — войти в баньку";
      const tw = ctx.measureText(txt).width + 18;
      const cx = portal.x - cam.x + portal.w / 2;
      const cy = portal.y - cam.y - portal.h - 20;
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(cx - tw / 2, cy - 15, tw, 24);
      ctx.fillStyle = "#7ad8ff";
      ctx.fillText(txt, cx, cy + 2);
      ctx.restore();
      return;
    }
  }

  // НПС
  for (const npc of npcs) {
    if (!npc.hostile && npc.isNear(player)) {
      ctx.save();
      ctx.font = "bold 15px Segoe UI, Arial";
      ctx.textAlign = "center";
      const txt = "Нажми E";
      const tw = ctx.measureText(txt).width + 18;
      const cx = npc.x - cam.x + npc.w / 2;
      const cy = npc.y - cam.y - 50;
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(cx - tw / 2, cy - 15, tw, 24);
      ctx.fillStyle = "#ffe07a";
      ctx.fillText(txt, cx, cy + 2);
      ctx.restore();
      break;
    }
  }
}

function gameOver() {
  running = false;
  overlayTitle.textContent = currentLevel === "milk"
    ? "Пауки Село Молочное сожрали тебя..."
    : "THE FOG поглотил Мурино...";
  overlayText.textContent =
    "Жуткие твари оказались сильнее. Но Новый год ещё можно спасти — попробуй снова!";
  overlay.classList.remove("hidden");
}

function winGame() {
  running = false;
  overlayTitle.textContent = "🎄 Новый год возвращён в Мурино!";
  overlayText.textContent =
    "MELLSTROY спас праздник! Кот-Калько доволен, а THE FOG отступил. Красавчик!";
  overlay.classList.remove("hidden");
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

menu = new Menu((diffKey, cfg) => {
  initGame(diffKey, cfg);
});
menu.show();