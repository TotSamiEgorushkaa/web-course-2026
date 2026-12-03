/**
 * Ошибка слоя доступа к данным. Сообщение предназначено для пользователя,
 * технические детали лежат в cause.
 */
export class ApiError extends Error {
    /**
     * @param {string} message
     * @param {{ cause?: unknown, status?: number }} [options]
     */
    constructor(message, { cause, status } = {}) {
        super(message, { cause });
        this.name = 'ApiError';
        this.status = status ?? null;
    }
}

/**
 * @typedef {Object} Post
 * @property {number} id
 * @property {number} userId
 * @property {string} title
 * @property {string} body
 */

/**
 * @typedef {Object} PostsPage
 * @property {Post[]} posts
 * @property {number|null} total  общее число постов, если сервер его сообщил
 */

/** Клиент JSONPlaceholder. Ничего не знает ни о DOM, ни о состоянии приложения. */
export class PostsApi {
    #baseUrl;
    #timeoutMs;

    /**
     * @param {string} baseUrl
     * @param {{ timeoutMs?: number }} [options]
     */
    constructor(baseUrl, { timeoutMs = 10_000 } = {}) {
        this.#baseUrl = baseUrl;
        this.#timeoutMs = timeoutMs;
    }

    /**
     * Загружает одну «страницу» постов.
     * @param {{ offset: number, limit: number }} range
     * @returns {Promise<PostsPage>}
     * @throws {ApiError}
     */
    async fetchPage({ offset, limit }) {
        const url = new URL(`${this.#baseUrl}/posts`);
        url.searchParams.set('_start', String(offset));
        url.searchParams.set('_limit', String(limit));

        try {
            const response = await fetch(url, { signal: this.#createSignal() });

            if (!response.ok) {
                throw new ApiError(
                    `Сервер вернул ошибку ${response.status}. Попробуйте позже.`,
                    { status: response.status }
                );
            }

            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new ApiError('Сервер вернул данные в неожиданном формате.');
            }

            return {
                posts: data.map(PostsApi.#toPost),
                total: PostsApi.#readTotal(response)
            };
        } catch (error) {
            throw PostsApi.#toApiError(error);
        }
    }

    #createSignal() {
        return typeof AbortSignal.timeout === 'function'
            ? AbortSignal.timeout(this.#timeoutMs)
            : undefined;
    }

    /** Приводит произвольный объект с сервера к известной форме Post. */
    static #toPost(raw) {
        return {
            id: Number(raw.id),
            userId: Number(raw.userId),
            title: String(raw.title ?? ''),
            body: String(raw.body ?? '')
        };
    }

    /** Заголовок X-Total-Count есть не всегда (зависит от CORS), поэтому он необязателен. */
    static #readTotal(response) {
        const raw = response.headers.get('X-Total-Count');
        if (raw === null) return null;
        const total = Number.parseInt(raw, 10);
        return Number.isFinite(total) ? total : null;
    }

    /** Превращает любое исключение в понятную пользователю ApiError. */
    static #toApiError(error) {
        if (error instanceof ApiError) return error;

        if (error?.name === 'TimeoutError') {
            return new ApiError('Сервер слишком долго не отвечает. Попробуйте ещё раз.', { cause: error });
        }
        if (error instanceof SyntaxError) {
            return new ApiError('Сервер вернул повреждённые данные.', { cause: error });
        }
        // fetch отклоняет промис с TypeError при сетевом сбое
        return new ApiError(
            'Не удалось связаться с сервером. Проверьте подключение к интернету.',
            { cause: error }
        );
    }
}
