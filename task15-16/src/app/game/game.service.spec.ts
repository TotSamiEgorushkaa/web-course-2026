import { TestBed } from '@angular/core/testing';
import { GameService } from './game.service';

describe('GameService', () => {
  let service: GameService;

  beforeEach(() => {
    service = TestBed.inject(GameService);
    // random() === 0 всегда берёт первую цифру из оставшихся → загадано «0123»
    service.random = () => 0;
    service.newGame();
  });

  it('новая игра: история пуста, игра идёт', () => {
    expect(service.attemptsCount).toBe(0);
    expect(service.isOver).toBe(false);
    expect(service.answer).toBeNull();
  });

  it('некорректная попытка не засчитывается', () => {
    expect(service.makeGuess('1123')).not.toBeNull();
    expect(service.attemptsCount).toBe(0);
  });

  it('корректная попытка попадает в историю', () => {
    expect(service.makeGuess('0132')).toBeNull();
    expect(service.attempts[0]).toMatchObject({ guess: '0132', bulls: 2, cows: 2 });
  });

  it('угадано число → победа, ходы блокируются', () => {
    service.makeGuess('0123');
    expect(service.status).toBe('won');
    expect(service.answer).toBe('0123');
    expect(service.makeGuess('4567')).not.toBeNull();
    expect(service.attemptsCount).toBe(1);
  });

  it('сдаться → ответ виден; новая игра сбрасывает состояние', () => {
    service.makeGuess('4567');
    service.surrender();
    expect(service.status).toBe('surrendered');
    expect(service.answer).toBe('0123');
    service.newGame();
    expect(service.attemptsCount).toBe(0);
    expect(service.isOver).toBe(false);
  });
});
