import { memo, useState } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {import('../model/todos.js').Todo} Todo
 *
 * @typedef {Object} TodoItemProps
 * @property {Todo} todo                                   сама задача
 * @property {(id: string | number) => void} onToggle               переключить выполнение (функция из App)
 * @property {(id: string | number, title: string) => void} onRename  переименовать (функция из App)
 * @property {(id: string | number) => void} onDelete               удалить (функция из App)
 */

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

/**
 * Одна задача.
 *
 * Данные приходят из props. В собственном состоянии хранится только то,
 * что нужно ЛОКАЛЬНО этому элементу и больше никому: режим редактирования
 * и черновик нового текста. Приложению незачем знать, что пользователь
 * сейчас что-то печатает в одной из карточек.
 *
 * Обёрнут в memo: при изменении одной задачи перерисовывается только она.
 *
 * @param {TodoItemProps} props
 */
function TodoItem({ todo, onToggle, onRename, onDelete }) {
    logRender(`TodoItem "${todo.title}"`);

    const { id, title, completed, createdAt } = todo;

    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(title);

    const startEditing = () => {
        setDraft(title);
        setIsEditing(true);
    };

    const cancelEditing = () => setIsEditing(false);

    const saveEditing = (event) => {
        event.preventDefault();
        const next = draft.trim();
        if (next === '') return; // пустое название не сохраняем
        if (next !== title) onRename(id, next);
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <li className="todo-item todo-item--editing">
                <form className="todo-item__edit" onSubmit={saveEditing}>
                    <input
                        className="todo-item__input"
                        type="text"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') cancelEditing();
                        }}
                        maxLength={200}
                        aria-label="Новое название задачи"
                        autoFocus
                    />
                    <button className="btn btn--primary" type="submit" disabled={draft.trim() === ''}>
                        Сохранить
                    </button>
                    <button className="btn" type="button" onClick={cancelEditing}>
                        Отмена
                    </button>
                </form>
            </li>
        );
    }

    return (
        <li className={`todo-item${completed ? ' todo-item--done' : ''}`}>
            <label className="todo-item__label">
                <input
                    type="checkbox"
                    checked={completed}
                    onChange={() => onToggle(id)}
                />
                <span className="todo-item__title">{title}</span>
            </label>

            <time className="todo-item__date" dateTime={new Date(createdAt).toISOString()}>
                {dateFormatter.format(createdAt)}
            </time>

            <button
                className="icon-btn"
                type="button"
                onClick={startEditing}
                aria-label={`Редактировать задачу «${title}»`}
                title="Редактировать"
            >
                ✎
            </button>
            <button
                className="icon-btn icon-btn--danger"
                type="button"
                onClick={() => onDelete(id)}
                aria-label={`Удалить задачу «${title}»`}
                title="Удалить"
            >
                ✕
            </button>
        </li>
    );
}

export default memo(TodoItem);
