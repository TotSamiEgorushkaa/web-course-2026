/**
 * «Чистая» логика игры «Быки и коровы» — без Angular, без DOM.
 * Эти функции ничего не знают об интерфейсе, поэтому их легко тестировать
 * и переиспользовать (в ЛР №4 это был слой Model).
 */

/** Длина загадываемого числа. */
export const DIGITS_COUNT = 4;

/** Результат сравнения попытки с загаданным числом. */
export interface Score {
  bulls: number; // цифра есть и стоит на своём месте
  cows: number;  // цифра есть, но стоит на другом месте
}

/**
 * Генерирует строку из DIGITS_COUNT неповторяющихся цифр (0–9).
 * Ведущий ноль допустим: «0123» — корректное загаданное число.
 * @param random источник случайности (подменяется в тестах)
 */
export function generateSecret(random: () => number = Math.random): string {
  const pool = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  // Каждый раз вынимаем из «мешка» случайную цифру — повторы невозможны.
  return Array.from({ length: DIGITS_COUNT }, () => {
    const index = Math.floor(random() * pool.length);
    return pool.splice(index, 1)[0];
  }).join('');
}

/**
 * Проверяет ввод игрока.
 * @returns текст ошибки или null, если ввод корректен
 */
export function validateGuess(input: string): string | null {
  const value = input.trim();
  if (value === '') {
    return 'Введите число.';
  }
  if (!/^\d+$/.test(value)) {
    return 'Можно вводить только цифры.';
  }
  if (value.length !== DIGITS_COUNT) {
    return `Нужно ровно ${DIGITS_COUNT} цифры.`;
  }
  if (new Set(value).size !== value.length) {
    return 'Цифры не должны повторяться.';
  }
  return null;
}

/**
 * Считает быков и коров.
 * Быки — совпадение цифры и позиции; коровы — общие цифры минус быки.
 */
export function countBullsCows(secret: string, guess: string): Score {
  const secretDigits = secret.split('');
  const guessDigits = guess.split('');

  const bulls = guessDigits.filter((d, i) => d === secretDigits[i]).length;
  const common = guessDigits.filter((d) => secretDigits.includes(d)).length;

  return { bulls, cows: common - bulls };
}

/** Русское склонение: 1 бык, 2 быка, 5 быков. */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** «1 бык, 2 коровы» */
export function formatScore({ bulls, cows }: Score): string {
  return `${bulls} ${plural(bulls, 'бык', 'быка', 'быков')}, ` +
         `${cows} ${plural(cows, 'корова', 'коровы', 'коров')}`;
}
