import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTodos, saveTodos } from './storage.js';

const KEY = 'todo-react:todos:v1';
const valid = { id: 'a', title: 'Купить хлеб', completed: false, createdAt: 1700000000000 };

beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('хранилище задач (localStorage)', () => {
    it('сохранённые задачи восстанавливаются без изменений', () => {
        saveTodos([valid]);
        expect(loadTodos()).toEqual([valid]);
    });

    it('краевой случай: если ничего не сохранено, возвращается пустой список', () => {
        expect(loadTodos()).toEqual([]);
    });

    it('некорректные данные: повреждённый JSON даёт пустой список и предупреждение', () => {
        window.localStorage.setItem(KEY, '{это не json');
        expect(loadTodos()).toEqual([]);
        expect(console.warn).toHaveBeenCalled();
    });

    it('некорректные данные: не массив даёт пустой список', () => {
        window.localStorage.setItem(KEY, JSON.stringify({ todos: [valid] }));
        expect(loadTodos()).toEqual([]);
    });

    it('некорректные данные: записи неверной формы отбрасываются', () => {
        const broken = [valid, { id: 1 }, null, 'строка', { ...valid, completed: 'да' }, { ...valid, createdAt: 'вчера' }];
        window.localStorage.setItem(KEY, JSON.stringify(broken));
        expect(loadTodos()).toEqual([valid]);
    });

    it('ошибка записи (например, переполнено хранилище) не роняет приложение', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('quota');
        });
        expect(() => saveTodos([valid])).not.toThrow();
        expect(console.warn).toHaveBeenCalled();
    });
});
