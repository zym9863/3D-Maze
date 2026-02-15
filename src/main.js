// src/main.js
import './style.css';
import * as THREE from 'three';
import { createRenderer, createScene, createLights } from './scene.js';
import { CameraController } from './camera.js';
import { Game } from './game.js';
import { UI } from './ui.js';

const canvas = document.getElementById('maze-canvas');
const renderer = createRenderer(canvas);
const scene = createScene();
createLights(scene);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
let cameraCtrl = null;

const clock = new THREE.Clock();

const game = new Game(scene, (status) => {
  if (status.state === 'won') {
    ui.showWin(status.timer, status.steps, status.difficultyLabel);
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

const uiContainer = document.getElementById('ui-overlay');
const ui = new UI(uiContainer, (difficulty) => {
  startNewGame(difficulty);
});

function startNewGame(difficulty) {
  const { width, height } = game.startGame(difficulty);

  if (cameraCtrl) cameraCtrl.dispose();
  cameraCtrl = new CameraController(camera, renderer.domElement, width, height);

  ui.showHUD();
  document.getElementById('hud-restart')?.addEventListener('click', () => {
    startNewGame(difficulty);
  });
}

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

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
