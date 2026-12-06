import { useCallback, useState } from 'react';
import { fetchRemoteTodos } from '../model/api.js';

/**
 * Загрузка задач с сервера по нажатию кнопки.
 *
 * Запрос выполняется в обработчике события, а не в useEffect:
 * эффект нужен для синхронизации с внешним миром, а «пользователь нажал
 * кнопку» это событие, и реакция на него должна жить в обработчике.
 *
 * @param {(todos: import('../model/todos.js').Todo[]) => void} onLoaded
 */
export function useImportTodos(onLoaded) {
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);

    const importTodos = useCallback(async () => {
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const todos = await fetchRemoteTodos();
            onLoaded(todos);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Неизвестная ошибка.');
        } finally {
            setIsLoading(false);
        }
    }, [onLoaded]);

    return { isLoading, errorMessage, importTodos };
}
