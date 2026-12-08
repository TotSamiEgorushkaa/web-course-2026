import { countBullsCows, formatScore, generateSecret, validateGuess } from './bulls-cows';

describe('countBullsCows', () => {
  it('обычный случай: 1 бык, 2 коровы', () => {
    expect(countBullsCows('1234', '1352')).toEqual({ bulls: 1, cows: 2 });
  });
  it('полное совпадение: 4 быка', () => {
    expect(countBullsCows('5678', '5678')).toEqual({ bulls: 4, cows: 0 });
  });
  it('нет совпадений', () => {
    expect(countBullsCows('1234', '5678')).toEqual({ bulls: 0, cows: 0 });
  });
  it('все цифры на чужих местах: 4 коровы', () => {
    expect(countBullsCows('1234', '4321')).toEqual({ bulls: 0, cows: 4 });
  });
  it('ведущий ноль', () => {
    expect(countBullsCows('0123', '0132')).toEqual({ bulls: 2, cows: 2 });
  });
});

describe('validateGuess', () => {
  it('принимает корректный ввод', () => expect(validateGuess('0187')).toBeNull());
  it('отклоняет пустой ввод', () => expect(validateGuess('  ')).not.toBeNull());
  it('отклоняет буквы', () => expect(validateGuess('12a4')).not.toBeNull());
  it('отклоняет неверную длину', () => expect(validateGuess('123')).not.toBeNull());
  it('отклоняет повторы', () => expect(validateGuess('1123')).not.toBeNull());
});

describe('generateSecret', () => {
  it('4 неповторяющиеся цифры (100 прогонов)', () => {
    Array.from({ length: 100 }, () => generateSecret()).forEach((s) => {
      expect(s).toMatch(/^\d{4}$/);
      expect(new Set(s).size).toBe(4);
    });
  });
});

describe('formatScore', () => {
  it('склоняет слова', () => {
    expect(formatScore({ bulls: 1, cows: 2 })).toBe('1 бык, 2 коровы');
    expect(formatScore({ bulls: 0, cows: 0 })).toBe('0 быков, 0 коров');
  });
});
