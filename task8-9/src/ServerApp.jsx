import { useState } from 'react';
import { useServerTodos } from './controller/useServerTodos.js';
import { DEFAULT_FILTER_ID, SERVER_FILTERS } from './model/filters.js';
import { DEFAULT_SORT_ID, SERVER_SORTS } from './model/sorts.js';
import TodoForm from './view/TodoForm.jsx';
import Filters from './view/Filters.jsx';
import SortSelect from './view/SortSelect.jsx';
import Stats from './view/Stats.jsx';
import TodoList from './view/TodoList.jsx';
import ServerStatus from './view/ServerStatus.jsx';
import ModeLink from './view/ModeLink.jsx';
import { logRender } from './utils/debug.js';

/**
 * Корневой компонент режима json-server (опциональный пункт 4 задания).
 *
 * Те же компоненты, что и в App, но данные приходят с сервера: выбранные фильтр
 * и сортировка превращаются в параметры запроса (см. model/filters.js, sorts.js),
 * то есть фильтрует и сортирует сервер, а не клиент.
 */
function ServerApp() {
    logRender('ServerApp');

    const [filterId, setFilterId] = useState(DEFAULT_FILTER_ID);
    const [sortId, setSortId] = useState(DEFAULT_SORT_ID);

    const {
        todos, stats, isLoading, errorMessage,
        addTodo, toggleTodo, renameTodo, deleteTodo, reload
    } = useServerTodos(filterId, sortId);

    let emptyMessage = '';
    if (!isLoading && !errorMessage) {
        emptyMessage = stats.total === 0
            ? 'Задач пока нет. Добавьте первую!'
            : 'Нет задач, подходящих под выбранный фильтр.';
    }

    return (
        <main className="app">
            <h1 className="app__title">Todo List · json-server</h1>

            <TodoForm onAdd={addTodo} />

            <div className="toolbar">
                <Filters filters={SERVER_FILTERS} activeFilterId={filterId} onChange={setFilterId} />
                <SortSelect sorts={SERVER_SORTS} activeSortId={sortId} onChange={setSortId} />
            </div>

            <Stats total={stats.total} active={stats.active} completed={stats.completed} />

            <ServerStatus isLoading={isLoading} errorMessage={errorMessage} onRetry={reload} />

            <TodoList
                todos={todos}
                emptyMessage={emptyMessage}
                onToggle={toggleTodo}
                onRename={renameTodo}
                onDelete={deleteTodo}
            />

            <ModeLink href="?">← Локальный режим (localStorage)</ModeLink>
        </main>
    );
}

export default ServerApp;
