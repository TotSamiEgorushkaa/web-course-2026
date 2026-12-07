import { isValidIsoDate } from './dates.js';

const MAX_AMOUNT = 1_000_000_000_000;
const MAX_COMMENT_LENGTH = 200;
const MAX_CATEGORY_NAME_LENGTH = 50;
const TYPES = ['income', 'expense'];

export function validateTransactionForm({ amount, categoryId, date, comment }) {
  const rawAmount = String(amount ?? '').trim().replace(',', '.');
  if (rawAmount === '') return { error: 'Введите сумму' };

  const parsedAmount = Number(rawAmount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return { error: 'Сумма должна быть числом больше 0' };
  }
  if (parsedAmount > MAX_AMOUNT) {
    return { error: 'Сумма слишком большая' };
  }

  if (String(categoryId ?? '') === '') return { error: 'Выберите категорию' };
  const parsedCategoryId = Number(categoryId);
  if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
    return { error: 'Выберите категорию' };
  }

  if (!date) return { error: 'Укажите дату' };
  if (!isValidIsoDate(date)) return { error: 'Дата указана неверно' };

  const trimmedComment = String(comment ?? '').trim();
  if (trimmedComment.length > MAX_COMMENT_LENGTH) {
    return { error: `Комментарий не должен быть длиннее ${MAX_COMMENT_LENGTH} символов` };
  }

  return {
    value: {
      amount: parsedAmount,
      category_id: parsedCategoryId,
      date,
      comment: trimmedComment === '' ? null : trimmedComment
    }
  };
}

export function validateCategoryForm({ name, type }) {
  const trimmedName = String(name ?? '').trim();
  if (trimmedName === '') return { error: 'Введите название категории' };
  if (trimmedName.length > MAX_CATEGORY_NAME_LENGTH) {
    return { error: `Название не должно быть длиннее ${MAX_CATEGORY_NAME_LENGTH} символов` };
  }
  if (!TYPES.includes(type)) return { error: 'Выберите тип категории' };

  return { value: { name: trimmedName, type } };
}

export function validateFilterRange({ from, to }) {
  if (from && to && from > to) {
    return { error: 'Дата «с» не может быть позже даты «по»' };
  }
  return {};
}
