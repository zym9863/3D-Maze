// src/camera.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CELL_SIZE } from './scene.js';

export class CameraController {
  constructor(camera, domElement, mazeWidth, mazeHeight) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);

    this.centerX = (mazeWidth * CELL_SIZE) / 2;
    this.centerZ = (mazeHeight * CELL_SIZE) / 2;

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2.2;
    this.controls.minPolarAngle = 0.2;
    this.controls.minDistance = 5;
    this.controls.maxDistance = Math.max(mazeWidth, mazeHeight) * CELL_SIZE * 1.2;
    this.controls.enablePan = false;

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
