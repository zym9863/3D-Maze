// src/ui.js

export class UI {
  constructor(container, onStartGame) {
    this.container = container;
    this.onStartGame = onStartGame;
    this.hudEl = null;
    this.menuEl = null;
    this.winEl = null;

    this.showMenu();
  }

  showMenu() {
    this.clear();

    this.menuEl = document.createElement('div');
    this.menuEl.className = 'menu-screen';
    this.menuEl.innerHTML = `
      <div class="menu-card">
        <h1 class="menu-title">🌿 花园迷宫 🌸</h1>
        <p class="menu-subtitle">在花园树篱中找到出口</p>
        <div class="menu-buttons">
          <button class="btn btn-easy" data-diff="small">🌱 简单 (11×11)</button>
          <button class="btn btn-medium" data-diff="medium">🌳 中等 (21×21)</button>
          <button class="btn btn-hard" data-diff="large">🌲 困难 (31×31)</button>
        </div>
        <p class="menu-hint">WASD / 方向键移动 · 鼠标旋转/缩放视角</p>
      </div>
    `;

    this.menuEl.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onStartGame(btn.dataset.diff);
      });
    });

    this.container.appendChild(this.menuEl);
  }

  showHUD() {
    this.clear();

    this.hudEl = document.createElement('div');
    this.hudEl.className = 'hud';
    this.hudEl.innerHTML = `
      <div class="hud-item">
        <span class="hud-label">时间</span>
        <span class="hud-value" id="hud-timer">00:00</span>
      </div>
      <div class="hud-item">
        <span class="hud-label">步数</span>
        <span class="hud-value" id="hud-steps">0</span>
      </div>
      <button class="btn btn-small btn-restart" id="hud-restart">重新开始</button>
    `;

    this.container.appendChild(this.hudEl);
  }

  updateHUD(timer, steps) {
    const timerEl = document.getElementById('hud-timer');
    const stepsEl = document.getElementById('hud-steps');
    if (timerEl) {
      const mins = Math.floor(timer / 60).toString().padStart(2, '0');
      const secs = Math.floor(timer % 60).toString().padStart(2, '0');
      timerEl.textContent = `${mins}:${secs}`;
    }
    if (stepsEl) {
      stepsEl.textContent = steps.toString();
    }
  }

  showWin(timer, steps, difficultyLabel) {
    const mins = Math.floor(timer / 60).toString().padStart(2, '0');
    const secs = Math.floor(timer % 60).toString().padStart(2, '0');

    this.winEl = document.createElement('div');
    this.winEl.className = 'win-screen';
    this.winEl.innerHTML = `
      <div class="win-card">
        <h2 class="win-title">🎉 恭喜通关！</h2>
        <div class="win-stats">
          <div class="win-stat">
            <span class="win-stat-label">难度</span>
            <span class="win-stat-value">${difficultyLabel}</span>
          </div>
          <div class="win-stat">
            <span class="win-stat-label">用时</span>
            <span class="win-stat-value">${mins}:${secs}</span>
          </div>
          <div class="win-stat">
            <span class="win-stat-label">步数</span>
            <span class="win-stat-value">${steps}</span>
          </div>
        </div>
        <div class="menu-buttons">
          <button class="btn btn-play-again" id="win-again">再来一局</button>
          <button class="btn btn-menu" id="win-menu">返回菜单</button>
        </div>
      </div>
    `;

    this.container.appendChild(this.winEl);
  }

  clear() {
    this.container.innerHTML = '';
    this.hudEl = null;
    this.menuEl = null;
    this.winEl = null;
  }
}
