// assets.js
// Все персонажи рисуются процедурно, вдохновлённые прикреплёнными фото.

export function drawMellstroy(ctx, x, y, w, h, facing = 1, t = 0) {
    // x,y — левый верхний угол; w,h — размеры
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(facing, 1);
  
    // тело — тёмный костюм
    ctx.fillStyle = "#121826";
    roundRect(ctx, -w * 0.32, -h * 0.05, w * 0.64, h * 0.55, 8);
    ctx.fill();
  
    // белая рубашка + синий галстук
    ctx.fillStyle = "#f2f5ff";
    ctx.beginPath();
    ctx.moveTo(-w * 0.10, -h * 0.05);
    ctx.lineTo(w * 0.10, -h * 0.05);
    ctx.lineTo(0, h * 0.22);
    ctx.closePath();
    ctx.fill();
  
    ctx.fillStyle = "#2b4a8f";
    ctx.beginPath();
    ctx.moveTo(-2, -h * 0.03);
    ctx.lineTo(3, -h * 0.03);
    ctx.lineTo(2, h * 0.20);
    ctx.lineTo(-1, h * 0.20);
    ctx.closePath();
    ctx.fill();
  
    // синий рюкзак
    ctx.fillStyle = "#2f5fa8";
    roundRect(ctx, -w * 0.50, -h * 0.02, w * 0.24, h * 0.42, 7);
    ctx.fill();
    ctx.strokeStyle = "#1c3c70";
    ctx.lineWidth = 2;
    ctx.stroke();
  
    // голова
    ctx.fillStyle = "#f0c8a8";
    ctx.beginPath();
    ctx.arc(0, -h * 0.22, w * 0.20, 0, Math.PI * 2);
    ctx.fill();
  
    // улыбка
    ctx.strokeStyle = "#9c5a4a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h * 0.18, w * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  
    // глаза
    ctx.fillStyle = "#20304a";
    ctx.beginPath();
    ctx.arc(-w * 0.07, -h * 0.24, 2.2, 0, Math.PI * 2);
    ctx.arc(w * 0.07, -h * 0.24, 2.2, 0, Math.PI * 2);
    ctx.fill();
  
    // вертолётная шапка
    const hatY = -h * 0.42;
    // купол
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(0, hatY, w * 0.22, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#2a9d8f";
    ctx.beginPath();
    ctx.arc(-w * 0.11, hatY, w * 0.11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(w * 0.11, hatY, w * 0.11, Math.PI, 0);
    ctx.fill();
  
    // чёрный ободок
    ctx.fillStyle = "#111";
    roundRect(ctx, -w * 0.23, hatY - 4, w * 0.46, 7, 3);
    ctx.fill();
  
    // пропеллер (вращается)
    const propAngle = t * 8;
    ctx.save();
    ctx.translate(0, hatY - 8);
    ctx.rotate(propAngle);
    ctx.fillStyle = "#ffd60a";
    roundRect(ctx, -w * 0.22, -3, w * 0.44, 6, 3);
    ctx.fill();
    ctx.restore();
  
    // палочка пропеллера
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, hatY - 4);
    ctx.lineTo(0, hatY - 10);
    ctx.stroke();
  
    ctx.restore();
  }
  
  // 🐱 Жирный кот-калько (1-е фото)
  export function drawFatCat(ctx, x, y, w, h, t = 0) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
  
    const breathe = Math.sin(t * 2) * 2;
  
    // пухлое тело — белое
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 10 + breathe * 0.3, w * 0.48, h * 0.42 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // рыжие пятна
    ctx.fillStyle = "#e39b4a";
    ctx.beginPath();
    ctx.ellipse(w * 0.28, 6 + breathe * 0.3, w * 0.20, h * 0.30, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-w * 0.32, 14, w * 0.16, h * 0.22, 0.4, 0, Math.PI * 2);
    ctx.fill();
  
    // чёрные пятна
    ctx.fillStyle = "#181818";
    ctx.beginPath();
    ctx.ellipse(-w * 0.22, -h * 0.05, w * 0.16, h * 0.18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.30, h * 0.10, w * 0.13, h * 0.17, -0.5, 0, Math.PI * 2);
    ctx.fill();
  
    // ушки
    ctx.fillStyle = "#181818";
    ctx.beginPath();
    ctx.moveTo(-w * 0.18, -h * 0.26);
    ctx.lineTo(-w * 0.28, -h * 0.46);
    ctx.lineTo(-w * 0.05, -h * 0.36);
    ctx.closePath();
    ctx.fill();
  
    ctx.fillStyle = "#e39b4a";
    ctx.beginPath();
    ctx.moveTo(w * 0.16, -h * 0.28);
    ctx.lineTo(w * 0.28, -h * 0.46);
    ctx.lineTo(w * 0.05, -h * 0.38);
    ctx.closePath();
    ctx.fill();
  
    // лицо — белая маска
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.18, w * 0.24, h * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // глаза (большие, удивлённые)
    ctx.fillStyle = "#0a0a0a";
    ctx.beginPath();
    ctx.arc(-w * 0.09, -h * 0.20, w * 0.07, 0, Math.PI * 2);
    ctx.arc(w * 0.09, -h * 0.20, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-w * 0.10, -h * 0.22, w * 0.025, 0, Math.PI * 2);
    ctx.arc(w * 0.08, -h * 0.22, w * 0.025, 0, Math.PI * 2);
    ctx.fill();
  
    // розовый носик
    ctx.fillStyle = "#f08a9c";
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.12);
    ctx.lineTo(-w * 0.03, -h * 0.09);
    ctx.lineTo(w * 0.03, -h * 0.09);
    ctx.closePath();
    ctx.fill();
  
    // лапки
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(-w * 0.22, h * 0.40, w * 0.09, h * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.22, h * 0.40, w * 0.09, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  
    ctx.restore();
  }
  
  // 👁️ Жуткий лысый мужик (2-е фото)
  export function drawUncannyGuy(ctx, x, y, w, h, t = 0) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
  
    const twitch = Math.sin(t * 12) * 1.2;
  
    // вытянутая лысая голова
    ctx.fillStyle = "#d9d4d6";
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.05, w * 0.26, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // тени по бокам
    ctx.fillStyle = "rgba(60, 20, 30, 0.35)";
    ctx.beginPath();
    ctx.ellipse(-w * 0.22, 0, w * 0.07, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // глаза — белые с чёрными зрачками
    const eyeY = -h * 0.12;
    ctx.fillStyle = "#f3f0f0";
    ctx.beginPath();
    ctx.ellipse(-w * 0.12, eyeY, w * 0.10, h * 0.07, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.12, eyeY, w * 0.10, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  
    ctx.fillStyle = "#0a0a0a";
    ctx.beginPath();
    ctx.arc(-w * 0.12 + twitch, eyeY, w * 0.045, 0, Math.PI * 2);
    ctx.arc(w * 0.12 - twitch, eyeY, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
  
    // тёмные круги/тени вокруг глаз
    ctx.strokeStyle = "rgba(70, 10, 25, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-w * 0.12, eyeY, w * 0.11, h * 0.08, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.12, eyeY, w * 0.11, h * 0.08, 0, 0, Math.PI * 2);
    ctx.stroke();
  
    // тёмный провал рта / усы-тень
    ctx.fillStyle = "#150d12";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.14, w * 0.16, h * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // красноватый рот
    ctx.fillStyle = "#b63a45";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.22, w * 0.09, h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
  
    // шея
    ctx.fillStyle = "#c9b8bc";
    roundRect(ctx, -w * 0.12, h * 0.36, w * 0.24, h * 0.20, 6);
    ctx.fill();
  
    ctx.restore();
  }
  
  // 🧑‍💼 MELLSTROY-НПС (3-е фото) — союзник/сейв-поинт
  export function drawMellstroyNPC(ctx, x, y, w, h, t = 0) {
    drawMellstroy(ctx, x, y, w, h, 1, t);
    // зелёная обводка как на фото
    ctx.save();
    ctx.strokeStyle = "rgba(60, 255, 90, 0.75)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
    ctx.restore();
  }
  
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }