import { memo } from 'react';
import TodoItem from './TodoItem.jsx';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {import('../model/todos.js').Todo} Todo
 *
 * @typedef {Object} TodoListProps
 * @property {readonly Todo[]} todos                       задачи, которые нужно показать (уже отфильтрованные и отсортированные)
 * @property {string} emptyMessage                         что написать, если список пуст
 * @property {(id: string | number) => void} onToggle               переключить выполнение
 * @property {(id: string | number, title: string) => void} onRename  переименовать
 * @property {(id: string | number) => void} onDelete               удалить
 */

/**
 * Список задач. Только отображает то, что ему передали.
 * key = id задачи (стабильный и уникальный), а не индекс в массиве:
 * при сортировке и удалении React правильно сопоставляет элементы.
 *
 * @param {TodoListProps} props
 */
function TodoList({ todos, emptyMessage, onToggle, onRename, onDelete }) {
    logRender('TodoList');

    if (todos.length === 0) {
        return <p className="empty">{emptyMessage}</p>;
    }

    return (
        <ul className="todo-list">
            {todos.map((todo) => (
                <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onRename={onRename}
                    onDelete={onDelete}
                />
            ))}
        </ul>
    );
}

export default memo(TodoList);
