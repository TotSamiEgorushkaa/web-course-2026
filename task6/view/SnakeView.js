export class SnakeView {

  constructor(elements, cellSize, colors) {
    this.canvas = elements.canvas;
    this.ctx = elements.canvas.getContext('2d');
    this.scoreElement = elements.score;
    this.bouncesElement = elements.bounces;
    this.overlay = elements.overlay;
    this.finalScoreElement = elements.finalScore;
    this.restartButton = elements.restartButton;
    this.cellSize = cellSize;
    this.colors = colors;
  }

  draw(state) {
    this.clear();
    this.drawGrid(state);
    this.drawApple(state.apple);
    this.drawSnake(state.snake);
    this.updateScore(state.score);
    this.updateBounces(state.bounces, state.maxBounces);
    this.updateOverlay(state);
  }

  clear() {
    this.ctx.fillStyle = this.colors.background;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawGrid(state) {
    const { ctx, cellSize } = this;
    ctx.strokeStyle = this.colors.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 1; x < state.cols; x++) {
      ctx.moveTo(x * cellSize + 0.5, 0);
      ctx.lineTo(x * cellSize + 0.5, this.canvas.height);
    }
    for (let y = 1; y < state.rows; y++) {
      ctx.moveTo(0, y * cellSize + 0.5);
      ctx.lineTo(this.canvas.width, y * cellSize + 0.5);
    }
    ctx.stroke();
  }

  drawCell(cell, color) {
    const { ctx, cellSize } = this;
    const gap = 1;
    ctx.fillStyle = color;
    ctx.fillRect(
      cell.x * cellSize + gap,
      cell.y * cellSize + gap,
      cellSize - gap * 2,
      cellSize - gap * 2
    );
  }

  drawSnake(snake) {
    snake.forEach((segment, index) => {
      this.drawCell(segment, index === 0 ? this.colors.head : this.colors.body);
    });
  }

  drawApple(apple) {
    if (apple === null) return;

    const { ctx, cellSize } = this;
    ctx.fillStyle = this.colors.apple;
    ctx.beginPath();
    ctx.arc(
      apple.x * cellSize + cellSize / 2,
      apple.y * cellSize + cellSize / 2,
      cellSize / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  updateScore(score) {
    this.scoreElement.textContent = String(score);
  }

  updateBounces(used, max) {
    this.bouncesElement.textContent = used + '/' + max;
  }

  updateOverlay(state) {
    this.overlay.hidden = !state.gameOver;
    if (state.gameOver) {
      this.finalScoreElement.textContent = String(state.score);
    }
  }

  onRestart(handler) {
    this.restartButton.addEventListener('click', handler);
  }
}