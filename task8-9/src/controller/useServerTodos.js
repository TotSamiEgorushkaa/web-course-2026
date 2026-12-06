import { useCallback, useEffect, useRef, useState } from 'react';
import { createTodosServer, ServerError } from '../model/serverApi.js';
import { getFilter } from '../model/filters.js';
import { getSort } from '../model/sorts.js';

const server = createTodosServer(import.meta.env?.VITE_JSON_SERVER_URL ?? 'http://localhost:3001');

/** @param {unknown} error */
function describeError(error) {
    return error instanceof ServerError ? error.message : 'Произошла непредвиденная ошибка.';
}

/**
 * Режим json-server: источник истины это сервер.
 *
 * Список читается fetch'ем внутри useEffect и перечитывается, когда меняются
 * фильтр или сортировка (они уходят на сервер параметрами запроса) либо после
 * успешного изменения данных. Устаревший запрос отменяется через AbortController:
 * ответ на прежний фильтр не может перезаписать ответ на новый.
 *
 * @param {string} filterId
 * @param {string} sortId
 */
export function useServerTodos(filterId, sortId) {
    const [todos, setTodos] = useState([]);
    const [stats, setStats] = useState({ total: 0, completed: 0, active: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState(null);
    const [revision, setRevision] = useState(0);

    const todosRef = useRef(todos);
    useEffect(() => {
        todosRef.current = todos;
    }, [todos]);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const filterQuery = getFilter(filterId).query ?? {};
        const sortQuery = getSort(sortId).query ?? {};

        async function load() {
            setIsLoading(true);
            try {
                const [list, total, completed] = await Promise.all([
                    server.list({ filterQuery, sortQuery, signal }),
                    server.count({ signal }),
                    server.count({ filterQuery: { completed: 'true' }, signal })
                ]);
                if (signal.aborted) return;
                setTodos(list);
                setStats({ total, completed, active: total - completed });
                setErrorMessage(null);
            } catch (error) {
                if (signal.aborted) return;
                setErrorMessage(describeError(error));
            }
            setIsLoading(false);
        }

        load();
        return () => controller.abort();
    }, [filterId, sortId, revision]);

    const reload = useCallback(() => {
        setRevision((value) => value + 1);
    }, []);

    const runMutation = useCallback(async (action) => {
        try {
            await action();
        } catch (error) {
            setErrorMessage(describeError(error));
            return;
        }
        setRevision((value) => value + 1);
    }, []);

    const addTodo = useCallback((title, completed = false) => (
        runMutation(() => server.create({ title, completed }))
    ), [runMutation]);

    const toggleTodo = useCallback((id) => (
        runMutation(async () => {
            const current = todosRef.current.find((todo) => todo.id === id);
            if (current) await server.update(id, { completed: !current.completed });
        })
    ), [runMutation]);

    const renameTodo = useCallback((id, title) => (
        runMutation(() => server.update(id, { title }))
    ), [runMutation]);

    const deleteTodo = useCallback((id) => (
        runMutation(() => server.remove(id))
    ), [runMutation]);

    return { todos, stats, isLoading, errorMessage, addTodo, toggleTodo, renameTodo, deleteTodo, reload };
}
