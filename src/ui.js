// src/ui.js - 魔法花园迷宫 UI 系统

/**
 * 粒子系统 - 创建漂浮的魔法粒子效果
 */
class ParticleSystem {
  constructor(container) {
    this.container = container;
    this.particles = [];
    this.maxParticles = 30;
    this.init();
  }

  init() {
    for (let i = 0; i < this.maxParticles; i++) {
      this.createParticle(i * 200);
    }
  }

  createParticle(delay = 0) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // 随机位置和动画参数
    const left = Math.random() * 100;
    const size = 2 + Math.random() * 4;
    const duration = 6 + Math.random() * 6;
    const animDelay = delay / 1000 + Math.random() * 4;
    
    particle.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${duration}s;
      animation-delay: ${animDelay}s;
    `;
    
    this.container.appendChild(particle);
    this.particles.push(particle);
  }

  destroy() {
    this.particles.forEach(p => p.remove());
    this.particles = [];
  }
}

/**
 * 自定义光标系统
 */
class CustomCursor {
  constructor() {
    this.cursor = document.getElementById('custom-cursor');
    this.trail = document.getElementById('cursor-trail');
    this.mouseX = 0;
    this.mouseY = 0;
    this.cursorX = 0;
    this.cursorY = 0;
    this.trailX = 0;
    this.trailY = 0;
    
    this.init();
  }

  init() {
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    // 悬停效果
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('.btn') || e.target.closest('button')) {
        this.cursor.classList.add('hover');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('.btn') || e.target.closest('button')) {
        this.cursor.classList.remove('hover');
      }
    });

    this.animate();
  }

  animate() {
    // 光标平滑跟随
    this.cursorX += (this.mouseX - this.cursorX) * 0.15;
    this.cursorY += (this.mouseY - this.cursorY) * 0.15;
    
    // 轨迹更慢的跟随
    this.trailX += (this.mouseX - this.trailX) * 0.08;
    this.trailY += (this.mouseY - this.trailY) * 0.08;
    
    if (this.cursor) {
      this.cursor.style.left = `${this.cursorX}px`;
      this.cursor.style.top = `${this.cursorY}px`;
    }
    
    if (this.trail) {
      this.trail.style.left = `${this.trailX}px`;
      this.trail.style.top = `${this.trailY}px`;
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

/**
 * 主 UI 管理器
 */
export class UI {
  constructor(container, onStartGame) {
    this.container = container;
    this.onStartGame = onStartGame;
    this.hudEl = null;
    this.menuEl = null;
    this.winEl = null;
    
    // 初始化粒子系统和光标
    this.particleContainer = document.getElementById('particles-container');
    this.particles = new ParticleSystem(this.particleContainer);
    this.cursor = new CustomCursor();
    
    this.showMenu();
  }

  showMenu() {
    this.clear();

    this.menuEl = document.createElement('div');
    this.menuEl.className = 'menu-screen';
    this.menuEl.innerHTML = `
      <div class="menu-card">
        <h1 class="menu-title">✧ 花园迷宫 ✧</h1>
        <p class="menu-subtitle">在神秘的魔法花园中寻找出路</p>
        <div class="menu-buttons">
          <button class="btn btn-easy animate-in stagger-1" data-diff="small">
            <span class="btn-icon">🌱</span>
            <span class="btn-text">简单模式</span>
            <span class="btn-size">11 × 11</span>
          </button>
          <button class="btn btn-medium animate-in stagger-2" data-diff="medium">
            <span class="btn-icon">🌳</span>
            <span class="btn-text">中等模式</span>
            <span class="btn-size">21 × 21</span>
          </button>
          <button class="btn btn-hard animate-in stagger-3" data-diff="large">
            <span class="btn-icon">🌲</span>
            <span class="btn-text">困难模式</span>
            <span class="btn-size">31 × 31</span>
          </button>
        </div>
        <p class="menu-hint">
          <span class="key-hint">WASD</span> / <span class="key-hint">方向键</span> 移动 · 
          <span class="key-hint">鼠标</span> 旋转/缩放视角
        </p>
      </div>
    `;

    // 添加按钮样式
    this.addButtonStyles();

    this.menuEl.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onStartGame(btn.dataset.diff);
      });
    });

    this.container.appendChild(this.menuEl);
  }

  addButtonStyles() {
    if (document.getElementById('btn-extra-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'btn-extra-styles';
    style.textContent = `
      .btn {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 12px;
        text-align: left;
        padding: 16px 24px;
      }
      
      .btn-icon {
        font-size: 24px;
        flex-shrink: 0;
      }
      
      .btn-text {
        flex: 1;
        font-weight: 600;
      }
      
      .btn-size {
        font-size: 12px;
        opacity: 0.7;
        font-weight: 500;
      }
      
      .key-hint {
        display: inline-block;
        background: rgba(255, 255, 255, 0.1);
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }
      
      .hud-restart-btn {
        display: flex;
        align-items: center;
        gap: 6px;
      }
    `;
    document.head.appendChild(style);
  }

  showHUD() {
    this.clear();

    this.hudEl = document.createElement('div');
    this.hudEl.className = 'hud';
    this.hudEl.innerHTML = `
      <div class="hud-item animate-in stagger-1">
        <span class="hud-label">⏱ 时间</span>
        <span class="hud-value" id="hud-timer">00:00</span>
      </div>
      <div class="hud-item animate-in stagger-2">
        <span class="hud-label">👣 步数</span>
        <span class="hud-value" id="hud-steps">0</span>
      </div>
      <button class="btn btn-small btn-restart animate-in stagger-3 hud-restart-btn" id="hud-restart">
        <span>↻</span>
        <span>重新开始</span>
      </button>
    `;

    this.container.appendChild(this.hudEl);
  }

  updateHUD(timer, steps) {
    const timerEl = document.getElementById('hud-timer');
    const stepsEl = document.getElementById('hud-steps');
    
    if (timerEl) {
      const mins = Math.floor(timer / 60).toString().padStart(2, '0');
      const secs = Math.floor(timer % 60).toString().padStart(2, '0');
      const newTime = `${mins}:${secs}`;
      
      // 添加更新动画
      if (timerEl.textContent !== newTime) {
        timerEl.style.transform = 'scale(1.1)';
        timerEl.textContent = newTime;
        setTimeout(() => {
          timerEl.style.transform = 'scale(1)';
        }, 100);
      }
    }
    
    if (stepsEl) {
      const newSteps = steps.toString();
      
      // 添加更新动画
      if (stepsEl.textContent !== newSteps) {
        stepsEl.style.transform = 'scale(1.1)';
        stepsEl.textContent = newSteps;
        setTimeout(() => {
          stepsEl.style.transform = 'scale(1)';
        }, 100);
      }
    }
  }

  showWin(timer, steps, difficultyLabel) {
    const mins = Math.floor(timer / 60).toString().padStart(2, '0');
    const secs = Math.floor(timer % 60).toString().padStart(2, '0');

    this.winEl = document.createElement('div');
    this.winEl.className = 'win-screen';
    this.winEl.innerHTML = `
      <div class="win-card">
        <h2 class="win-title">✧ 通关成功 ✧</h2>
        <div class="win-stats">
          <div class="win-stat animate-in stagger-1">
            <span class="win-stat-label">难度</span>
            <span class="win-stat-value">${difficultyLabel}</span>
          </div>
          <div class="win-stat animate-in stagger-2">
            <span class="win-stat-label">用时</span>
            <span class="win-stat-value">${mins}:${secs}</span>
          </div>
          <div class="win-stat animate-in stagger-3">
            <span class="win-stat-label">步数</span>
            <span class="win-stat-value">${steps}</span>
          </div>
        </div>
        <div class="menu-buttons">
          <button class="btn btn-play-again animate-in stagger-4" id="win-again">
            <span class="btn-icon">🎮</span>
            <span class="btn-text">再来一局</span>
          </button>
          <button class="btn btn-menu animate-in stagger-4" id="win-menu" style="animation-delay: 0.5s;">
            <span class="btn-icon">🏠</span>
            <span class="btn-text">返回菜单</span>
          </button>
        </div>
      </div>
    `;

    this.container.appendChild(this.winEl);
    
    // 创建庆祝粒子效果
    this.createCelebrationParticles();
  }

  createCelebrationParticles() {
    const colors = ['#ffd700', '#50c878', '#98fb98', '#9370db'];
    
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          left: ${50 + (Math.random() - 0.5) * 30}%;
          top: 50%;
          width: ${4 + Math.random() * 6}px;
          height: ${4 + Math.random() * 6}px;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          border-radius: 50%;
          pointer-events: none;
          z-index: 1000;
          box-shadow: 0 0 10px currentColor;
          animation: celebration-burst 1.5s ease-out forwards;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => particle.remove(), 1500);
      }, i * 50);
    }
    
    // 添加庆祝动画样式
    if (!document.getElementById('celebration-style')) {
      const style = document.createElement('style');
      style.id = 'celebration-style';
      style.textContent = `
        @keyframes celebration-burst {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(
              ${(Math.random() - 0.5) * 200}px, 
              ${-100 - Math.random() * 200}px
            ) scale(0);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  clear() {
    this.container.innerHTML = '';
    this.hudEl = null;
    this.menuEl = null;
    this.winEl = null;
  }
}
