/** @typedef {import('../model/PostsApi.js').Post} Post */

/**
 * @typedef {Object} StatusViewModel
 * @property {boolean} isLoading
 * @property {string|null} errorMessage
 * @property {boolean} isEnd         данные кончились, при этом есть что показать
 * @property {boolean} isEmpty       данные кончились, а показывать нечего
 * @property {number} visibleCount
 * @property {number} loadedCount
 */

/**
 * Находит обязательный элемент или сразу падает с понятным сообщением,
 * вместо тихого `null` где-то в глубине кода.
 * @param {ParentNode} root
 * @param {string} selector
 * @returns {HTMLElement}
 */
function requireElement(root, selector) {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`В разметке нет элемента ${selector}`);
    return /** @type {HTMLElement} */ (element);
}

/**
 * «Пассивное» представление: умеет только рисовать и сообщать о действиях пользователя.
 * Никакой бизнес-логики и обращений к модели здесь нет.
 */
export class PostsView {
    #list;
    #search;
    #counter;
    #sentinel;
    #loader;
    #errorBox;
    #errorText;
    #retryButton;
    #endMessage;
    #emptyMessage;
    #template;
    #scrollThresholdPx;
    /** @type {IntersectionObserver|null} */
    #observer = null;

    /**
     * @param {Document} root
     * @param {{ scrollThresholdPx: number }} options
     */
    constructor(root, { scrollThresholdPx }) {
        this.#list = requireElement(root, '#postsList');
        this.#search = /** @type {HTMLInputElement} */ (requireElement(root, '#searchInput'));
        this.#counter = requireElement(root, '#counter');
        this.#sentinel = requireElement(root, '#sentinel');
        this.#loader = requireElement(root, '#loader');
        this.#errorBox = requireElement(root, '#errorBox');
        this.#errorText = requireElement(root, '#errorText');
        this.#retryButton = requireElement(root, '#retryBtn');
        this.#endMessage = requireElement(root, '#endMessage');
        this.#emptyMessage = requireElement(root, '#emptyMessage');
        this.#template = /** @type {HTMLTemplateElement} */ (requireElement(root, '#postTemplate'));
        this.#scrollThresholdPx = scrollThresholdPx;
    }

    // ---------- подписка на действия пользователя ----------

    /** @param {(query: string) => void} handler */
    bindSearch(handler) {
        this.#search.addEventListener('input', () => handler(this.#search.value));
    }

    /** @param {() => void} handler */
    bindRetry(handler) {
        this.#retryButton.addEventListener('click', handler);
    }

    /**
     * Вызывает handler, когда «страж» в конце списка оказывается
     * в пределах scrollThresholdPx от нижнего края окна.
     * @param {() => void} handler
     */
    bindReachEnd(handler) {
        this.#observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) handler();
            },
            { rootMargin: `0px 0px ${this.#scrollThresholdPx}px 0px` }
        );
        this.#observer.observe(this.#sentinel);
    }

    /**
     * IntersectionObserver сообщает только об *изменении* пересечения.
     * Если после дозагрузки «страж» всё ещё в зоне видимости (короткий список,
     * высокий экран, узкий фильтр), нового события не будет и лента «застрянет».
     * Перезапуск наблюдения заставляет браузер выдать актуальное состояние.
     */
    rearmSentinel() {
        if (!this.#observer) return;
        this.#observer.unobserve(this.#sentinel);
        this.#observer.observe(this.#sentinel);
    }

    // ---------- отрисовка ----------

    /**
     * Полная перерисовка списка (например, после смены фильтра).
     * @param {readonly Post[]} posts
     */
    renderPosts(posts) {
        this.#list.replaceChildren(this.#buildFragment(posts));
    }

    /**
     * Дорисовка новых карточек в конец, без пересоздания уже показанных.
     * @param {readonly Post[]} posts
     */
    appendPosts(posts) {
        this.#list.append(this.#buildFragment(posts));
    }

    /** @param {StatusViewModel} status */
    renderStatus({ isLoading, errorMessage, isEnd, isEmpty, visibleCount, loadedCount }) {
        this.#loader.hidden = !isLoading;

        this.#errorBox.hidden = errorMessage === null;
        if (errorMessage !== null) this.#errorText.textContent = errorMessage;

        this.#endMessage.hidden = !isEnd;
        this.#emptyMessage.hidden = !isEmpty;

        this.#counter.textContent = loadedCount > 0
            ? `Показано ${visibleCount} из ${loadedCount} загруженных`
            : '';
    }

    // ---------- внутреннее ----------

    /** @param {readonly Post[]} posts */
    #buildFragment(posts) {
        const fragment = document.createDocumentFragment();
        for (const post of posts) fragment.append(this.#createCard(post));
        return fragment;
    }

    /**
     * Карточка собирается из <template>; данные вставляются через textContent,
     * поэтому текст с сервера никогда не интерпретируется как HTML (защита от XSS).
     * @param {Post} post
     */
    #createCard(post) {
        const card = /** @type {HTMLElement} */ (this.#template.content.firstElementChild.cloneNode(true));
        card.dataset.postId = String(post.id);
        card.querySelector('.post-card__title').textContent = post.title;
        card.querySelector('.post-card__body').textContent = post.body;
        card.querySelector('.post-card__author').textContent = String(post.userId);
        card.querySelector('.post-card__id').textContent = String(post.id);
        return card;
    }
}
