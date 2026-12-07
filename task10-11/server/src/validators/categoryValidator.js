import { CATEGORY_TYPES, isPlainObject } from './common.js';

const MAX_NAME_LENGTH = 50;

export function validateCategoryBody(body) {
  if (!isPlainObject(body)) {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }

  const { name, type } = body;

  if (typeof name !== 'string' || name.trim() === '') {
    return { error: 'name должно быть непустой строкой' };
  }
  if (name.trim().length > MAX_NAME_LENGTH) {
    return { error: `name не должно быть длиннее ${MAX_NAME_LENGTH} символов` };
  }
  if (!CATEGORY_TYPES.includes(type)) {
    return { error: "type должен быть 'income' или 'expense'" };
  }

  return { value: { name: name.trim(), type } };
}
