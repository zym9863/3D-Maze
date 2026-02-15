// src/main.js
import './style.css';
import { generateMaze, DIFFICULTY, getStartEnd } from './maze.js';
import { createRenderer, createScene, createLights, buildMazeGeometry, createStartMarker, createEndMarker } from './scene.js';
import { Player } from './player.js';
import { CameraController } from './camera.js';
import * as THREE from 'three';

const canvas = document.getElementById('maze-canvas');
const renderer = createRenderer(canvas);
const scene = createScene();
createLights(scene);

const diff = DIFFICULTY.small;
const mazeGrid = generateMaze(diff.width, diff.height);
buildMazeGeometry(scene, mazeGrid);
const { start, end } = getStartEnd(diff.width, diff.height);

createStartMarker(scene, start);
createEndMarker(scene, end);

const player = new Player(scene, start);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
const cameraCtrl = new CameraController(camera, renderer.domElement, diff.width, diff.height);

const clock = new THREE.Clock();

function animate() {
  const delta = clock.getDelta();
  player.update(delta, mazeGrid);
  cameraCtrl.followTarget(player.getPosition());
  cameraCtrl.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
