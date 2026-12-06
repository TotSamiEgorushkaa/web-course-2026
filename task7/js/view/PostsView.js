function requireElement(root, selector) {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`В разметке нет элемента ${selector}`);
    return  (element);
}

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

    #observer = null;

    constructor(root, { scrollThresholdPx }) {
        this.#list = requireElement(root, '#postsList');
        this.#search =  (requireElement(root, '#searchInput'));
        this.#counter = requireElement(root, '#counter');
        this.#sentinel = requireElement(root, '#sentinel');
        this.#loader = requireElement(root, '#loader');
        this.#errorBox = requireElement(root, '#errorBox');
        this.#errorText = requireElement(root, '#errorText');
        this.#retryButton = requireElement(root, '#retryBtn');
        this.#endMessage = requireElement(root, '#endMessage');
        this.#emptyMessage = requireElement(root, '#emptyMessage');
        this.#template =  (requireElement(root, '#postTemplate'));
        this.#scrollThresholdPx = scrollThresholdPx;
    }

    bindSearch(handler) {
        this.#search.addEventListener('input', () => handler(this.#search.value));
    }

    bindRetry(handler) {
        this.#retryButton.addEventListener('click', handler);
    }

    bindReachEnd(handler) {
        this.#observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) handler();
            },
            { rootMargin: `0px 0px ${this.#scrollThresholdPx}px 0px` }
        );
        this.#observer.observe(this.#sentinel);
    }

    rearmSentinel() {
        if (!this.#observer) return;
        this.#observer.unobserve(this.#sentinel);
        this.#observer.observe(this.#sentinel);
    }

    renderPosts(posts) {
        this.#list.replaceChildren(this.#buildFragment(posts));
    }

    appendPosts(posts) {
        this.#list.append(this.#buildFragment(posts));
    }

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

    #buildFragment(posts) {
        const fragment = document.createDocumentFragment();
        for (const post of posts) fragment.append(this.#createCard(post));
        return fragment;
    }

    #createCard(post) {
        const card =  (this.#template.content.firstElementChild.cloneNode(true));
        card.dataset.postId = String(post.id);
        card.querySelector('.post-card__title').textContent = post.title;
        card.querySelector('.post-card__body').textContent = post.body;
        card.querySelector('.post-card__author').textContent = String(post.userId);
        card.querySelector('.post-card__id').textContent = String(post.id);
        return card;
    }
}