export const LoadStatus = Object.freeze({
    IDLE: 'idle',
    LOADING: 'loading',
    ERROR: 'error'
});

const normalize = (text) => text.trim().toLocaleLowerCase();

export class PostsModel {
    #posts = [];
    #knownIds = new Set();
    #query = '';
    #hasMore = true;
    #status = LoadStatus.IDLE;

    #error = null;

    get loadedCount() { return this.#posts.length; }
    get hasMore() { return this.#hasMore; }
    get status() { return this.#status; }
    get error() { return this.#error; }

    get canLoad() {
        return this.#hasMore && this.#status === LoadStatus.IDLE;
    }

    get visiblePosts() {
        return this.filter(this.#posts);
    }

    filter(posts) {
        return posts.filter((post) => post.title.toLocaleLowerCase().includes(this.#query));
    }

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

    commitPage({ posts, total }, pageSize) {
        const added = posts.filter((post) => !this.#knownIds.has(post.id));
        for (const post of added) this.#knownIds.add(post.id);
        this.#posts.push(...added);

        const reachedTotal = total !== null && this.#posts.length >= total;
        this.#hasMore = posts.length === pageSize && !reachedTotal;

        this.#status = LoadStatus.IDLE;
        this.#error = null;
        return added;
    }

    failLoad(message) {
        this.#status = LoadStatus.ERROR;
        this.#error = message;
    }

    clearError() {
        if (this.#status !== LoadStatus.ERROR) return;
        this.#status = LoadStatus.IDLE;
        this.#error = null;
    }
}