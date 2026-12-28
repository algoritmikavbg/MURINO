// npc.js — НПС и враги с проверкой опоры и безопасным спавном
import { drawFatCat, drawUncannyGuy, drawMellstroyNPC } from "./assets.js";

export class NPC {
  constructor(opts) {
    this.type = opts.type;
    this.x = opts.x;
    this.y = opts.y;
    this.w = opts.w || 80;
    this.h = opts.h || 80;
    this.name = opts.name || "НПС";
    this.hostile = opts.hostile || false;
    this.speed = opts.speed || 60;
    this.patrolMin = opts.patrolMin ?? this.x - 120;
    this.patrolMax = opts.patrolMax ?? this.x + 120;
    this.dir = 1;
    this.t = Math.random() * 10;
    this.hitCooldown = 0;

    this.vy = 0;
    this.onGround = false;
    this.gravity = 1400;
    this.attackDamage = opts.attackDamage || 20;
    this.safeDistance = opts.safeDistance ?? 300;
  }

  update(dt, player, level) {
    this.t += dt;
    if (this.hitCooldown > 0) this.hitCooldown -= dt;

    if (this.hostile) {
      this._updateHostile(dt, player, level);
    } else {
      // Не-враги стоят на месте, но притягиваются к опоре
      this._applyGravity(dt, level);
    }
  }

  _updateHostile(dt, player, level) {
    // Не приближаемся слишком близко к игроку (чтобы не «сливаться»)
    const dx = player.x - this.x;
    const dist = Math.abs(dx);

    if (dist < this.safeDistance) {
      // Если игрок близко — стоим на месте, не подходим вплотную
      this._applyGravity(dt, level);
      return;
    }

    if (this.type === "fog_guard") {
      if (dist < 380) {
        this.dir = dx > 0 ? 1 : -1;
        this.x += this.dir * this.speed * dt;
      } else {
        this._patrol(dt);
      }
    } else if (this.type === "fog_shadow") {
      if (dist < 450) {
        this.dir = dx > 0 ? 1 : -1;
        this.x += this.dir * this.speed * 1.5 * dt;
      } else {
        this._patrol(dt);
      }
    } else {
      if (dist < 420) {
        this.dir = dx > 0 ? 1 : -1;
        this.x += this.dir * this.speed * 1.4 * dt;
      } else {
        this._patrol(dt);
      }
    }

    // Не выходим за пределы опоры
    if (!this._hasGroundAt(this.x + this.w / 2, level)) {
      this.x -= this.dir * this.speed * dt * 2;
      this.dir *= -1;
    }

    this._applyGravity(dt, level);

    // Урон при касании
    if (aabb(this, player) && this.hitCooldown <= 0) {
      player.hurt(this.attackDamage);
      player.vx = (player.x < this.x ? -1 : 1) * 320;
      this.hitCooldown = 0.8;
    }
  }

  _patrol(dt) {
    this.x += this.dir * this.speed * dt;
    if (this.x < this.patrolMin) { this.x = this.patrolMin; this.dir = 1; }
    if (this.x > this.patrolMax) { this.x = this.patrolMax; this.dir = -1; }
  }

  _applyGravity(dt, level) {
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
      // Возврат на безопасную землю
      this.x = level.respawn.x + 300;
      this.y = level.respawn.y;
      this.vy = 0;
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
    if (this.type === "cat") {
      drawFatCat(ctx, sx, sy, this.w, this.h, this.t);
    } else if (this.type === "mellstroy") {
      drawMellstroyNPC(ctx, sx, sy, this.w, this.h, this.t);
    } else {
      drawUncannyGuy(ctx, sx, sy, this.w, this.h, this.t);
    }

    ctx.save();
    ctx.font = "bold 13px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    const tw = ctx.measureText(this.name).width + 14;
    ctx.fillRect(sx + this.w / 2 - tw / 2, sy - 24, tw, 18);
    ctx.fillStyle = this.hostile ? "#ff6b6b" : "#ffe07a";
    ctx.fillText(this.name, sx + this.w / 2, sy - 10);
    ctx.restore();
  }

  isNear(player) {
    return Math.abs((player.x + player.w / 2) - (this.x + this.w / 2)) < 90 &&
           Math.abs((player.y + player.h / 2) - (this.y + this.h / 2)) < 110;
  }
}

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}