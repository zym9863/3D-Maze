# 3D迷宫游戏 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 使用 Vite + Three.js 构建一个俯视角3D迷宫游戏，自然花园风格，支持随机迷宫生成、角色移动、自由视角、计时计分。

**Architecture:** 模块化单页应用。迷宫生成模块输出2D网格数据，场景模块将其转为3D几何体，玩家模块处理键盘输入与碰撞检测，相机模块跟随玩家并支持OrbitControls，游戏状态模块管理计时和胜负判定。

**Tech Stack:** Vite, Three.js, vanilla JavaScript (ES modules)

---

### Task 1: 初始化 Vite + Three.js 项目

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/style.css`
- Create: `src/main.js`

**Step 1: 初始化 npm 项目并安装依赖**

Run:
```bash
cd d:/github/3D-Maze
npm init -y
npm install three
npm install -D vite
```

**Step 2: 创建 vite.config.js**

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
  },
});
```

**Step 3: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D 花园迷宫</title>
  <link rel="stylesheet" href="/src/style.css" />
</head>
<body>
  <div id="app">
    <canvas id="maze-canvas"></canvas>
    <div id="ui-overlay"></div>
  </div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

**Step 4: 创建 src/style.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: 'Segoe UI', sans-serif;
  background: #000;
}

#app {
  width: 100%;
  height: 100%;
  position: relative;
}

#maze-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

#ui-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

#ui-overlay > * {
  pointer-events: auto;
}
```

**Step 5: 创建 src/main.js 占位入口**

```js
// src/main.js
import './style.css';

console.log('3D Maze starting...');
```

**Step 6: 添加 npm scripts 到 package.json**

在 package.json 的 scripts 中设置：
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

**Step 7: 验证项目启动**

Run: `npm run dev`
Expected: Vite dev server 启动，浏览器打开后控制台输出 "3D Maze starting..."

**Step 8: Commit**

```bash
git add package.json package-lock.json vite.config.js index.html src/
git commit -m "feat: initialize Vite + Three.js project scaffold"
```

---

### Task 2: 实现迷宫生成算法

**Files:**
- Create: `src/maze.js`

**Step 1: 实现迷宫生成器**

```js
// src/maze.js

/**
 * 使用递归回溯算法生成迷宫
 * 返回 2D 数组：0 = 通路, 1 = 墙壁
 * width/height 必须是奇数（确保墙壁对齐）
 */
export function generateMaze(width, height) {
  // 初始化全墙
  const grid = Array.from({ length: height }, () => Array(width).fill(1));

  const directions = [
    [0, -2], // 上
    [0, 2],  // 下
    [-2, 0], // 左
    [2, 0],  // 右
  ];

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function carve(x, y) {
    grid[y][x] = 0;

    const dirs = shuffle([...directions]);
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1 && grid[ny][nx] === 1) {
        // 打通中间的墙
        grid[y + dy / 2][x + dx / 2] = 0;
        carve(nx, ny);
      }
    }
  }

  // 从 (1,1) 开始挖掘
  carve(1, 1);

  return grid;
}

/**
 * 难度预设
 */
export const DIFFICULTY = {
  small: { width: 11, height: 11, label: '简单' },
  medium: { width: 21, height: 21, label: '中等' },
  large: { width: 31, height: 31, label: '困难' },
};

/**
 * 获取起点和终点坐标
 * 起点：左上角 (1,1)
 * 终点：右下角 (width-2, height-2)
 */
export function getStartEnd(width, height) {
  return {
    start: { x: 1, z: 1 },
    end: { x: width - 2, z: height - 2 },
  };
}
```

**Step 2: 在 main.js 中测试迷宫生成**

临时在 main.js 中添加测试代码：
```js
import { generateMaze, DIFFICULTY } from './maze.js';

const maze = generateMaze(DIFFICULTY.small.width, DIFFICULTY.small.height);
console.table(maze);
```

**Step 3: 验证**

Run: `npm run dev`
Expected: 控制台输出 11x11 的二维数组，0和1交替，路径连通

**Step 4: Commit**

```bash
git add src/maze.js
git commit -m "feat: implement recursive backtracking maze generation"
```

---

### Task 3: 构建 Three.js 场景基础

**Files:**
- Create: `src/scene.js`
- Modify: `src/main.js`

**Step 1: 创建场景构建模块**

```js
// src/scene.js
import * as THREE from 'three';

const CELL_SIZE = 2; // 每个迷宫格子的3D尺寸

/**
 * 创建渲染器
 */
export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  return renderer;
}

/**
 * 创建场景（天空渐变背景）
 */
export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb); // 天蓝色
  scene.fog = new THREE.FogExp2(0x87ceeb, 0.02);
  return scene;
}

/**
 * 创建光照系统
 */
export function createLights(scene) {
  // 环境光 - 柔和的基础照明
  const ambient = new THREE.AmbientLight(0xfff5e6, 0.6);
  scene.add(ambient);

  // 方向光 - 模拟日光
  const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.5);
  sunLight.position.set(50, 80, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.camera.left = -80;
  sunLight.shadow.camera.right = 80;
  sunLight.shadow.camera.top = 80;
  sunLight.shadow.camera.bottom = -80;
  scene.add(sunLight);

  // 半球光 - 天空/地面颜色过渡
  const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x556b2f, 0.4);
  scene.add(hemiLight);

  return { ambient, sunLight, hemiLight };
}

/**
 * 根据迷宫数据构建 3D 场景
 */
export function buildMazeGeometry(scene, mazeGrid) {
  // 清除旧的迷宫对象
  const toRemove = [];
  scene.traverse((child) => {
    if (child.userData.isMaze) toRemove.push(child);
  });
  toRemove.forEach((obj) => {
    obj.geometry?.dispose();
    obj.material?.dispose();
    scene.remove(obj);
  });

  const height = mazeGrid.length;
  const width = mazeGrid[0].length;

  // 地面 - 草地
  const groundGeo = new THREE.PlaneGeometry(width * CELL_SIZE + 4, height * CELL_SIZE + 4);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x4a7c2f,
    roughness: 0.9,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((width * CELL_SIZE) / 2 - CELL_SIZE / 2, 0, (height * CELL_SIZE) / 2 - CELL_SIZE / 2);
  ground.receiveShadow = true;
  ground.userData.isMaze = true;
  scene.add(ground);

  // 墙壁 - 树篱风格
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2d5a1e,
    roughness: 0.8,
    metalness: 0.0,
  });

  // 使用 InstancedMesh 优化性能
  let wallCount = 0;
  for (let z = 0; z < height; z++) {
    for (let x = 0; x < width; x++) {
      if (mazeGrid[z][x] === 1) wallCount++;
    }
  }

  const wallGeo = new THREE.BoxGeometry(CELL_SIZE, CELL_SIZE * 1.5, CELL_SIZE);
  const walls = new THREE.InstancedMesh(wallGeo, wallMat, wallCount);
  walls.castShadow = true;
  walls.receiveShadow = true;
  walls.userData.isMaze = true;

  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let z = 0; z < height; z++) {
    for (let x = 0; x < width; x++) {
      if (mazeGrid[z][x] === 1) {
        const wallHeight = CELL_SIZE * (1.2 + Math.random() * 0.6);
        dummy.position.set(x * CELL_SIZE, wallHeight / 2, z * CELL_SIZE);
        dummy.scale.set(1, wallHeight / (CELL_SIZE * 1.5), 1);
        dummy.updateMatrix();
        walls.setMatrixAt(idx, dummy.matrix);

        // 随机深浅绿色
        const shade = 0.7 + Math.random() * 0.3;
        walls.setColorAt(idx, new THREE.Color(0.17 * shade, 0.35 * shade, 0.12 * shade));
        idx++;
      }
    }
  }
  walls.instanceMatrix.needsUpdate = true;
  walls.instanceColor.needsUpdate = true;
  scene.add(walls);

  return { ground, walls, cellSize: CELL_SIZE };
}

/**
 * 创建起点标记（花朵）
 */
export function createStartMarker(scene, position) {
  const group = new THREE.Group();
  group.userData.isMaze = true;

  // 花茎
  const stemGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.y = 0.4;
  group.add(stem);

  // 花瓣
  const petalGeo = new THREE.SphereGeometry(0.25, 8, 8);
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xff69b4 });
  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = (i / 5) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.2, 0.9, Math.sin(angle) * 0.2);
    petal.scale.set(1, 0.5, 1);
    group.add(petal);
  }

  // 花心
  const centerGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd700 });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.9;
  group.add(center);

  group.position.set(position.x * CELL_SIZE, 0, position.z * CELL_SIZE);
  scene.add(group);
  return group;
}

/**
 * 创建终点标记（发光拱门）
 */
export function createEndMarker(scene, position) {
  const group = new THREE.Group();
  group.userData.isMaze = true;

  // 拱门
  const archGeo = new THREE.TorusGeometry(0.8, 0.1, 8, 16, Math.PI);
  const archMat = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffd700,
    emissiveIntensity: 0.5,
  });
  const arch = new THREE.Mesh(archGeo, archMat);
  arch.position.y = 0.8;
  group.add(arch);

  // 两根柱子
  const pillarGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffa500, emissiveIntensity: 0.3 });
  const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
  leftPillar.position.set(-0.8, 0.8, 0);
  group.add(leftPillar);
  const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
  rightPillar.position.set(0.8, 0.8, 0);
  group.add(rightPillar);

  // 发光点光源
  const glow = new THREE.PointLight(0xffd700, 2, 8);
  glow.position.y = 1;
  group.add(glow);

  group.position.set(position.x * CELL_SIZE, 0, position.z * CELL_SIZE);
  scene.add(group);
  return group;
}

export { CELL_SIZE };
```

**Step 2: 更新 main.js 渲染基础场景**

```js
// src/main.js
import './style.css';
import { generateMaze, DIFFICULTY, getStartEnd } from './maze.js';
import { createRenderer, createScene, createLights, buildMazeGeometry, createStartMarker, createEndMarker } from './scene.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 初始化
const canvas = document.getElementById('maze-canvas');
const renderer = createRenderer(canvas);
const scene = createScene();
const lights = createLights(scene);

// 生成迷宫
const diff = DIFFICULTY.small;
const mazeGrid = generateMaze(diff.width, diff.height);
const { ground, walls, cellSize } = buildMazeGeometry(scene, mazeGrid);
const { start, end } = getStartEnd(diff.width, diff.height);

// 起点终点标记
createStartMarker(scene, start);
createEndMarker(scene, end);

// 相机
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
const centerX = (diff.width * cellSize) / 2;
const centerZ = (diff.height * cellSize) / 2;
camera.position.set(centerX, diff.width * cellSize * 0.8, centerZ + diff.height * cellSize * 0.3);
camera.lookAt(centerX, 0, centerZ);

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(centerX, 0, centerZ);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2.2;
controls.minDistance = 5;
controls.maxDistance = 100;
controls.update();

// 动画循环
function animate() {
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// 窗口大小变化
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

**Step 3: 验证**

Run: `npm run dev`
Expected: 浏览器中显示俯视角的绿色树篱迷宫，蓝色天空背景，可鼠标旋转/缩放

**Step 4: Commit**

```bash
git add src/scene.js src/main.js
git commit -m "feat: build Three.js scene with garden-style maze rendering"
```

---

### Task 4: 实现玩家角色和移动

**Files:**
- Create: `src/player.js`
- Modify: `src/main.js`

**Step 1: 创建玩家模块**

```js
// src/player.js
import * as THREE from 'three';
import { CELL_SIZE } from './scene.js';

export class Player {
  constructor(scene, startPos) {
    this.scene = scene;
    this.cellSize = CELL_SIZE;
    this.moveSpeed = 4; // 单位/秒
    this.steps = 0;

    // 角色外观 - 亮色球体
    const bodyGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xff6347,
      emissive: 0xff4500,
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.2,
    });
    this.mesh = new THREE.Mesh(bodyGeo, bodyMat);
    this.mesh.castShadow = true;
    this.mesh.position.set(
      startPos.x * this.cellSize,
      0.5,
      startPos.z * this.cellSize
    );
    this.mesh.userData.isMaze = true;
    scene.add(this.mesh);

    // 角色点光源
    this.light = new THREE.PointLight(0xff6347, 1, 6);
    this.light.position.copy(this.mesh.position);
    this.light.position.y = 1.5;
    this.light.userData.isMaze = true;
    scene.add(this.light);

    // 输入状态
    this.keys = { w: false, a: false, s: false, d: false };
    this.lastGridPos = { x: startPos.x, z: startPos.z };

    this._onKeyDown = (e) => this._handleKey(e.key.toLowerCase(), true);
    this._onKeyUp = (e) => this._handleKey(e.key.toLowerCase(), false);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  _handleKey(key, pressed) {
    if (key === 'w' || key === 'arrowup') this.keys.w = pressed;
    if (key === 'a' || key === 'arrowleft') this.keys.a = pressed;
    if (key === 's' || key === 'arrowdown') this.keys.s = pressed;
    if (key === 'd' || key === 'arrowright') this.keys.d = pressed;
  }

  update(delta, mazeGrid) {
    const speed = this.moveSpeed * delta;
    let dx = 0, dz = 0;

    if (this.keys.w) dz -= speed;
    if (this.keys.s) dz += speed;
    if (this.keys.a) dx -= speed;
    if (this.keys.d) dx += speed;

    if (dx === 0 && dz === 0) return;

    // 分轴碰撞检测
    const newX = this.mesh.position.x + dx;
    const newZ = this.mesh.position.z + dz;
    const radius = 0.35;

    // 先尝试 X 方向
    if (dx !== 0 && !this._collides(newX, this.mesh.position.z, radius, mazeGrid)) {
      this.mesh.position.x = newX;
    }

    // 再尝试 Z 方向
    if (dz !== 0 && !this._collides(this.mesh.position.x, newZ, radius, mazeGrid)) {
      this.mesh.position.z = newZ;
    }

    // 更新光源位置
    this.light.position.x = this.mesh.position.x;
    this.light.position.z = this.mesh.position.z;

    // 步数统计 - 每移动到新的网格格子 +1
    const gridX = Math.round(this.mesh.position.x / this.cellSize);
    const gridZ = Math.round(this.mesh.position.z / this.cellSize);
    if (gridX !== this.lastGridPos.x || gridZ !== this.lastGridPos.z) {
      this.steps++;
      this.lastGridPos = { x: gridX, z: gridZ };
    }
  }

  _collides(worldX, worldZ, radius, mazeGrid) {
    const cs = this.cellSize;
    const height = mazeGrid.length;
    const width = mazeGrid[0].length;

    // 检查角色周围四个角点
    const checks = [
      { x: worldX - radius, z: worldZ - radius },
      { x: worldX + radius, z: worldZ - radius },
      { x: worldX - radius, z: worldZ + radius },
      { x: worldX + radius, z: worldZ + radius },
    ];

    for (const point of checks) {
      const gx = Math.round(point.x / cs);
      const gz = Math.round(point.z / cs);

      if (gx < 0 || gx >= width || gz < 0 || gz >= height) return true;
      if (mazeGrid[gz][gx] === 1) return true;
    }

    return false;
  }

  getGridPosition() {
    return {
      x: Math.round(this.mesh.position.x / this.cellSize),
      z: Math.round(this.mesh.position.z / this.cellSize),
    };
  }

  getPosition() {
    return this.mesh.position;
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.scene.remove(this.mesh);
    this.scene.remove(this.light);
  }
}
```

**Step 2: 在 main.js 中集成玩家**

在 main.js 中添加 Player 的创建和 update 调用：

```js
import { Player } from './player.js';

// ... 在迷宫生成之后 ...
const player = new Player(scene, start);

// 时钟
const clock = new THREE.Clock();

// 修改动画循环
function animate() {
  const delta = clock.getDelta();
  player.update(delta, mazeGrid);
  controls.target.copy(player.getPosition());
  controls.target.y = 0;
  controls.update();
  renderer.render(scene, camera);
}
```

**Step 3: 验证**

Run: `npm run dev`
Expected: 红色球体出现在起点，WASD 可以移动，碰到墙壁停住，视角跟随角色

**Step 4: Commit**

```bash
git add src/player.js src/main.js
git commit -m "feat: add player movement with collision detection"
```

---

### Task 5: 实现相机控制模块

**Files:**
- Create: `src/camera.js`
- Modify: `src/main.js`

**Step 1: 创建相机控制模块**

```js
// src/camera.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CELL_SIZE } from './scene.js';

export class CameraController {
  constructor(camera, domElement, mazeWidth, mazeHeight) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);

    // 计算迷宫中心
    this.centerX = (mazeWidth * CELL_SIZE) / 2;
    this.centerZ = (mazeHeight * CELL_SIZE) / 2;

    // 配置 OrbitControls
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2.2;  // 防止看到地面以下
    this.controls.minPolarAngle = 0.2;             // 防止完全正上方
    this.controls.minDistance = 5;
    this.controls.maxDistance = Math.max(mazeWidth, mazeHeight) * CELL_SIZE * 1.2;
    this.controls.enablePan = false;  // 禁止平移，视角始终跟随玩家

    // 初始位置 - 俯视角
    this.setInitialPosition(mazeWidth, mazeHeight);
  }

  setInitialPosition(mazeWidth, mazeHeight) {
    const distance = Math.max(mazeWidth, mazeHeight) * CELL_SIZE * 0.7;
    this.camera.position.set(
      this.centerX,
      distance,
      this.centerZ + distance * 0.4
    );
    this.controls.target.set(this.centerX, 0, this.centerZ);
    this.controls.update();
  }

  /**
   * 跟随目标位置
   */
  followTarget(targetPosition) {
    this.controls.target.set(targetPosition.x, 0, targetPosition.z);
  }

  update() {
    this.controls.update();
  }

  dispose() {
    this.controls.dispose();
  }
}
```

**Step 2: 在 main.js 中替换手动 OrbitControls 为 CameraController**

移除 main.js 中的手动 OrbitControls 代码，替换为：
```js
import { CameraController } from './camera.js';

// ... 替换 OrbitControls 部分 ...
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
const cameraCtrl = new CameraController(camera, renderer.domElement, diff.width, diff.height);

function animate() {
  const delta = clock.getDelta();
  player.update(delta, mazeGrid);
  cameraCtrl.followTarget(player.getPosition());
  cameraCtrl.update();
  renderer.render(scene, camera);
}
```

**Step 3: 验证**

Run: `npm run dev`
Expected: 相机跟随玩家，鼠标可旋转/缩放视角，不能看到地面以下

**Step 4: Commit**

```bash
git add src/camera.js src/main.js
git commit -m "feat: add camera controller with OrbitControls follow"
```

---

### Task 6: 实现游戏状态管理

**Files:**
- Create: `src/game.js`
- Modify: `src/main.js`

**Step 1: 创建游戏状态管理器**

```js
// src/game.js
import { generateMaze, DIFFICULTY, getStartEnd } from './maze.js';
import { buildMazeGeometry, createStartMarker, createEndMarker } from './scene.js';
import { Player } from './player.js';
import { CELL_SIZE } from './scene.js';

export class Game {
  constructor(scene, onStateChange) {
    this.scene = scene;
    this.onStateChange = onStateChange;
    this.state = 'menu'; // menu | playing | won
    this.difficulty = 'small';
    this.timer = 0;
    this.player = null;
    this.mazeGrid = null;
    this.mazeWidth = 0;
    this.mazeHeight = 0;
    this.endPos = null;
  }

  /**
   * 开始新游戏
   */
  startGame(difficulty) {
    this.difficulty = difficulty;
    const diff = DIFFICULTY[difficulty];
    this.mazeWidth = diff.width;
    this.mazeHeight = diff.height;

    // 生成迷宫
    this.mazeGrid = generateMaze(diff.width, diff.height);
    buildMazeGeometry(this.scene, this.mazeGrid);

    // 起点终点
    const { start, end } = getStartEnd(diff.width, diff.height);
    this.endPos = end;
    createStartMarker(this.scene, start);
    createEndMarker(this.scene, end);

    // 销毁旧玩家
    if (this.player) this.player.dispose();

    // 创建玩家
    this.player = new Player(this.scene, start);

    // 重置状态
    this.timer = 0;
    this.state = 'playing';
    this.onStateChange(this.getStatus());

    return { width: diff.width, height: diff.height };
  }

  /**
   * 每帧更新
   */
  update(delta) {
    if (this.state !== 'playing') return;

    this.timer += delta;
    this.player.update(delta, this.mazeGrid);

    // 检查是否到达终点
    const pos = this.player.getGridPosition();
    if (pos.x === this.endPos.x && pos.z === this.endPos.z) {
      this.state = 'won';
      this.onStateChange(this.getStatus());
    }
  }

  /**
   * 获取当前游戏状态信息
   */
  getStatus() {
    return {
      state: this.state,
      difficulty: this.difficulty,
      timer: this.timer,
      steps: this.player ? this.player.steps : 0,
      difficultyLabel: DIFFICULTY[this.difficulty].label,
    };
  }

  dispose() {
    if (this.player) this.player.dispose();
  }
}
```

**Step 2: 在 main.js 中集成 Game**

重构 main.js 使用 Game 类管理所有游戏状态。

**Step 3: 验证**

Run: `npm run dev`
Expected: 游戏开始后计时，角色到达终点触发 won 状态

**Step 4: Commit**

```bash
git add src/game.js src/main.js
git commit -m "feat: add game state management with win detection"
```

---

### Task 7: 实现 UI 界面

**Files:**
- Create: `src/ui.js`
- Modify: `src/style.css`
- Modify: `src/main.js`

**Step 1: 创建 UI 模块**

```js
// src/ui.js

export class UI {
  constructor(container, onStartGame) {
    this.container = container;
    this.onStartGame = onStartGame;
    this.hudEl = null;
    this.menuEl = null;
    this.winEl = null;
    this.timerInterval = null;

    this.showMenu();
  }

  /**
   * 显示主菜单
   */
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

  /**
   * 显示游戏 HUD
   */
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

  /**
   * 更新 HUD 数据
   */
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

  /**
   * 显示胜利画面
   */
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
```

**Step 2: 添加 UI 样式到 style.css**

```css
/* 菜单 */
.menu-screen, .win-screen {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 10;
}

.menu-card, .win-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 40px 48px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  max-width: 420px;
  width: 90%;
}

.menu-title {
  font-size: 32px;
  color: #2d5a1e;
  margin-bottom: 8px;
}

.menu-subtitle {
  color: #666;
  margin-bottom: 32px;
  font-size: 14px;
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  font-family: inherit;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.btn:active {
  transform: translateY(0);
}

.btn-easy { background: #81c784; color: #1b5e20; }
.btn-medium { background: #ffb74d; color: #e65100; }
.btn-hard { background: #e57373; color: #b71c1c; }
.btn-play-again { background: #81c784; color: #1b5e20; }
.btn-menu { background: #e0e0e0; color: #333; }
.btn-small { padding: 8px 16px; font-size: 13px; }
.btn-restart { background: rgba(255,255,255,0.85); color: #333; }

.menu-hint {
  color: #999;
  font-size: 12px;
}

/* HUD */
.hud {
  position: absolute;
  top: 16px; left: 16px;
  display: flex;
  gap: 16px;
  align-items: center;
  z-index: 5;
}

.hud-item {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
}

.hud-label {
  font-size: 11px;
  color: #888;
  text-transform: uppercase;
}

.hud-value {
  font-size: 22px;
  font-weight: bold;
  color: #2d5a1e;
  font-variant-numeric: tabular-nums;
}

/* 胜利 */
.win-title {
  font-size: 28px;
  color: #2d5a1e;
  margin-bottom: 24px;
}

.win-stats {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 32px;
}

.win-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.win-stat-label {
  font-size: 12px;
  color: #888;
}

.win-stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}
```

**Step 3: 重构 main.js 完整集成**

```js
// src/main.js
import './style.css';
import * as THREE from 'three';
import { createRenderer, createScene, createLights } from './scene.js';
import { CameraController } from './camera.js';
import { Game } from './game.js';
import { UI } from './ui.js';

// 初始化渲染器和场景
const canvas = document.getElementById('maze-canvas');
const renderer = createRenderer(canvas);
const scene = createScene();
createLights(scene);

// 相机
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
let cameraCtrl = null;

// 时钟
const clock = new THREE.Clock();

// 游戏状态管理
const game = new Game(scene, (status) => {
  if (status.state === 'won') {
    ui.showWin(status.timer, status.steps, status.difficultyLabel);
    // 绑定胜利界面按钮
    setTimeout(() => {
      document.getElementById('win-again')?.addEventListener('click', () => {
        startNewGame(game.difficulty);
      });
      document.getElementById('win-menu')?.addEventListener('click', () => {
        ui.showMenu();
      });
    }, 0);
  }
});

// UI
const uiContainer = document.getElementById('ui-overlay');
const ui = new UI(uiContainer, (difficulty) => {
  startNewGame(difficulty);
});

function startNewGame(difficulty) {
  const { width, height } = game.startGame(difficulty);

  // 重置相机
  if (cameraCtrl) cameraCtrl.dispose();
  cameraCtrl = new CameraController(camera, renderer.domElement, width, height);

  // 显示 HUD
  ui.showHUD();
  document.getElementById('hud-restart')?.addEventListener('click', () => {
    startNewGame(difficulty);
  });
}

// 动画循环
function animate() {
  const delta = clock.getDelta();

  if (game.state === 'playing') {
    game.update(delta);

    const status = game.getStatus();
    ui.updateHUD(status.timer, status.steps);

    if (cameraCtrl && game.player) {
      cameraCtrl.followTarget(game.player.getPosition());
    }
  }

  if (cameraCtrl) cameraCtrl.update();
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

// 响应式
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

**Step 4: 验证**

Run: `npm run dev`
Expected: 完整游戏流程 - 菜单选择难度 → 游戏进行（HUD显示时间步数）→ 到达终点 → 胜利界面 → 可再来一局或返回菜单

**Step 5: Commit**

```bash
git add src/ui.js src/style.css src/main.js
git commit -m "feat: add complete UI with menu, HUD, and win screen"
```

---

### Task 8: 最终打磨和集成测试

**Files:**
- Modify: `src/scene.js` (小装饰)
- Modify: `src/main.js` (最终调整)

**Step 1: 为地面添加更多花园细节**

在 `buildMazeGeometry` 中添加一些随机小装饰（小花、石子）分布在通路上，增加花园氛围。

**Step 2: 完整流程测试**

- 三个难度都能正常生成和通关
- 碰撞检测正确（不能穿墙）
- 视角旋转/缩放正常
- 计时和步数准确
- 界面在不同屏幕大小下自适应

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: polish garden decorations and final integration"
```
