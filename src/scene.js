// src/scene.js
import * as THREE from 'three';

const CELL_SIZE = 2;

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

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.FogExp2(0x87ceeb, 0.02);
  return scene;
}

export function createLights(scene) {
  const ambient = new THREE.AmbientLight(0xfff5e6, 0.6);
  scene.add(ambient);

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

  const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x556b2f, 0.4);
  scene.add(hemiLight);

  return { ambient, sunLight, hemiLight };
}

export function buildMazeGeometry(scene, mazeGrid) {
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

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2d5a1e,
    roughness: 0.8,
    metalness: 0.0,
  });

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

        const shade = 0.7 + Math.random() * 0.3;
        walls.setColorAt(idx, new THREE.Color(0.17 * shade, 0.35 * shade, 0.12 * shade));
        idx++;
      }
    }
  }
  walls.instanceMatrix.needsUpdate = true;
  walls.instanceColor.needsUpdate = true;
  scene.add(walls);

  // 通路上的小装饰 — 随机散布小花和石子
  const flowerColors = [0xff69b4, 0xffb6c1, 0xffd700, 0xff6347, 0xda70d6];
  const pebbleColors = [0x999999, 0xaaaaaa, 0x888888];

  for (let z = 0; z < height; z++) {
    for (let x = 0; x < width; x++) {
      if (mazeGrid[z][x] === 0 && Math.random() < 0.12) {
        const isFlower = Math.random() < 0.6;
        if (isFlower) {
          const flowerGeo = new THREE.SphereGeometry(0.08, 6, 6);
          const color = flowerColors[Math.floor(Math.random() * flowerColors.length)];
          const flowerMat = new THREE.MeshStandardMaterial({ color });
          const flower = new THREE.Mesh(flowerGeo, flowerMat);
          flower.position.set(
            x * CELL_SIZE + (Math.random() - 0.5) * 1.2,
            0.08,
            z * CELL_SIZE + (Math.random() - 0.5) * 1.2
          );
          flower.userData.isMaze = true;
          scene.add(flower);
        } else {
          const pebbleGeo = new THREE.SphereGeometry(0.06, 4, 4);
          const color = pebbleColors[Math.floor(Math.random() * pebbleColors.length)];
          const pebbleMat = new THREE.MeshStandardMaterial({ color, roughness: 1.0 });
          const pebble = new THREE.Mesh(pebbleGeo, pebbleMat);
          pebble.position.set(
            x * CELL_SIZE + (Math.random() - 0.5) * 1.4,
            0.04,
            z * CELL_SIZE + (Math.random() - 0.5) * 1.4
          );
          pebble.scale.set(1, 0.5, 1);
          pebble.userData.isMaze = true;
          scene.add(pebble);
        }
      }
    }
  }

  return { ground, walls, cellSize: CELL_SIZE };
}

export function createStartMarker(scene, position) {
  const group = new THREE.Group();
  group.userData.isMaze = true;

  const stemGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.position.y = 0.4;
  group.add(stem);

  const petalGeo = new THREE.SphereGeometry(0.25, 8, 8);
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xff69b4 });
  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = (i / 5) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.2, 0.9, Math.sin(angle) * 0.2);
    petal.scale.set(1, 0.5, 1);
    group.add(petal);
  }

  const centerGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd700 });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.9;
  group.add(center);

  group.position.set(position.x * CELL_SIZE, 0, position.z * CELL_SIZE);
  scene.add(group);
  return group;
}

export function createEndMarker(scene, position) {
  const group = new THREE.Group();
  group.userData.isMaze = true;

  const archGeo = new THREE.TorusGeometry(0.8, 0.1, 8, 16, Math.PI);
  const archMat = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffd700,
    emissiveIntensity: 0.5,
  });
  const arch = new THREE.Mesh(archGeo, archMat);
  arch.position.y = 0.8;
  group.add(arch);

  const pillarGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffa500, emissiveIntensity: 0.3 });
  const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
  leftPillar.position.set(-0.8, 0.8, 0);
  group.add(leftPillar);
  const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
  rightPillar.position.set(0.8, 0.8, 0);
  group.add(rightPillar);

  const glow = new THREE.PointLight(0xffd700, 2, 8);
  glow.position.y = 1;
  group.add(glow);

  group.position.set(position.x * CELL_SIZE, 0, position.z * CELL_SIZE);
  scene.add(group);
  return group;
}

export { CELL_SIZE };
