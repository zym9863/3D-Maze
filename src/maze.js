// src/maze.js

/**
 * 使用递归回溯算法生成迷宫
 * 返回 2D 数组：0 = 通路, 1 = 墙壁
 * width/height 必须是奇数（确保墙壁对齐）
 */
export function generateMaze(width, height) {
  const grid = Array.from({ length: height }, () => Array(width).fill(1));

  const directions = [
    [0, -2],
    [0, 2],
    [-2, 0],
    [2, 0],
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
        grid[y + dy / 2][x + dx / 2] = 0;
        carve(nx, ny);
      }
    }
  }

  carve(1, 1);
  return grid;
}

export const DIFFICULTY = {
  small: { width: 11, height: 11, label: '简单' },
  medium: { width: 21, height: 21, label: '中等' },
  large: { width: 31, height: 31, label: '困难' },
};

export function getStartEnd(width, height) {
  return {
    start: { x: 1, z: 1 },
    end: { x: width - 2, z: height - 2 },
  };
}
