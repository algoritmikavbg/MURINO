// menu.js — главное меню и выбор сложности
export const DIFFICULTY = {
    easy:   { gifts: 3, enemies: 1, hp: 120, enemySpeed: 45 },
    normal: { gifts: 5, enemies: 3, hp: 100, enemySpeed: 60 },
    hard:   { gifts: 7, enemies: 5, hp: 80,  enemySpeed: 80 },
  };
  
  export class Menu {
    constructor(onStart) {
      this.onStart = onStart;
      this.difficulty = "normal";
  
      this.menuEl = document.getElementById("menu");
      this.hudEl = document.getElementById("hud");
      this.diffBtns = Array.from(document.querySelectorAll(".diff-btn"));
      this.startBtn = document.getElementById("start-btn");
  
      this.diffBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.difficulty = btn.dataset.diff;
          this.diffBtns.forEach((b) => b.classList.toggle("active", b === btn));
        });
      });
  
      this.startBtn.addEventListener("click", () => {
        this.hide();
        this.onStart(this.difficulty, DIFFICULTY[this.difficulty]);
      });
    }
  
    show() {
      this.menuEl.classList.remove("hidden");
      this.hudEl.classList.add("hidden");
    }
  
    hide() {
      this.menuEl.classList.add("hidden");
      this.hudEl.classList.remove("hidden");
    }
  }