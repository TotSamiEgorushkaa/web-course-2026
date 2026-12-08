import { Injectable } from '@angular/core';
import { DIGITS_COUNT, Score, countBullsCows, generateSecret, validateGuess } from './bulls-cows';

/** Одна попытка игрока — элемент истории. */
export interface Attempt extends Score {
  id: number;
  guess: string;
}

export type GameStatus = 'playing' | 'won' | 'surrendered';

/**
 * Сервис хранит состояние игры и правила её изменения.
 *
 * providedIn: 'root' — Angular создаёт ОДИН экземпляр сервиса на всё приложение
 * и сам передаёт его в конструктор любого компонента, который его попросит (DI).
 * В React то же самое мы бы держали в useState родительского компонента
 * и прокидывали вниз через props.
 */
@Injectable({ providedIn: 'root' })
export class GameService {
  private secret = '';
  private nextId = 1;
  private _attempts: Attempt[] = [];
  private _status: GameStatus = 'playing';

  /** Источник случайности можно подменить в тестах. */
  random: () => number = Math.random;

  constructor() {
    this.newGame();
  }

  /** История попыток (только для чтения снаружи). */
  get attempts(): readonly Attempt[] {
    return this._attempts;
  }

  get status(): GameStatus {
    return this._status;
  }

  get isOver(): boolean {
    return this._status !== 'playing';
  }

  get attemptsCount(): number {
    return this._attempts.length;
  }

  /** Загаданное число показываем только после окончания игры. */
  get answer(): string | null {
    return this.isOver ? this.secret : null;
  }

  readonly digitsCount = DIGITS_COUNT;

  /** Начать новую игру: новое число, пустая история. */
  newGame(): void {
    this.secret = generateSecret(this.random);
    this._attempts = [];
    this._status = 'playing';
    this.nextId = 1;
  }

  /**
   * Сделать ход.
   * @returns текст ошибки, если ход не засчитан, иначе null
   */
  makeGuess(rawInput: string): string | null {
    if (this.isOver) {
      return 'Игра окончена — начните новую.';
    }
    const error = validateGuess(rawInput);
    if (error) {
      return error;
    }

    const guess = rawInput.trim();
    const score = countBullsCows(this.secret, guess);
    // Новый массив, а не push — так же, как setState в React.
    this._attempts = [...this._attempts, { id: this.nextId++, guess, ...score }];

    if (score.bulls === DIGITS_COUNT) {
      this._status = 'won';
    }
    return null;
  }

  /** Сдаться — игра заканчивается, ответ становится виден. */
  surrender(): void {
    if (!this.isOver) {
      this._status = 'surrendered';
    }
  }
}
