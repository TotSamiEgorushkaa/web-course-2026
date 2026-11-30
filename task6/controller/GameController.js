import { DIRECTIONS } from '../model/directions.js';

const KEY_TO_DIRECTION = Object.freeze({
  ArrowUp: DIRECTIONS.UP,
  ArrowDown: DIRECTIONS.DOWN,
  ArrowLeft: DIRECTIONS.LEFT,
  ArrowRight: DIRECTIONS.RIGHT,
});

export class GameController {
  constructor(model, view, moveInterval) {
    this.model = model;
    this.view = view;
    this.moveInterval = moveInterval;
    this.lastMoveTime = 0;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.restart = this.restart.bind(this);
    this.frame = this.frame.bind(this);
  }

  start() {
    document.addEventListener('keydown', this.handleKeyDown);
    this.view.onRestart(this.restart);

    this.lastMoveTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  handleKeyDown(event) {
    const direction = KEY_TO_DIRECTION[event.key];
    if (direction === undefined) return;

    event.preventDefault(); 
    this.model.setDirection(direction);
  }

  restart() {
    this.model.reset();
    this.lastMoveTime = performance.now();
    this.view.draw(this.model.getState());
  }

  frame(currentTime) {
    const deltaTime = currentTime - this.lastMoveTime;

    if (deltaTime >= this.moveInterval) {
      this.model.update();

      this.lastMoveTime += this.moveInterval;
      if (currentTime - this.lastMoveTime >= this.moveInterval) {
        this.lastMoveTime = currentTime;
      }
    }

    this.view.draw(this.model.getState());
    requestAnimationFrame(this.frame);
  }
}
