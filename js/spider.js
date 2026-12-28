// spider.js — гигантский паук (враг для «Село Молочное»)
export class Spider {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.w = 90;
      this.h = 60;
      this.speed = 55;
      this.vy = 0;
      this.gravity = 1400;
      this.onGround = false;
      this.t = Math.random() * 10;
      this.dir = 1;
      this.hitCooldown = 0;
      this.attackDamage = 25;
      this.patrolMin = x - 200;
      this.patrolMax = x + 200;
      this.webCooldown = 2 + Math.random() * 2;
      this.name = "Гигантский паук";
      this.hostile = true;
      this.type = "spider";
    }
  
    update(dt, player, level) {
      this.t += dt;
      if (this.hitCooldown > 0) this.hitCooldown -= dt;
      if (this.webCooldown > 0) this.webCooldown -= dt;
  
      const dx = player.x - this.x;
      const dist = Math.abs(dx);
  
      // Не приближаемся вплотную, если дистанция слишком мала
      if (dist > 120) {
        if (dist < 400) {
          this.dir = dx > 0 ? 1 : -1;
          this.x += this.dir * this.speed * 1.5 * dt;
        } else {
          this.x += this.dir * this.speed * dt;
          if (this.x < this.patrolMin) { this.x = this.patrolMin; this.dir = 1; }
          if (this.x > this.patrolMax) { this.x = this.patrolMax; this.dir = -1; }
        }
      }
  
      // Не выходим за опору
      if (!this._hasGroundAt(this.x + this.w / 2, level)) {
        this.x -= this.dir * this.speed * dt * 2;
        this.dir *= -1;
      }
  
      // Гравитация
      this.vy += this.gravity * dt;
      this.y += this.vy * dt;
      this.onGround = false;
      for (const p of level.platforms) {
        if (aabb(this, p)) {
          if (this.vy > 0) {
            this.y = p.y - this.h;
            this.vy = 0;
            this.onGround = true;
          } else if (this.vy < 0) {
            this.y = p.y + p.h;
            this.vy = 0;
          }
        }
      }
      if (this.y > level.height + 200) {
        this.x = level.respawn.x + 300;
        this.y = level.respawn.y;
        this.vy = 0;
      }
  
      // Урон при касании
      if (aabb(this, player) && this.hitCooldown <= 0) {
        player.hurt(this.attackDamage);
        player.vx = (player.x < this.x ? -1 : 1) * 360;
        this.hitCooldown = 0.8;
      }
  
      // Паутина (замедление) — если игрок в радиусе 260 и кулдаун прошёл
      if (dist < 260 && this.webCooldown <= 0 && this.onGround) {
        this.webCooldown = 3.5;
        if (player.applyWeb) player.applyWeb(2.0); // 2 секунды замедления
      }
    }
  
    _hasGroundAt(cx, level) {
      const footY = this.y + this.h;
      for (const p of level.platforms) {
        if (cx > p.x && cx < p.x + p.w && footY >= p.y - 14 && footY <= p.y + 14) {
          return true;
        }
      }
      return false;
    }
  
    draw(ctx, cam) {
      const sx = this.x - cam.x;
      const sy = this.y - cam.y;
      const cx = sx + this.w / 2;
      const cy = sy + this.h / 2;
  
      // Тень
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(cx, sy + this.h + 4, this.w * 0.45, 8, 0, 0, Math.PI * 2);
      ctx.fill();
  
      // Лапы (8 штук, анимация)
      ctx.strokeStyle = "#1a1014";
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const phase = this.t * 6 + i * 1.4;
        const legOffset = Math.sin(phase) * 4;
        // Левая сторона
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy);
        ctx.lineTo(cx - 34, cy - 10 + legOffset);
        ctx.lineTo(cx - 44, cy + 18);
        ctx.stroke();
        // Правая сторона
        ctx.beginPath();
        ctx.moveTo(cx + 10, cy);
        ctx.lineTo(cx + 34, cy - 10 - legOffset);
        ctx.lineTo(cx + 44, cy + 18);
        ctx.stroke();
      }
  
      // Тело (брюшко)
      ctx.fillStyle = "#2a1a24";
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 2, 24, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      // Узор на брюшке (красный час)
      ctx.fillStyle = "#b63a45";
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 2, 10, 8, 0, 0, Math.PI * 2);
      ctx.fill();
  
      // Головогрудь
      ctx.fillStyle = "#1c1018";
      ctx.beginPath();
      ctx.arc(cx + 16, cy - 4, 14, 0, Math.PI * 2);
      ctx.fill();
  
      // Глаза (8, красные)
      ctx.fillStyle = "#ff3a3a";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx + 12 + (i % 2) * 8, cy - 12 + Math.floor(i / 2) * 5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ff8080";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx + 12 + (i % 2) * 8, cy - 12 + Math.floor(i / 2) * 5, 1, 0, Math.PI * 2);
        ctx.fill();
      }
  
      // Хелицеры (жвала)
      ctx.strokeStyle = "#4a2a30";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 26, cy + 2);
      ctx.lineTo(cx + 34, cy + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 26, cy + 6);
      ctx.lineTo(cx + 34, cy + 14);
      ctx.stroke();
  
      // Имя
      ctx.save();
      ctx.font = "bold 13px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      const tw = ctx.measureText(this.name).width + 14;
      ctx.fillRect(cx - tw / 2, sy - 22, tw, 18);
      ctx.fillStyle = "#ff6b6b";
      ctx.fillText(this.name, cx, sy - 8);
      ctx.restore();
    }
  }
  
  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }