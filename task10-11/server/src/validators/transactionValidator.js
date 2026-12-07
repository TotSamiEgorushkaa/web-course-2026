import { CATEGORY_TYPES, isPlainObject, isValidIsoDate, parsePositiveInteger } from './common.js';

const MAX_AMOUNT = 1_000_000_000_000;
const MAX_COMMENT_LENGTH = 200;

export function parseId(raw) {
  const id = parsePositiveInteger(raw);
  if (id === null) {
    return { error: 'id должен быть положительным целым числом' };
  }
  return { value: id };
}

export function validateTransactionBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }

  const { amount, category_id: categoryId, date, comment } = body;

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
    return { error: 'amount должен быть числом больше 0' };
  }
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
    return { error: 'category_id должен быть положительным целым числом' };
  }
  if (!isValidIsoDate(date)) {
    return { error: 'date должна быть корректной датой в формате ГГГГ-ММ-ДД' };
  }

  let normalizedComment = null;
  if (comment !== undefined && comment !== null) {
    if (typeof comment !== 'string') {
      return { error: 'comment должен быть строкой' };
    }
    const trimmed = comment.trim();
    if (trimmed.length > MAX_COMMENT_LENGTH) {
      return { error: `comment не должен быть длиннее ${MAX_COMMENT_LENGTH} символов` };
    }
    normalizedComment = trimmed === '' ? null : trimmed;
  }

  return { value: { amount, categoryId, date, comment: normalizedComment } };
}

function readParam(query, key) {
  const value = query[key];
  if (value === undefined || value === '') return { present: false };
  if (typeof value !== 'string') return { error: `Параметр ${key} указан неверно` };
  return { present: true, value };
}

export function parseTransactionFilters(query) {
  const source = isPlainObject(query) ? query : {};
  const filters = {};

  const categoryParam = readParam(source, 'category_id');
  if (categoryParam.error) return { error: categoryParam.error };
  if (categoryParam.present) {
    const categoryId = parsePositiveInteger(categoryParam.value);
    if (categoryId === null) return { error: 'category_id должен быть положительным целым числом' };
    filters.categoryId = categoryId;
  }

  const typeParam = readParam(source, 'type');
  if (typeParam.error) return { error: typeParam.error };
  if (typeParam.present) {
    if (!CATEGORY_TYPES.includes(typeParam.value)) {
      return { error: "type должен быть 'income' или 'expense'" };
    }
    filters.type = typeParam.value;
  }

  for (const key of ['from', 'to']) {
    const param = readParam(source, key);
    if (param.error) return { error: param.error };
    if (param.present) {
      if (!isValidIsoDate(param.value)) {
        return { error: `${key} должна быть датой в формате ГГГГ-ММ-ДД` };
      }
      filters[key] = param.value;
    }
  }

  if (filters.from !== undefined && filters.to !== undefined && filters.from > filters.to) {
    return { error: 'from не может быть позже to' };
  }

  return { filters };
}
