import { useCallback, useEffect, useState } from 'react';
import { createTodo, mergeTodos } from '../model/todos.js';
import { loadTodos, saveTodos } from '../model/storage.js';

/**
 * Состояние списка задач и все операции над ним.
 *
 * Хук вызывается в <App>, поэтому физически состояние живёт в App, а вниз
 * по дереву уходят только данные и функции (через props).
 *
 * Все функции обёрнуты в useCallback с ПУСТЫМ списком зависимостей:
 * они используют функциональную форму setTodos(prev => ...), а значит не
 * замыкают актуальный список и остаются теми же самыми между рендерами.
 * Благодаря этому React.memo у дочерних компонентов не сбрасывается.
 */
export function useTodos() {
    // Ленивая инициализация: функция выполнится один раз, при первом рендере.
    // Это и есть «восстановление при загрузке приложения».
    const [todos, setTodos] = useState(loadTodos);

    // Эффект синхронизирует React-состояние с внешней системой (localStorage).
    // Срабатывает после каждого изменения списка.
    useEffect(() => {
        saveTodos(todos);
    }, [todos]);

    const addTodo = useCallback((title, completed = false) => {
        // Задача создаётся ВНЕ обновлятора: он должен быть чистой функцией
        // (в StrictMode React вызывает его дважды).
        const todo = createTodo({ title, completed });
        setTodos((prev) => [...prev, todo]);
    }, []);

    const toggleTodo = useCallback((id) => {
        // Для остальных задач возвращаем ТЕ ЖЕ объекты, поэтому их
        // memo-компоненты увидят прежние props и не перерисуются.
        setTodos((prev) => prev.map((todo) => (
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )));
    }, []);

    const renameTodo = useCallback((id, title) => {
        setTodos((prev) => {
            const target = prev.find((todo) => todo.id === id);
            if (!target || target.title === title) return prev; // ничего не изменилось
            return prev.map((todo) => (todo.id === id ? { ...todo, title } : todo));
        });
    }, []);

    const deleteTodo = useCallback((id) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
    }, []);

    const importTodos = useCallback((incoming) => {
        setTodos((prev) => mergeTodos(prev, incoming));
    }, []);

    return { todos, addTodo, toggleTodo, renameTodo, deleteTodo, importTodos };
}
