// src/player.js
import * as THREE from 'three';
import { CELL_SIZE } from './scene.js';

export class Player {
  constructor(scene, startPos) {
    this.scene = scene;
    this.cellSize = CELL_SIZE;
    this.moveSpeed = 4;
    this.steps = 0;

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

    this.light = new THREE.PointLight(0xff6347, 1, 6);
    this.light.position.copy(this.mesh.position);
    this.light.position.y = 1.5;
    this.light.userData.isMaze = true;
    scene.add(this.light);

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

    const newX = this.mesh.position.x + dx;
    const newZ = this.mesh.position.z + dz;
    const radius = 0.35;

    if (dx !== 0 && !this._collides(newX, this.mesh.position.z, radius, mazeGrid)) {
      this.mesh.position.x = newX;
    }

    if (dz !== 0 && !this._collides(this.mesh.position.x, newZ, radius, mazeGrid)) {
      this.mesh.position.z = newZ;
    }

    this.light.position.x = this.mesh.position.x;
    this.light.position.z = this.mesh.position.z;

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
