import { useMemo, useState } from 'react';
import { useTodos } from './controller/useTodos.js';
import { useImportTodos } from './controller/useImportTodos.js';
import { DEFAULT_FILTER_ID, FILTERS } from './model/filters.js';
import { DEFAULT_SORT_ID, SORTS } from './model/sorts.js';
import { countStats, selectVisibleTodos } from './model/todos.js';
import TodoForm from './view/TodoForm.jsx';
import Filters from './view/Filters.jsx';
import SortSelect from './view/SortSelect.jsx';
import Stats from './view/Stats.jsx';
import TodoList from './view/TodoList.jsx';
import ImportPanel from './view/ImportPanel.jsx';
import ModeLink from './view/ModeLink.jsx';
import { logRender } from './utils/debug.js';

/**
 * Корневой компонент. Владеет состоянием (список задач, выбранные фильтр и
 * сортировка) и раздаёт данные и функции дочерним компонентам через props.
 */
function App() {
    logRender('App');

    const { todos, addTodo, toggleTodo, renameTodo, deleteTodo, importTodos } = useTodos();
    const [filterId, setFilterId] = useState(DEFAULT_FILTER_ID);
    const [sortId, setSortId] = useState(DEFAULT_SORT_ID);

    const { isLoading, errorMessage, importTodos: handleImport } = useImportTodos(importTodos);

    // Производные данные не хранятся в состоянии, а вычисляются из него.
    // useMemo пересчитывает их только при изменении входных данных.
    const visibleTodos = useMemo(
        () => selectVisibleTodos(todos, filterId, sortId),
        [todos, filterId, sortId]
    );
    const { total, active, completed } = useMemo(() => countStats(todos), [todos]);

    const emptyMessage = todos.length === 0
        ? 'Задач пока нет. Добавьте первую!'
        : 'Нет задач, подходящих под выбранный фильтр.';

    return (
        <main className="app">
            <h1 className="app__title">Todo List</h1>

            <TodoForm onAdd={addTodo} />

            <div className="toolbar">
                <Filters filters={FILTERS} activeFilterId={filterId} onChange={setFilterId} />
                <SortSelect sorts={SORTS} activeSortId={sortId} onChange={setSortId} />
            </div>

            <Stats total={total} active={active} completed={completed} />

            <TodoList
                todos={visibleTodos}
                emptyMessage={emptyMessage}
                onToggle={toggleTodo}
                onRename={renameTodo}
                onDelete={deleteTodo}
            />

            <ImportPanel isLoading={isLoading} errorMessage={errorMessage} onImport={handleImport} />

            <ModeLink href="?source=server">Режим json-server: сортировка и фильтрация на сервере →</ModeLink>
        </main>
    );
}

export default App;
