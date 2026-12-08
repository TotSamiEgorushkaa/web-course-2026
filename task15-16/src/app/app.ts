import { Component } from '@angular/core';
import { GameComponent } from './game/game.component';

/** Корневой компонент: просто размещает на странице компонент игры. */
@Component({
  selector: 'app-root',
  imports: [GameComponent],
  template: `<app-game />`,
})
export class App {}
