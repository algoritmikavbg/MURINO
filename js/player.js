// player.js
import { drawMellstroy } from "./assets.js";
import { isDown } from "./input.js";

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 46;
    this.h = 76;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.jumpsLeft = 2;      // двойной прыжок
    this.facing = 1;
    this.hp = 100;
    this.maxHp = 100;
    this.gifts = 0;
    this.invuln = 0;         // кадры неуязвимости
    this.t = 0;
  }

  update(dt, level) {
    this.t += dt;

    // Горизонтальное управление
    const speed = isDown("ShiftLeft") || isDown("ShiftRight") ? 340 : 220;
    let dir = 0;
    if (isDown("ArrowLeft") || isDown("KeyA")) dir -= 1;
    if (isDown("ArrowRight") || isDown("KeyD")) dir += 1;

    this.vx += (dir * speed - this.vx) * Math.min(1, dt * 14);
    if (dir !== 0) this.facing = dir;

    // Прыжок
    if ((isDown("Space") || isDown("ArrowUp") || isDown("KeyW")) && this.jumpsLeft > 0 && !this._jumpHeld) {
      this.vy = -560;
      this.jumpsLeft--;
      this._jumpHeld = true;
    }
    if (!isDown("Space") && !isDown("ArrowUp") && !isDown("KeyW")) {
      this._jumpHeld = false;
    }

    // Гравитация
    this.vy += 1500 * dt;
    if (this.vy > 900) this.vy = 900;

    // Движение по X + коллизии
    this.x += this.vx * dt;
    for (const p of level.platforms) {
      if (aabb(this, p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else if (this.vx < 0) this.x = p.x + p.w;
        this.vx = 0;
      }
    }
    // Границы мира
    if (this.x < 0) this.x = 0;
    if (this.x + this.w > level.width) this.x = level.width - this.w;

    // Движение по Y + коллизии
    this.y += this.vy * dt;
    this.onGround = false;
    for (const p of level.platforms) {
      if (aabb(this, p)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this.jumpsLeft = 2;
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Падение вниз (в пропасть) — урон
    if (this.y > level.height + 300) {
      this.hurt(25);
      this.x = level.respawn.x;
      this.y = level.respawn.y;
      this.vy = 0;
    }

    if (this.invuln > 0) this.invuln -= dt;
  }

  hurt(dmg) {
    if (this.invuln > 0) return;
    this.hp -= dmg;
    this.invuln = 1.0;
    this.vy = -300;
    if (this.hp < 0) this.hp = 0;
  }

  draw(ctx, cam) {
    const blink = this.invuln > 0 && Math.floor(this.t * 20) % 2 === 0;
    if (!blink) {
      drawMellstroy(ctx, this.x - cam.x, this.y - cam.y, this.w, this.h, this.facing, this.t);
    }
  }
}

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}