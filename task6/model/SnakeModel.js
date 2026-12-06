import { DIRECTIONS } from './directions.js';


export class SnakeModel {

  constructor(cols, rows, initialLength, maxQueuedTurns, maxBounces) {
    this.cols = cols;
    this.rows = rows;
    this.initialLength = initialLength;
    this.maxQueuedTurns = maxQueuedTurns;
    this.maxBounces = maxBounces;
    this.reset();
  }

  reset() {
    const startX = Math.floor(this.cols / 2);
    const startY = Math.floor(this.rows / 2);

    this.snake = [];
    for (let i = 0; i < this.initialLength; i++) {
      this.snake.push({ x: startX - i, y: startY });
    }

    this.direction = DIRECTIONS.RIGHT;
    this.turnQueue = [];   
    this.apple = null;
    this.score = 0;
    this.bounces = 0;
    this.gameOver = false;

    this.spawnApple();
  }

  setDirection(newDirection) {
    if (this.gameOver) return;

    const last = this.turnQueue.length > 0
      ? this.turnQueue[this.turnQueue.length - 1]
      : this.direction;

    const isSame = newDirection.x === last.x && newDirection.y === last.y;
    const isOpposite = newDirection.x === -last.x && newDirection.y === -last.y;

    if (isSame || isOpposite) return;
    if (this.turnQueue.length >= this.maxQueuedTurns) return;

    this.turnQueue.push(newDirection);
  }

  update() {
    if (this.gameOver) return;

    if (this.turnQueue.length > 0) {
      this.direction = this.turnQueue.shift();
    }

    const head = this.snake[0];
    const nextHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y,
    };

    if (this.isOutOfBounds(nextHead)) {
      this.bounceOffWall();
      return;
    }

    const willEat = this.isApple(nextHead);

    if (this.hitsBody(nextHead, willEat)) {
      this.gameOver = true;
      return;
    }

    this.moveSnake(nextHead, willEat);

    if (willEat) {
      this.score += 1;
      this.spawnApple();
    }
  }

  moveSnake(nextHead, grow) {
    this.snake.unshift(nextHead);
    if (!grow) {
      this.snake.pop();
    }
  }

  isOutOfBounds(cell) {
    return cell.x < 0 || cell.x >= this.cols ||
           cell.y < 0 || cell.y >= this.rows;
  }

  bounceOffWall() {
    if (this.bounces >= this.maxBounces) {
      this.gameOver = true;   
      return;
    }
    this.bounces += 1;
    this.reverseSnake();
  }

  reverseSnake() {
    this.snake.reverse();

    if (this.snake.length > 1) {
      this.direction = {
        x: this.snake[0].x - this.snake[1].x,
        y: this.snake[0].y - this.snake[1].y,
      };
    } else {
      this.direction = { x: 0 - this.direction.x, y: 0 - this.direction.y };  
    }

    this.turnQueue = [];
  }

  hitsBody(nextHead, grow) {
    const bodyToCheck = grow ? this.snake : this.snake.slice(0, -1);
    return bodyToCheck.some((s) => s.x === nextHead.x && s.y === nextHead.y);
  }

  spawnApple() {
    const freeCells = this.getFreeCells();

    if (freeCells.length === 0) {
      this.apple = null;
      this.gameOver = true;
      return;
    }

    const index = Math.floor(Math.random() * freeCells.length);
    this.apple = freeCells[index];
  }

  getFreeCells() {
    const occupied = new Set(this.snake.map((s) => s.x + ',' + s.y));
    const free = [];

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!occupied.has(x + ',' + y)) {
          free.push({ x, y });
        }
      }
    }
    return free;
  }

  isApple(cell) {
    return this.apple !== null && this.apple.x === cell.x && this.apple.y === cell.y;
  }

  getState() {
    return {
      cols: this.cols,
      rows: this.rows,
      snake: this.snake.map((s) => ({ x: s.x, y: s.y })),
      apple: this.apple ? { x: this.apple.x, y: this.apple.y } : null,
      score: this.score,
      bounces: this.bounces,
      maxBounces: this.maxBounces,
      gameOver: this.gameOver,
    };
  }
}