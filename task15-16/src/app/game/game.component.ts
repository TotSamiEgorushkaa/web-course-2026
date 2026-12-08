import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService, Attempt } from './game.service';
import { formatScore, plural } from './bulls-cows';

/**
 * Компонент отвечает только за отображение и реакцию на действия пользователя.
 * Всё состояние игры живёт в GameService, который Angular внедряет через конструктор.
 */
@Component({
  selector: 'app-game',
  imports: [FormsModule, NgIf, NgFor], // FormsModule нужен для [(ngModel)]
  templateUrl: './game.component.html',
})
export class GameComponent {
  /** Текст в поле ввода — связан с <input> через [(ngModel)]. */
  guess = '';

  /** Сообщение об ошибке ввода (пустая строка — ошибки нет). */
  error = '';

  // Dependency Injection: Angular сам создаёт GameService и передаёт его сюда.
  constructor(public readonly game: GameService) {}

  /** Отправка формы: кнопка «Проверить» или Enter в поле ввода. */
  onSubmit(): void {
    const error = this.game.makeGuess(this.guess);
    if (error) {
      this.error = error; // попытка не засчитана
      return;
    }
    this.error = '';
    this.guess = '';
  }

  onNewGame(): void {
    this.game.newGame();
    this.guess = '';
    this.error = '';
  }

  onSurrender(): void {
    this.game.surrender();
    this.error = '';
  }

  /** «1 бык, 2 коровы» — для строки истории. */
  scoreText(attempt: Attempt): string {
    return formatScore(attempt);
  }

  /** «3 попытки» — для итогового сообщения. */
  attemptsWord(n: number): string {
    return `${n} ${plural(n, 'попытку', 'попытки', 'попыток')}`;
  }

  /** trackBy: Angular перерисовывает только новые строки истории (аналог key в React). */
  trackById(_index: number, attempt: Attempt): number {
    return attempt.id;
  }
}
