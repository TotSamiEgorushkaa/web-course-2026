import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

class MemoryStorage {
    #items = new Map();

    get length() {
        return this.#items.size;
    }

    key(index) {
        return [...this.#items.keys()][index] ?? null;
    }

    getItem(key) {
        const name = String(key);
        return this.#items.has(name) ? this.#items.get(name) : null;
    }

    setItem(key, value) {
        this.#items.set(String(key), String(value));
    }

    removeItem(key) {
        this.#items.delete(String(key));
    }

    clear() {
        this.#items.clear();
    }
}

function isStorageUsable() {
    try {
        const storage = window.localStorage;
        return typeof storage?.getItem === 'function'
            && typeof storage.setItem === 'function'
            && typeof storage.clear === 'function';
    } catch {
        return false;
    }
}

if (!isStorageUsable()) {
    Object.defineProperty(window, 'localStorage', {
        value: new MemoryStorage(),
        configurable: true,
        writable: true
    });
    Object.defineProperty(globalThis, 'Storage', {
        value: MemoryStorage,
        configurable: true,
        writable: true
    });
}

afterEach(() => {
    cleanup();
    window.localStorage.clear();
});
