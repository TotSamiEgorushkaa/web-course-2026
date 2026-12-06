import { ApiError } from '../model/PostsApi.js';
import { debounce } from '../utils/debounce.js';

export class PostsController {
    #model;
    #api;
    #view;
    #pageSize;
    #search;

    constructor({ model, api, view, pageSize, search }) {
        this.#model = model;
        this.#api = api;
        this.#view = view;
        this.#pageSize = pageSize;
        this.#search = search;
    }

    init() {
        this.#view.bindSearch(debounce(
            (query) => this.#onSearch(query),
            (query) => this.#searchDelayFor(query)
        ));
        this.#view.bindRetry(() => this.#onRetry());
        this.#view.bindReachEnd(() => this.loadMore());

        this.#syncStatus();
        this.loadMore();
    }

    async loadMore() {
        if (!this.#model.canLoad) return;

        this.#model.beginLoad();
        this.#syncStatus();

        try {
            const page = await this.#api.fetchPage({
                offset: this.#model.loadedCount,
                limit: this.#pageSize
            });
            const added = this.#model.commitPage(page, this.#pageSize);

            this.#view.appendPosts(this.#model.filter(added));
        } catch (error) {
            const message = error instanceof ApiError
                ? error.message
                : 'Произошла непредвиденная ошибка.';
            this.#model.failLoad(message);
            console.error('[posts] не удалось загрузить посты:', error);
        }

        this.#syncStatus();
        this.#view.rearmSentinel();
    }

    #searchDelayFor(query) {
        const { shortQueryMaxLength, shortQueryDebounceMs, longQueryDebounceMs } = this.#search;
        return query.trim().length <= shortQueryMaxLength ? shortQueryDebounceMs : longQueryDebounceMs;
    }

    #onSearch(query) {
        if (!this.#model.setQuery(query)) return;

        this.#view.renderPosts(this.#model.visiblePosts);
        this.#syncStatus();

        this.#view.rearmSentinel();
    }

    #onRetry() {
        this.#model.clearError();
        this.loadMore();
    }

    #syncStatus() {
        const model = this.#model;
        const visibleCount = model.visiblePosts.length;
        const exhausted = !model.hasMore;

        this.#view.renderStatus({
            isLoading: model.status === 'loading',
            errorMessage: model.error,
            isEnd: exhausted && visibleCount > 0,
            isEmpty: exhausted && visibleCount === 0,
            visibleCount,
            loadedCount: model.loadedCount
        });
    }
}