// level.js — уровень «Мурино» с уменьшенным числом балконов и банькой-порталом
export class Level {
    constructor(giftCount = 5) {
      this.width = 6000;
      this.height = 720;
      this.respawn = { x: 120, y: 560 };
  
      // Земля-сегменты с пропастями
      this.platforms = [
        { x: 0,    y: 660, w: 700,  h: 60, type: "ground" },
        { x: 820,  y: 660, w: 600,  h: 60, type: "ground" },
        { x: 1560, y: 660, w: 500,  h: 60, type: "ground" },
        { x: 2200, y: 660, w: 700,  h: 60, type: "ground" },
        { x: 3050, y: 660, w: 550,  h: 60, type: "ground" },
        { x: 3750, y: 660, w: 600,  h: 60, type: "ground" },
        { x: 4500, y: 660, w: 700,  h: 60, type: "ground" },
        { x: 5350, y: 660, w: 650,  h: 60, type: "ground" },
  
        // Балконы — теперь их 8, расположены продуманно (паркур-цепочки)
        { x: 420,  y: 540, w: 160, h: 20, type: "balcony" },
        { x: 640,  y: 440, w: 150, h: 20, type: "balcony" },
        { x: 1120, y: 400, w: 140, h: 20, type: "balcony" },
        { x: 1700, y: 460, w: 180, h: 20, type: "balcony" },
        { x: 2360, y: 480, w: 170, h: 20, type: "balcony" },
        { x: 2880, y: 500, w: 160, h: 20, type: "balcony" },
        { x: 3500, y: 420, w: 160, h: 20, type: "balcony" },
        { x: 4250, y: 400, w: 160, h: 20, type: "balcony" },
      ];
  
      // Подарки
      const giftSpots = [
        { x: 700,  y: 390 }, { x: 1450, y: 470 }, { x: 2050, y: 300 },
        { x: 2700, y: 320 }, { x: 3300, y: 350 }, { x: 4350, y: 320 },
        { x: 5100, y: 300 }, { x: 5700, y: 360 },
      ];
      this.gifts = giftSpots.slice(0, giftCount).map((g) => ({
        ...g, w: 30, h: 30, collected: false,
      }));
  
      // Ёлки
      this.trees = [
        { x: 1500, y: 580, w: 56, h: 90, active: false },
        { x: 3000, y: 580, w: 56, h: 90, active: false },
        { x: 4800, y: 580, w: 56, h: 90, active: false },
      ];
  
      // 🌀 Секретный портал — банька (на основном уровне)
      this.portals = [
        {
          id: "banya_murino",
          x: 5900,
          y: 580,
          w: 100,
          h: 80,
          target: "milk_village",
          label: "Банька",
        },
      ];
  
      // Декор
      this.decor = this._generateDecor();
      this.stars = this._generateStars();
      this.buildingsFar = this._generateBuildings(0.15, 26, 0.6);
      this.buildingsMid = this._generateBuildings(0.35, 18, 0.85);
      this.buildingsNear = this._generateBuildings(0.6, 12, 1.0);
    }
  
    _generateStars() {
      const stars = [];
      for (let i = 0; i < 120; i++) {
        stars.push({
          x: Math.random() * 1280,
          y: Math.random() * 300,
          r: 0.5 + Math.random() * 1.5,
          tw: Math.random() * Math.PI * 2,
        });
      }
      return stars;
    }
  
    _generateBuildings(parallax, count, heightScale) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        const bw = 160 + (i % 3) * 50;
        const bh = (300 + (i % 5) * 70) * heightScale;
        arr.push({
          x: i * (bw + 40) - 100,
          w: bw,
          h: bh,
          windows: Array.from({ length: 8 }, () => Math.random() > 0.3),
        });
      }
      return arr;
    }
  
    _generateDecor() {
      const decor = [];
      for (let i = 0; i < 16; i++) decor.push({ type: "lamp", x: 180 + i * 380, y: 660 });
      for (let i = 0; i < 40; i++) {
        decor.push({
          type: "snowpile",
          x: Math.random() * this.width,
          y: 660,
          w: 40 + Math.random() * 60,
          h: 12 + Math.random() * 14,
        });
      }
      for (let i = 0; i < 10; i++) decor.push({ type: "bench", x: 320 + i * 560, y: 660 });
      for (let i = 0; i < 12; i++) decor.push({ type: "fence", x: 500 + i * 480, y: 660 });
      for (let i = 0; i < 20; i++) {
        decor.push({
          type: "smallTree",
          x: 250 + Math.random() * (this.width - 500),
          y: 660,
          s: 0.7 + Math.random() * 0.5,
        });
      }
      for (let i = 0; i < 8; i++) {
        decor.push({
          type: "car",
          x: 600 + i * 700,
          y: 660,
          color: ["#8a2b2b", "#2b4a8a", "#3a6b3a", "#6b6b6b"][i % 4],
        });
      }
      for (let i = 0; i < 15; i++) decor.push({ type: "wire", x: 180 + i * 380, y: 660 });
      return decor;
    }
  
    draw(ctx, cam, t) {
      const W = 1280, H = 720;
  
      // Небо
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#060b1e");
      sky.addColorStop(0.45, "#16264f");
      sky.addColorStop(0.8, "#2a3d6e");
      sky.addColorStop(1, "#3a4d80");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
  
      // Звёзды
      for (const s of this.stars) {
        const tw = 0.5 + Math.sin(t * 2 + s.tw) * 0.5;
        ctx.globalAlpha = 0.3 + tw * 0.7;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
  
      // Луна
      const moonX = 1050 - cam.x * 0.03;
      ctx.save();
      ctx.shadowColor = "#fffbe0";
      ctx.shadowBlur = 40;
      ctx.fillStyle = "rgba(255, 250, 220, 0.95)";
      ctx.beginPath();
      ctx.arc(moonX, 120, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  
      this._drawBuildings(ctx, cam, this.buildingsFar, 0.15, "#1a2440", "#141c33");
      this._drawBuildings(ctx, cam, this.buildingsMid, 0.35, "#232f52", "#1a233d");
      this._drawBuildings(ctx, cam, this.buildingsNear, 0.6, "#2c3a63", "#1f2a48");
  
      // Туман
      const fogGrad = ctx.createLinearGradient(0, 400, 0, 720);
      fogGrad.addColorStop(0, "rgba(80, 110, 170, 0)");
      fogGrad.addColorStop(1, "rgba(80, 110, 170, 0.25)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 400, W, 320);
  
      // Декор за платформами
      for (const d of this.decor) {
        if (d.type === "wire" || d.type === "lamp") continue;
        this._drawDecorItem(ctx, d, cam, t);
      }
  
      // Платформы
      for (const p of this.platforms) {
        const px = p.x - cam.x;
        const py = p.y - cam.y;
        if (px + p.w < -40 || px > W + 40) continue;
  
        if (p.type === "ground") {
          const snowGrad = ctx.createLinearGradient(0, py, 0, py + 14);
          snowGrad.addColorStop(0, "#f0f6ff");
          snowGrad.addColorStop(1, "#c7d8f5");
          ctx.fillStyle = snowGrad;
          ctx.fillRect(px, py, p.w, 14);
          ctx.fillStyle = "#243254";
          ctx.fillRect(px, py + 14, p.w, p.h - 14);
          ctx.fillStyle = "rgba(0,0,0,0.25)";
          ctx.fillRect(px, py + p.h, p.w, 6);
        } else {
          ctx.fillStyle = "#4d5f8f";
          ctx.fillRect(px, py, p.w, p.h);
          ctx.fillStyle = "#e8f0ff";
          ctx.fillRect(px, py, p.w, 4);
          ctx.strokeStyle = "#3c4a6e";
          ctx.lineWidth = 2;
          for (let x = px + 8; x < px + p.w; x += 18) {
            ctx.beginPath();
            ctx.moveTo(x, py);
            ctx.lineTo(x, py - 16);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(px, py - 16);
          ctx.lineTo(px + p.w, py - 16);
          ctx.stroke();
          ctx.fillStyle = "rgba(240,246,255,0.85)";
          ctx.fillRect(px, py - 18, p.w, 3);
        }
      }
  
      // Провода и фонари
      for (const d of this.decor) {
        if (d.type === "lamp") this._drawLamp(ctx, d, cam, t);
        if (d.type === "wire") this._drawWire(ctx, d, cam);
      }
  
      // Ёлки
      for (const tree of this.trees) {
        const tx = tree.x - cam.x;
        const ty = tree.y - cam.y;
        if (tx + tree.w < -40 || tx > W + 40) continue;
        this._drawTree(ctx, tx, ty, tree.w, tree.h, tree.active, t);
      }
  
      // 🌀 Банька-портал
      for (const portal of this.portals) {
        const px = portal.x - cam.x;
        const py = portal.y - cam.y;
        if (px + portal.w < -40 || px > W + 40) continue;
        this._drawBanya(ctx, px, py, portal.w, portal.h, t);
      }
    }
  
    // 🏠 Банька-портал
    _drawBanya(ctx, x, y, w, h, t) {
      // Сруб
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(x, y - h * 0.7, w, h * 0.7);
      // Брёвна (полоски)
      ctx.strokeStyle = "#4a2c17";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const ly = y - h * 0.7 + i * (h * 0.14);
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.lineTo(x + w, ly);
        ctx.stroke();
      }
      // Крыша
      ctx.fillStyle = "#3a2414";
      ctx.beginPath();
      ctx.moveTo(x - 8, y - h * 0.7);
      ctx.lineTo(x + w / 2, y - h - 10);
      ctx.lineTo(x + w + 8, y - h * 0.7);
      ctx.closePath();
      ctx.fill();
      // Снег на крыше
      ctx.fillStyle = "#e8f0ff";
      ctx.beginPath();
      ctx.moveTo(x - 8, y - h * 0.7);
      ctx.lineTo(x + w / 2, y - h - 10);
      ctx.lineTo(x + w + 8, y - h * 0.7);
      ctx.closePath();
      ctx.globalAlpha = 0.6;
      ctx.fill();
      ctx.globalAlpha = 1;
      // Труба
      ctx.fillStyle = "#4a2c17";
      ctx.fillRect(x + w * 0.68, y - h - 4, 14, 28);
      // Дым из трубы
      for (let i = 0; i < 4; i++) {
        const phase = (t * 0.6 + i * 0.25) % 1;
        const smokeX = x + w * 0.68 + 7 + Math.sin(t * 2 + i) * 6;
        const smokeY = y - h - 8 - phase * 40;
        ctx.globalAlpha = (1 - phase) * 0.4;
        ctx.fillStyle = "#cfd8e8";
        ctx.beginPath();
        ctx.arc(smokeX, smokeY, 5 + phase * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Дверь
      ctx.fillStyle = "#2a1a0e";
      ctx.fillRect(x + w * 0.38, y - h * 0.45, w * 0.24, h * 0.45);
      // Светящееся окошко
      ctx.fillStyle = "rgba(255, 220, 130, 0.9)";
      ctx.fillRect(x + w * 0.12, y - h * 0.55, 16, 14);
      // Пар / свечение портала
      const glow = 0.35 + Math.sin(t * 3) * 0.15;
      ctx.save();
      ctx.globalAlpha = glow;
      const grad = ctx.createRadialGradient(
        x + w / 2, y - h * 0.4, 4,
        x + w / 2, y - h * 0.4, w * 0.9
      );
      grad.addColorStop(0, "rgba(120, 220, 255, 0.9)");
      grad.addColorStop(1, "rgba(120, 220, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + w / 2, y - h * 0.4, w * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Знак «?» над дверью
      ctx.fillStyle = "#ffd94a";
      ctx.font = "bold 22px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillText("?", x + w / 2, y - h * 0.62 + Math.sin(t * 4) * 2);
    }
  
    _drawBuildings(ctx, cam, arr, parallax, color, roofColor) {
      const W = 1280, H = 720;
      const baseY = H - 60;
      for (const b of arr) {
        const bx = b.x - cam.x * parallax;
        if (bx + b.w < -100 || bx > W + 100) continue;
        const by = baseY - b.h;
        const grad = ctx.createLinearGradient(bx, by, bx, by + b.h);
        grad.addColorStop(0, color);
        grad.addColorStop(1, roofColor);
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by, b.w, b.h);
        ctx.fillStyle = "#1b233a";
        ctx.fillRect(bx - 4, by - 8, b.w + 8, 10);
        ctx.fillStyle = "#e8f0ff";
        ctx.fillRect(bx - 4, by - 10, b.w + 8, 4);
        const rows = Math.floor(b.h / 42);
        const cols = Math.max(2, Math.floor(b.w / 40));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const wx = bx + 12 + c * ((b.w - 24) / cols);
            const wy = by + 16 + r * 38;
            const lit = b.windows[(r * cols + c) % b.windows.length];
            if (lit) {
              ctx.fillStyle = "rgba(255, 220, 130, 0.9)";
              ctx.fillRect(wx, wy, 18, 22);
              ctx.fillStyle = "rgba(255, 220, 130, 0.15)";
              ctx.fillRect(wx - 4, wy - 4, 26, 30);
            } else {
              ctx.fillStyle = "rgba(30, 42, 72, 0.95)";
              ctx.fillRect(wx, wy, 18, 22);
            }
          }
        }
      }
    }
  
    _drawDecorItem(ctx, d, cam, t) {
      const x = d.x - cam.x;
      if (x < -100 || x > 1380) return;
      const y = d.y - cam.y;
      if (d.type === "snowpile") {
        ctx.fillStyle = "#dce8ff";
        ctx.beginPath();
        ctx.ellipse(x, y, d.w / 2, d.h, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      } else if (d.type === "bench") {
        ctx.fillStyle = "#5a3a22";
        ctx.fillRect(x, y - 22, 60, 6);
        ctx.fillRect(x + 4, y - 16, 6, 16);
        ctx.fillRect(x + 50, y - 16, 6, 16);
        ctx.fillStyle = "#e8f0ff";
        ctx.fillRect(x, y - 24, 60, 3);
      } else if (d.type === "fence") {
        ctx.fillStyle = "#3c4a6e";
        for (let i = 0; i < 8; i++) ctx.fillRect(x + i * 12, y - 30, 6, 30);
        ctx.fillRect(x - 2, y - 22, 100, 4);
        ctx.fillRect(x - 2, y - 10, 100, 4);
        ctx.fillStyle = "#e8f0ff";
        ctx.fillRect(x - 2, y - 32, 100, 3);
      } else if (d.type === "smallTree") {
        const s = d.s;
        ctx.fillStyle = "#5a3a22";
        ctx.fillRect(x - 2 * s, y - 20 * s, 4 * s, 20 * s);
        ctx.fillStyle = "#1f6b45";
        for (let i = 0; i < 3; i++) {
          const lw = 34 * s * (1 - i * 0.22);
          const ly = y - 20 * s - i * 16 * s;
          ctx.beginPath();
          ctx.moveTo(x, ly - 24 * s);
          ctx.lineTo(x - lw / 2, ly);
          ctx.lineTo(x + lw / 2, ly);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "rgba(240,246,255,0.85)";
        ctx.beginPath();
        ctx.arc(x, y - 60 * s, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === "car") {
        ctx.fillStyle = d.color;
        ctx.fillRect(x, y - 34, 90, 22);
        ctx.fillRect(x + 14, y - 48, 54, 16);
        ctx.fillStyle = "#a9d2ff";
        ctx.fillRect(x + 18, y - 46, 20, 12);
        ctx.fillRect(x + 42, y - 46, 20, 12);
        ctx.fillStyle = "#1a1a1a";
        ctx.beginPath();
        ctx.arc(x + 20, y - 10, 8, 0, Math.PI * 2);
        ctx.arc(x + 70, y - 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e8f0ff";
        ctx.fillRect(x + 14, y - 50, 54, 4);
      }
    }
  
    _drawLamp(ctx, d, cam, t) {
      const x = d.x - cam.x;
      if (x < -60 || x > 1340) return;
      const y = d.y - cam.y;
      ctx.fillStyle = "#2a3350";
      ctx.fillRect(x - 3, y - 140, 6, 140);
      ctx.fillStyle = "#3c4a6e";
      ctx.beginPath();
      ctx.arc(x, y - 144, 14, Math.PI, Math.PI * 2);
      ctx.fill();
      const glow = 0.5 + Math.sin(t * 3 + d.x) * 0.1;
      ctx.save();
      ctx.globalAlpha = glow;
      const grad = ctx.createRadialGradient(x, y - 140, 4, x, y - 140, 90);
      grad.addColorStop(0, "rgba(255, 240, 180, 0.9)");
      grad.addColorStop(1, "rgba(255, 240, 180, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y - 140, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  
    _drawWire(ctx, d, cam) {
      const x = d.x - cam.x;
      if (x < -200 || x > 1500) return;
      const y = d.y - cam.y - 140;
      ctx.strokeStyle = "rgba(20, 26, 40, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 190, y + 30, x + 380, y);
      ctx.stroke();
    }
  
    _drawTree(ctx, x, y, w, h, active, t) {
      ctx.fillStyle = "#5a3a22";
      ctx.fillRect(x + w / 2 - 5, y + h - 22, 10, 22);
      const layers = 3;
      for (let i = 0; i < layers; i++) {
        const lw = w * (1 - i * 0.22);
        const ly = y + i * (h * 0.25);
        ctx.fillStyle = active ? "#1f8a4c" : "#2c4a3a";
        ctx.beginPath();
        ctx.moveTo(x + w / 2, ly);
        ctx.lineTo(x + w / 2 - lw / 2, ly + h * 0.32);
        ctx.lineTo(x + w / 2 + lw / 2, ly + h * 0.32);
        ctx.closePath();
        ctx.fill();
      }
      if (active) {
        ctx.fillStyle = "#ffd94a";
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 4 + Math.sin(t * 3) * 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.globalAlpha = 0.25 + Math.sin(t * 4) * 0.1;
        ctx.fillStyle = "#ffd94a";
        ctx.beginPath();
        ctx.arc(x + w / 2, y + 4, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }