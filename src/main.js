// src/main.js
import './style.css';
import { generateMaze, DIFFICULTY, getStartEnd } from './maze.js';
import { createRenderer, createScene, createLights, buildMazeGeometry, createStartMarker, createEndMarker } from './scene.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('maze-canvas');
const renderer = createRenderer(canvas);
const scene = createScene();
const lights = createLights(scene);

const diff = DIFFICULTY.small;
const mazeGrid = generateMaze(diff.width, diff.height);
const { ground, walls, cellSize } = buildMazeGeometry(scene, mazeGrid);
const { start, end } = getStartEnd(diff.width, diff.height);

createStartMarker(scene, start);
createEndMarker(scene, end);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
const centerX = (diff.width * cellSize) / 2;
const centerZ = (diff.height * cellSize) / 2;
camera.position.set(centerX, diff.width * cellSize * 0.8, centerZ + diff.height * cellSize * 0.3);
camera.lookAt(centerX, 0, centerZ);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(centerX, 0, centerZ);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2.2;
controls.minDistance = 5;
controls.maxDistance = 100;
controls.update();

function animate() {
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
