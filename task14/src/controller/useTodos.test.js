import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { loadTodos, saveTodos } from '../model/storage.js';
import { useTodos } from './useTodos.js';

const stored = { id: 'old', title: 'Сохранённая', completed: false, createdAt: 1700000000000 };

describe('useTodos', () => {
    it('начинает с пустого списка, если ничего не сохранено', () => {
        const { result } = renderHook(() => useTodos());
        expect(result.current.todos).toEqual([]);
    });

    it('восстанавливает сохранённые задачи при загрузке', () => {
        saveTodos([stored]);
        const { result } = renderHook(() => useTodos());
        expect(result.current.todos).toEqual([stored]);
    });

    it('addTodo добавляет задачу с учётом типа', () => {
        const { result } = renderHook(() => useTodos());
        act(() => {
            result.current.addTodo('Купить хлеб', false);
            result.current.addTodo('Сдать отчёт', true);
        });
        expect(result.current.todos.map((item) => [item.title, item.completed])).toEqual([
            ['Купить хлеб', false],
            ['Сдать отчёт', true]
        ]);
    });

    it('toggleTodo меняет только выбранную задачу, остальные объекты остаются прежними', () => {
        saveTodos([stored, { ...stored, id: 'other', title: 'Другая' }]);
        const { result } = renderHook(() => useTodos());
        const untouched = result.current.todos[1];

        act(() => result.current.toggleTodo('old'));

        expect(result.current.todos[0].completed).toBe(true);
        expect(result.current.todos[1]).toBe(untouched);
    });

    it('renameTodo меняет название, а то же самое название не создаёт новый список', () => {
        saveTodos([stored]);
        const { result } = renderHook(() => useTodos());

        act(() => result.current.renameTodo('old', 'Новое название'));
        expect(result.current.todos[0].title).toBe('Новое название');

        const snapshot = result.current.todos;
        act(() => result.current.renameTodo('old', 'Новое название'));
        expect(result.current.todos).toBe(snapshot);
    });

    it('deleteTodo удаляет задачу, а несуществующий id ничего не ломает', () => {
        saveTodos([stored]);
        const { result } = renderHook(() => useTodos());

        act(() => result.current.deleteTodo('нет такого'));
        expect(result.current.todos).toHaveLength(1);

        act(() => result.current.deleteTodo('old'));
        expect(result.current.todos).toEqual([]);
    });

    it('каждое изменение списка сохраняется в localStorage', () => {
        const { result } = renderHook(() => useTodos());
        act(() => result.current.addTodo('Купить хлеб', false));
        expect(loadTodos()).toHaveLength(1);
        expect(loadTodos()[0].title).toBe('Купить хлеб');

        act(() => result.current.deleteTodo(result.current.todos[0].id));
        expect(loadTodos()).toEqual([]);
    });

    it('importTodos не создаёт дубликатов', () => {
        const { result } = renderHook(() => useTodos());
        const remote = [{ id: 'r1', title: 'Удалённая', completed: false, createdAt: 1 }];
        act(() => result.current.importTodos(remote));
        act(() => result.current.importTodos(remote));
        expect(result.current.todos).toHaveLength(1);
    });
});
