export class ServerError extends Error {
    /**
     * @param {string} message
     * @param {{ cause?: unknown, status?: number }} [options]
     */
    constructor(message, { cause, status } = {}) {
        super(message, { cause });
        this.name = 'ServerError';
        this.status = status ?? null;
    }
}

/**
 * @param {any} raw
 * @returns {import('./todos.js').Todo}
 */
function normalizeTodo(raw) {
    return {
        id: raw.id,
        title: String(raw.title ?? ''),
        completed: Boolean(raw.completed),
        createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : 0
    };
}

/**
 * Клиент json-server. Сортировка и фильтрация выполняются на сервере:
 * клиент лишь передаёт параметры запроса (_sort, _order, completed=...).
 *
 * @param {string} baseUrl
 */
export function createTodosServer(baseUrl) {
    async function request(path, { method = 'GET', body, query = {}, signal } = {}) {
        const url = new URL(`${baseUrl}${path}`);
        for (const [key, value] of Object.entries(query)) {
            url.searchParams.set(key, String(value));
        }

        let response;
        try {
            response = await fetch(url, {
                method,
                signal,
                headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
                body: body === undefined ? undefined : JSON.stringify(body)
            });
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            throw new ServerError(
                'Не удалось связаться с json-server. Запущен ли он (npm run server)?',
                { cause: error }
            );
        }

        if (!response.ok) {
            throw new ServerError(`json-server вернул ошибку ${response.status}.`, { status: response.status });
        }
        return response;
    }

    async function readJson(response) {
        try {
            return await response.json();
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            throw new ServerError('json-server вернул повреждённые данные.', { cause: error });
        }
    }

    return {
        /**
         * @param {{ filterQuery?: Record<string, string>, sortQuery?: Record<string, string>, signal?: AbortSignal }} [options]
         * @returns {Promise<import('./todos.js').Todo[]>}
         */
        async list({ filterQuery = {}, sortQuery = {}, signal } = {}) {
            const response = await request('/todos', { query: { ...filterQuery, ...sortQuery }, signal });
            const data = await readJson(response);
            if (!Array.isArray(data)) {
                throw new ServerError('json-server вернул данные в неожиданном формате.');
            }
            return data.map(normalizeTodo);
        },

        /**
         * Число задач, подходящих под фильтр. Берётся из заголовка X-Total-Count,
         * который json-server добавляет, когда в запросе есть _limit.
         *
         * @param {{ filterQuery?: Record<string, string>, signal?: AbortSignal }} [options]
         * @returns {Promise<number>}
         */
        async count({ filterQuery = {}, signal } = {}) {
            const response = await request('/todos', { query: { ...filterQuery, _limit: 1 }, signal });
            const total = Number.parseInt(response.headers.get('X-Total-Count') ?? '', 10);
            if (!Number.isFinite(total)) {
                throw new ServerError('json-server не сообщил общее число задач.');
            }
            return total;
        },

        /** @param {{ title: string, completed: boolean }} data */
        async create({ title, completed }) {
            const response = await request('/todos', {
                method: 'POST',
                body: { title, completed, createdAt: Date.now() }
            });
            return normalizeTodo(await readJson(response));
        },

        /**
         * @param {string | number} id
         * @param {Partial<Pick<import('./todos.js').Todo, 'title' | 'completed'>>} patch
         */
        async update(id, patch) {
            const response = await request(`/todos/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch });
            return normalizeTodo(await readJson(response));
        },

        /** @param {string | number} id */
        async remove(id) {
            await request(`/todos/${encodeURIComponent(id)}`, { method: 'DELETE' });
        }
    };
}
