import { CONFIG } from './config.js';
import { SnakeModel } from './model/SnakeModel.js';
import { SnakeView } from './view/SnakeView.js';
import { GameController } from './controller/GameController.js';

function init() {
  const canvas = document.getElementById('canvas');
  canvas.width = CONFIG.cols * CONFIG.cellSize;
  canvas.height = CONFIG.rows * CONFIG.cellSize;

  const model = new SnakeModel(
    CONFIG.cols,
    CONFIG.rows,
    CONFIG.initialLength,
    CONFIG.maxQueuedTurns,
    CONFIG.maxBounces
  );

  const view = new SnakeView(
    {
      canvas: canvas,
      score: document.getElementById('score'),
      bounces: document.getElementById('bounces'),
      overlay: document.getElementById('overlay'),
      finalScore: document.getElementById('final-score'),
      restartButton: document.getElementById('restart'),
    },
    CONFIG.cellSize,
    CONFIG.colors
  );

  const controller = new GameController(model, view, CONFIG.moveInterval);
  controller.start();
}

init();