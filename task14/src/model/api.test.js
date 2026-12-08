import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchRemoteTodos } from './api.js';

afterEach(() => {
    vi.unstubAllGlobals();
});

function stubFetch(response) {
    const mock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', mock);
    return mock;
}

describe('fetchRemoteTodos', () => {
    it('приводит ответ сервера к формату приложения', async () => {
        stubFetch({
            ok: true,
            json: async () => [
                { id: 1, title: 'первая', completed: false },
                { id: 2, title: 'вторая', completed: true }
            ]
        });

        const todos = await fetchRemoteTodos({ limit: 2 });

        expect(todos.map((item) => [item.id, item.title, item.completed])).toEqual([
            ['jsonplaceholder-1', 'первая', false],
            ['jsonplaceholder-2', 'вторая', true]
        ]);
        expect(todos[0].createdAt < todos[1].createdAt).toBe(true);
    });

    it('передаёт ограничение на число задач в адресе запроса', async () => {
        const mock = stubFetch({ ok: true, json: async () => [] });
        await fetchRemoteTodos({ limit: 3 });
        expect(mock.mock.calls[0][0]).toContain('_limit=3');
    });

    it('краевой случай: пустой ответ даёт пустой список', async () => {
        stubFetch({ ok: true, json: async () => [] });
        expect(await fetchRemoteTodos()).toEqual([]);
    });

    it('ответ с ошибкой сервера превращается в понятное сообщение', async () => {
        stubFetch({ ok: false, status: 503 });
        await expect(fetchRemoteTodos()).rejects.toThrow('503');
    });

    it('сетевой сбой превращается в понятное сообщение', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
        await expect(fetchRemoteTodos()).rejects.toThrow('Не удалось связаться с сервером');
    });

    it('некорректные данные: ответ не в виде массива отклоняется', async () => {
        stubFetch({ ok: true, json: async () => ({ todos: [] }) });
        await expect(fetchRemoteTodos()).rejects.toThrow('неожиданном формате');
    });
});
