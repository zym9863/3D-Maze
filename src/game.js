// src/game.js
import { generateMaze, DIFFICULTY, getStartEnd } from './maze.js';
import { buildMazeGeometry, createStartMarker, createEndMarker } from './scene.js';
import { Player } from './player.js';

export class Game {
  constructor(scene, onStateChange) {
    this.scene = scene;
    this.onStateChange = onStateChange;
    this.state = 'menu';
    this.difficulty = 'small';
    this.timer = 0;
    this.player = null;
    this.mazeGrid = null;
    this.mazeWidth = 0;
    this.mazeHeight = 0;
    this.endPos = null;
  }

  startGame(difficulty) {
    this.difficulty = difficulty;
    const diff = DIFFICULTY[difficulty];
    this.mazeWidth = diff.width;
    this.mazeHeight = diff.height;

    this.mazeGrid = generateMaze(diff.width, diff.height);
    buildMazeGeometry(this.scene, this.mazeGrid);

    const { start, end } = getStartEnd(diff.width, diff.height);
    this.endPos = end;
    createStartMarker(this.scene, start);
    createEndMarker(this.scene, end);

    if (this.player) this.player.dispose();

    this.player = new Player(this.scene, start);

    this.timer = 0;
    this.state = 'playing';
    this.onStateChange(this.getStatus());

    return { width: diff.width, height: diff.height };
  }

  update(delta) {
    if (this.state !== 'playing') return;

    this.timer += delta;
    this.player.update(delta, this.mazeGrid);

    const pos = this.player.getGridPosition();
    if (pos.x === this.endPos.x && pos.z === this.endPos.z) {
      this.state = 'won';
      this.onStateChange(this.getStatus());
    }
  }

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
