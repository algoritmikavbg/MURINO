// particles.js — снег, пыль, искры (фикс утечки и бесконечного роста)
export class ParticleSystem {
    constructor() {
      this.snow = [];
      this.particles = [];
      this.maxSnow = 140;
    }
  
    reset() {
      this.snow = [];
      this.particles = [];
    }
  
    // Снег на фоне (переиспользуемый пул)
    emitSnow(width, height) {
      if (this.snow.length >= this.maxSnow) return;
      this.snow.push({
        x: Math.random() * width,
        y: -10,
        vx: (Math.random() - 0.5) * 20,
        vy: 40 + Math.random() * 60,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.5 + Math.random() * 0.5,
      });
    }
  
    // Пыль при прыжке/приземлении
    emitDust(x, y, count = 6) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 160,
          vy: -Math.random() * 120,
          size: 2 + Math.random() * 3,
          life: 0.5 + Math.random() * 0.4,
          alpha: 0.9,
          type: "dust",
        });
      }
    }
  
    // Вспышка урона
    emitHit(x, y) {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 80 + Math.random() * 200;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: 2 + Math.random() * 4,
          life: 0.4 + Math.random() * 0.3,
          alpha: 1,
          type: "hit",
        });
      }
    }
  
    // Искры при сборе подарка
    emitGift(x, y) {
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 180;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          size: 2 + Math.random() * 4,
          life: 0.7 + Math.random() * 0.5,
          alpha: 1,
          type: "gift",
        });
      }
    }
  
    update(dt, width, height) {
      // Снег
      for (const p of this.snow) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
      }
  
      // Искры/пыль
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 300 * dt;
        p.life -= dt;
        p.alpha = Math.max(0, p.life);
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }
  
    draw(ctx, cam) {
      // Снег (экранные координаты — не зависит от камеры)
      ctx.fillStyle = "#ffffff";
      for (const p of this.snow) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
  
      // Частицы (мировые координаты — с камерой)
      for (const p of this.particles) {
        ctx.globalAlpha = p.alpha;
        if (p.type === "dust") ctx.fillStyle = "#b8c7e6";
        else if (p.type === "hit") ctx.fillStyle = "#ff4d4d";
        else if (p.type === "gift") {
          ctx.fillStyle = ["#ffd94a", "#ff6b6b", "#6bffb0"][Math.floor(p.x) % 3];
        } else {
          ctx.fillStyle = "#ffffff";
        }
        ctx.beginPath();
        ctx.arc(p.x - cam.x, p.y - cam.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }