import { API_BASE_URL } from '../config.js';

export class ApiError extends Error {
  constructor(message, { status = null, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
  }
}

export class ApiClient {
  #baseUrl;

  constructor(baseUrl = API_BASE_URL) {
    this.#baseUrl = baseUrl;
  }

  async #request(path, { method = 'GET', body, query } = {}) {
    const url = new URL(path, this.#baseUrl);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }

    let response;
    try {
      response = await fetch(url, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch (error) {
      throw new ApiError(
        `Не удалось связаться с сервером (${this.#baseUrl}). Проверьте, что он запущен.`,
        { cause: error }
      );
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw new ApiError(
        payload?.error ?? `Сервер вернул ошибку ${response.status}`,
        { status: response.status }
      );
    }
    return payload;
  }

  getCategories() {
    return this.#request('/categories');
  }

  createCategory({ name, type }) {
    return this.#request('/categories', { method: 'POST', body: { name, type } });
  }

  listTransactions({ categoryId, type, from, to } = {}) {
    return this.#request('/transactions', {
      query: { category_id: categoryId, type, from, to }
    });
  }

  createTransaction(data) {
    return this.#request('/transactions', { method: 'POST', body: data });
  }

  updateTransaction(id, data) {
    return this.#request(`/transactions/${encodeURIComponent(id)}`, { method: 'PUT', body: data });
  }

  deleteTransaction(id) {
    return this.#request(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
}
