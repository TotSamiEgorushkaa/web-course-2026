export class ApiError extends Error {
    constructor(message, { cause, status } = {}) {
        super(message, { cause });
        this.name = 'ApiError';
        this.status = status ?? null;
    }
}

export class PostsApi {
    #baseUrl;
    #timeoutMs;

    constructor(baseUrl, { timeoutMs = 10_000 } = {}) {
        this.#baseUrl = baseUrl;
        this.#timeoutMs = timeoutMs;
    }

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

    static #toPost(raw) {
        return {
            id: Number(raw.id),
            userId: Number(raw.userId),
            title: String(raw.title ?? ''),
            body: String(raw.body ?? '')
        };
    }

    static #readTotal(response) {
        const raw = response.headers.get('X-Total-Count');
        if (raw === null) return null;
        const total = Number.parseInt(raw, 10);
        return Number.isFinite(total) ? total : null;
    }

    static #toApiError(error) {
        if (error instanceof ApiError) return error;

        if (error?.name === 'TimeoutError') {
            return new ApiError('Сервер слишком долго не отвечает. Попробуйте ещё раз.', { cause: error });
        }
        if (error instanceof SyntaxError) {
            return new ApiError('Сервер вернул повреждённые данные.', { cause: error });
        }

        return new ApiError(
            'Не удалось связаться с сервером. Проверьте подключение к интернету.',
            { cause: error }
        );
    }
}