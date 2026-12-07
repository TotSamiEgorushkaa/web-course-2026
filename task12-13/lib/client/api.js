export class ApiError extends Error {
  constructor(message, { status = null, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, query } = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const queryString = params.toString();
  const url = queryString ? `${path}?${queryString}` : path;

  let response;
  try {
    response = await fetch(url, {
      method,
      cache: 'no-store',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch (error) {
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение к интернету.', {
      cause: error
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(payload?.error ?? `Сервер вернул ошибку ${response.status}`, {
      status: response.status
    });
  }
  return payload;
}

export function getCategories() {
  return request('/api/categories');
}

export function createCategory({ name, type }) {
  return request('/api/categories', { method: 'POST', body: { name, type } });
}

export function listTransactions({ categoryId, type, from, to } = {}) {
  return request('/api/transactions', {
    query: { category_id: categoryId, type, from, to }
  });
}

export function getTransaction(id) {
  return request(`/api/transactions/${encodeURIComponent(id)}`);
}

export function createTransaction(data) {
  return request('/api/transactions', { method: 'POST', body: data });
}

export function updateTransaction(id, data) {
  return request(`/api/transactions/${encodeURIComponent(id)}`, { method: 'PUT', body: data });
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
