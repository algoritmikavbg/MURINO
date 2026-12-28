// milklevel.js — мини-уровень «СЕЛО МОЛОЧНОЕ» с гигантскими пауками
export class MilkVillageLevel {
    constructor() {
      this.width = 3000;
      this.height = 720;
      this.respawn = { x: 100, y: 560 };
  
      // Земля — сплошная, с парой оврагов
      this.platforms = [
        { x: 0,    y: 660, w: 900,  h: 60, type: "ground" },
        { x: 980,  y: 660, w: 700,  h: 60, type: "ground" },
        { x: 1760, y: 660, w: 1240, h: 60, type: "ground" },
        // Пара деревянных настилов (паркур от пауков)
        { x: 600,  y: 500, w: 180, h: 18, type: "plank" },
        { x: 1300, y: 460, w: 200, h: 18, type: "plank" },
        { x: 2050, y: 500, w: 200, h: 18, type: "plank" },
        { x: 2500, y: 440, w: 180, h: 18, type: "plank" },
      ];
  
      // Обратный портал — банька
      this.portals = [
        {
          id: "banya_milk",
          x: 2800,
          y: 580,
          w: 100,
          h: 80,
          target: "murino",
          label: "Банька (назад)",
        },
      ];
  
      // Декор деревни
      this.decor = this._generateDecor();
      this.fogClouds = this._generateFog();
    }
  
    _generateDecor() {
      const decor = [];
      // Коровы (декор)
      for (let i = 0; i < 6; i++) {
        decor.push({ type: "cow", x: 300 + i * 420, y: 660 });
      }
      // Бидны с молоком
      for (let i = 0; i < 10; i++) {
        decor.push({ type: "milkCan", x: 180 + i * 280, y: 660 });
      }
      // Стога сена
      for (let i = 0; i < 8; i++) {
        decor.push({ type: "haystack", x: 420 + i * 340, y: 660 });
      }
      // Заборы
      for (let i = 0; i < 12; i++) {
        decor.push({ type: "fence", x: 200 + i * 240, y: 660 });
      }
      // Берёзы
      for (let i = 0; i < 14; i++) {
        decor.push({ type: "birch", x: 120 + i * 200 + Math.random() * 80, y: 660 });
      }
      return decor;
    }
  
    _generateFog() {
      const fog = [];
      for (let i = 0; i < 18; i++) {
        fog.push({
          x: Math.random() * 3400,
          y: 380 + Math.random() * 220,
          w: 180 + Math.random() * 160,
          h: 40 + Math.random() * 30,
          speed: 8 + Math.random() * 12,
        });
      }
      return fog;
    }
  
    draw(ctx, cam, t) {
      const W = 1280, H = 720;
  
      // Небо — пасмурное, серо-зелёное (атмосфера ужаса)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0c1210");
      sky.addColorStop(0.5, "#1e2a22");
      sky.addColorStop(1, "#2f3d2f");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
  
      // Тусклая луна
      ctx.save();
      ctx.shadowColor = "#c8e0c0";
      ctx.shadowBlur = 40;
      ctx.fillStyle = "rgba(210, 230, 200, 0.75)";
      ctx.beginPath();
      ctx.arc(900 - cam.x * 0.05, 130, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  
      // Дальние поля
      ctx.fillStyle = "#1a2a1c";
      ctx.fillRect(0, 480, W, 240);
  
      // Декор
      for (const d of this.decor) {
        const x = d.x - cam.x;
        if (x < -120 || x > 1400) continue;
        this._drawDecorItem(ctx, d, x, d.y - cam.y, t);
      }
  
      // Платформы
      for (const p of this.platforms) {
        const px = p.x - cam.x;
        const py = p.y - cam.y;
        if (px + p.w < -40 || px > W + 40) continue;
        if (p.type === "ground") {
          ctx.fillStyle = "#26351f";
          ctx.fillRect(px, py, p.w, p.h);
          ctx.fillStyle = "#3d5a2e";
          ctx.fillRect(px, py, p.w, 8);
          // Грязь/трава
          ctx.fillStyle = "#1c2816";
          for (let i = 0; i < p.w; i += 20) {
            ctx.fillRect(px + i, py + 8, 10, 4);
          }
        } else {
          // Деревянный настил
          ctx.fillStyle = "#6b4a2a";
          ctx.fillRect(px, py, p.w, p.h);
          ctx.strokeStyle = "#3f2a16";
          ctx.lineWidth = 2;
          for (let i = 0; i < p.w; i += 22) {
            ctx.beginPath();
            ctx.moveTo(px + i, py);
            ctx.lineTo(px + i, py + p.h);
            ctx.stroke();
          }
        }
      }
  
      // Туман (поверх платформ)
      for (const f of this.fogClouds) {
        f.x += f.speed * 0.016;
        if (f.x > 3400) f.x = -f.w;
        const fx = f.x - cam.x * 0.7;
        ctx.fillStyle = "rgba(190, 210, 190, 0.12)";
        ctx.beginPath();
        ctx.ellipse(fx, f.y, f.w / 2, f.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
  
      // Обратная банька-портал
      for (const portal of this.portals) {
        const px = portal.x - cam.x;
        const py = portal.y - cam.y;
        if (px + portal.w < -40 || px > W + 40) continue;
        this._drawBanya(ctx, px, py, portal.w, portal.h, t);
      }
    }
  
    _drawBanya(ctx, x, y, w, h, t) {
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(x, y - h * 0.7, w, h * 0.7);
      ctx.strokeStyle = "#4a2c17";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const ly = y - h * 0.7 + i * (h * 0.14);
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.lineTo(x + w, ly);
        ctx.stroke();
      }
      ctx.fillStyle = "#3a2414";
      ctx.beginPath();
      ctx.moveTo(x - 8, y - h * 0.7);
      ctx.lineTo(x + w / 2, y - h - 10);
      ctx.lineTo(x + w + 8, y - h * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#4a2c17";
      ctx.fillRect(x + w * 0.68, y - h - 4, 14, 28);
      ctx.fillStyle = "#2a1a0e";
      ctx.fillRect(x + w * 0.38, y - h * 0.45, w * 0.24, h * 0.45);
      ctx.fillStyle = "rgba(255, 220, 130, 0.9)";
      ctx.fillRect(x + w * 0.12, y - h * 0.55, 16, 14);
      const glow = 0.35 + Math.sin(t * 3) * 0.15;
      ctx.save();
      ctx.globalAlpha = glow;
      const grad = ctx.createRadialGradient(
        x + w / 2, y - h * 0.4, 4,
        x + w / 2, y - h * 0.4, w * 0.9
      );
      grad.addColorStop(0, "rgba(180, 120, 255, 0.9)");
      grad.addColorStop(1, "rgba(180, 120, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + w / 2, y - h * 0.4, w * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#ffd94a";
      ctx.font = "bold 22px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillText("↩", x + w / 2, y - h * 0.62 + Math.sin(t * 4) * 2);
    }
  
    _drawDecorItem(ctx, d, x, y, t) {
      if (d.type === "cow") {
        // Корова-декор
        ctx.fillStyle = "#e8e8e8";
        ctx.fillRect(x - 30, y - 50, 60, 34);
        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(x - 20, y - 48, 16, 14);
        ctx.fillRect(x + 6, y - 30, 18, 10);
        // Голова
        ctx.fillStyle = "#e8e8e8";
        ctx.fillRect(x + 24, y - 56, 26, 24);
        ctx.fillStyle = "#f0a0a0";
        ctx.fillRect(x + 44, y - 44, 10, 8);
        // Рога
        ctx.fillStyle = "#d8d0a0";
        ctx.fillRect(x + 28, y - 62, 4, 8);
        ctx.fillRect(x + 42, y - 62, 4, 8);
        // Ноги
        ctx.fillStyle = "#d0d0d0";
        ctx.fillRect(x - 24, y - 16, 8, 16);
        ctx.fillRect(x + 18, y - 16, 8, 16);
        // Пятна
        ctx.fillStyle = "#1a1a1a";
        ctx.beginPath();
        ctx.arc(x - 4, y - 34, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === "milkCan") {
        ctx.fillStyle = "#9aa4b0";
        ctx.fillRect(x - 12, y - 44, 24, 44);
        ctx.fillStyle = "#c0c8d0";
        ctx.fillRect(x - 14, y - 48, 28, 6);
        ctx.fillStyle = "#6a747e";
        ctx.beginPath();
        ctx.arc(x, y - 48, 12, Math.PI, Math.PI * 2);
        ctx.fill();
        // Этикетка «МОЛОКО»
        ctx.fillStyle = "#e8e8e8";
        ctx.fillRect(x - 8, y - 32, 16, 14);
      } else if (d.type === "haystack") {
        ctx.fillStyle = "#a8853a";
        ctx.beginPath();
        ctx.ellipse(x, y - 30, 36, 30, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#7a6028";
        ctx.lineWidth = 2;
        for (let i = -20; i <= 20; i += 10) {
          ctx.beginPath();
          ctx.moveTo(x + i, y - 56);
          ctx.lineTo(x + i + 4, y - 10);
          ctx.stroke();
        }
      } else if (d.type === "fence") {
        ctx.fillStyle = "#5a3a22";
        for (let i = 0; i < 8; i++) ctx.fillRect(x + i * 14, y - 34, 6, 34);
        ctx.fillRect(x - 2, y - 26, 116, 4);
        ctx.fillRect(x - 2, y - 12, 116, 4);
      } else if (d.type === "birch") {
        // Берёза
        ctx.fillStyle = "#e8e8e0";
        ctx.fillRect(x - 4, y - 150, 8, 150);
        ctx.fillStyle = "#1a1a1a";
        for (let i = 0; i < 8; i++) {
          ctx.fillRect(x - 4, y - 140 + i * 16, 8, 3);
        }
        // Крона (зимняя, без листьев — ветки)
        ctx.strokeStyle = "#4a4a4a";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i - 2.5) * 0.35;
          ctx.beginPath();
          ctx.moveTo(x, y - 150);
          ctx.lineTo(x + Math.cos(a) * 48, y - 150 + Math.sin(a) * 48);
          ctx.stroke();
        }
      }
    }
  }