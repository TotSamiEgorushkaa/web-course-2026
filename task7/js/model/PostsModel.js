/** @typedef {import('./PostsApi.js').Post} Post */
/** @typedef {import('./PostsApi.js').PostsPage} PostsPage */

/** Состояния загрузки (конечный автомат: idle → loading → idle | error). */
export const LoadStatus = Object.freeze({
    IDLE: 'idle',
    LOADING: 'loading',
    ERROR: 'error'
});

const normalize = (text) => text.trim().toLocaleLowerCase();

/**
 * Модель ленты. Единственный источник истины:
 * все загруженные посты хранятся в одном массиве, а фильтрация
 * вычисляется поверх него и никогда не обращается к серверу.
 *
 * Модель не знает ни о DOM, ни о fetch.
 */
export class PostsModel {
    /** @type {Post[]} */
    #posts = [];
    #knownIds = new Set();
    #query = '';
    #hasMore = true;
    #status = LoadStatus.IDLE;
    /** @type {string|null} */
    #error = null;

    get loadedCount() { return this.#posts.length; }
    get hasMore() { return this.#hasMore; }
    get status() { return this.#status; }
    get error() { return this.#error; }

    /** Можно ли сейчас запускать загрузку: есть что грузить и нет активного запроса/ошибки. */
    get canLoad() {
        return this.#hasMore && this.#status === LoadStatus.IDLE;
    }

    /** Посты, удовлетворяющие текущему фильтру. */
    get visiblePosts() {
        return this.filter(this.#posts);
    }

    /**
     * Фильтр по подстроке в title без учёта регистра.
     * Пустой запрос подходит всем постам.
     * @param {readonly Post[]} posts
     * @returns {Post[]}
     */
    filter(posts) {
        return posts.filter((post) => post.title.toLocaleLowerCase().includes(this.#query));
    }

    /**
     * @param {string} rawQuery
     * @returns {boolean} изменился ли (нормализованный) запрос
     */
    setQuery(rawQuery) {
        const next = normalize(rawQuery);
        if (next === this.#query) return false;
        this.#query = next;
        return true;
    }

    beginLoad() {
        if (!this.canLoad) {
            throw new Error('Загрузка сейчас недоступна');
        }
        this.#status = LoadStatus.LOADING;
    }

    /**
     * Фиксирует успешно загруженную порцию.
     * @param {PostsPage} page
     * @param {number} pageSize
     * @returns {Post[]} реально добавленные посты (без дубликатов)
     */
    commitPage({ posts, total }, pageSize) {
        const added = posts.filter((post) => !this.#knownIds.has(post.id));
        for (const post of added) this.#knownIds.add(post.id);
        this.#posts.push(...added);

        // Неполная порция означает конец данных; если сервер сообщил total — сверяемся и с ним,
        // чтобы не делать лишний пустой запрос после последней полной порции.
        const reachedTotal = total !== null && this.#posts.length >= total;
        this.#hasMore = posts.length === pageSize && !reachedTotal;

        this.#status = LoadStatus.IDLE;
        this.#error = null;
        return added;
    }

    /** @param {string} message */
    failLoad(message) {
        this.#status = LoadStatus.ERROR;
        this.#error = message;
    }

    /** Сбрасывает ошибку, чтобы можно было повторить запрос. */
    clearError() {
        if (this.#status !== LoadStatus.ERROR) return;
        this.#status = LoadStatus.IDLE;
        this.#error = null;
    }
}
