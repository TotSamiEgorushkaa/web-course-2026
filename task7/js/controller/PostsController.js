import { ApiError } from '../model/PostsApi.js';
import { debounce } from '../utils/debounce.js';

/**
 * Контроллер связывает модель, API и представление.
 * Здесь живёт весь «сценарий»: когда грузить, что и когда перерисовывать.
 */
export class PostsController {
    #model;
    #api;
    #view;
    #pageSize;
    #searchDebounceMs;

    /**
     * @param {{
     *   model: import('../model/PostsModel.js').PostsModel,
     *   api: import('../model/PostsApi.js').PostsApi,
     *   view: import('../view/PostsView.js').PostsView,
     *   pageSize: number,
     *   searchDebounceMs: number
     * }} deps
     */
    constructor({ model, api, view, pageSize, searchDebounceMs }) {
        this.#model = model;
        this.#api = api;
        this.#view = view;
        this.#pageSize = pageSize;
        this.#searchDebounceMs = searchDebounceMs;
    }

    init() {
        this.#view.bindSearch(debounce((query) => this.#onSearch(query), this.#searchDebounceMs));
        this.#view.bindRetry(() => this.#onRetry());
        this.#view.bindReachEnd(() => this.loadMore());

        this.#syncStatus();
        this.loadMore(); // первая порция при загрузке страницы
    }

    /**
     * Подгружает следующую порцию постов.
     * Повторные вызовы во время загрузки или после ошибки безопасно игнорируются —
     * это исключает параллельные запросы и бесконечные повторы при сбое сети.
     */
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
            // Фильтр применяется к новой порции в момент её прихода,
            // поэтому смена запроса во время загрузки ничего не ломает.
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

    #onSearch(query) {
        if (!this.#model.setQuery(query)) return;

        this.#view.renderPosts(this.#model.visiblePosts);
        this.#syncStatus();
        // После фильтрации список мог стать коротким — возможно, нужно догрузить данные.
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
