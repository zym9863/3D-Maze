[English](./README.md) · [中文](./README-zh.md)

# 3D Maze - 3D maze game

A 3D maze game with natural garden visual style, built with Vite + Three.js.

## Features

- **Random Maze Generation** - Using Recursive Backtracking algorithm
- **Player Movement** - WASD controls with collision detection
- **Camera Control** - Top-down view with OrbitControls (rotate/zoom)
- **Game Stats** - Timer, step counter, and difficulty selection
- **Natural Garden Visual Style** - Grass ground, hedge walls, flower markers

## Difficulty Levels

| Difficulty | Maze Size |
|------------|-----------|
| Small      | 11×11     |
| Medium     | 21×21     |
| Large      | 31×31     |

## Tech Stack

- [Vite](https://vitejs.dev/) - Build tool
- [Three.js](https://threejs.org/) - 3D rendering

## Quick Start

### Prerequisites

- Node.js >= 18
- pnpm (recommended)

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## How to Play

1. Select a difficulty level
2. The maze will be generated automatically
3. Use **WASD** keys to move your character
4. Navigate through the maze to reach the goal
5. Your time and steps will be recorded
6. Try again to beat your record!

## Controls

| Key | Action |
|-----|--------|
| W   | Move forward |
| A   | Move left |
| S   | Move backward |
| D   | Move right |
| Mouse drag | Rotate camera |
| Mouse scroll | Zoom in/out |

## Project Structure

```
src/
  main.js    # Entry point, initialization
  maze.js    # Maze generation algorithm
  scene.js   # Three.js scene construction
  player.js  # Player control + collision
  camera.js  # Camera follow + OrbitControls
  game.js    # Game state management
  ui.js      # HUD interface
  style.css  # Styles
```

## Visual Style

- **Ground**: Grass green
- **Walls**: Hedge/bush style with random height variation
- **Player**: Bright sphere
- **Start/Goal**: Flower markers / glowing gate
- **Lighting**: Ambient light + directional light (sunlight) + player point light
- **Sky**: Light blue gradient

## License

MIT