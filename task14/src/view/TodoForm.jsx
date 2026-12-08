import { memo, useState } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} TodoFormProps
 * @property {(title: string, completed: boolean) => void} onAdd  вызывается при добавлении задачи
 */

/**
 * Форма добавления: поле ввода, выбор типа задачи (выполненная / невыполненная), кнопка.
 *
 * Текст в поле хранится ЗДЕСЬ, а не в App. Поэтому набор текста перерисовывает
 * только эту форму, а список, фильтры и счётчики о нём даже не узнают.
 *
 * @param {TodoFormProps} props
 */
function TodoForm({ onAdd }) {
    logRender('TodoForm');

    const [title, setTitle] = useState('');
    const [type, setType] = useState('active'); // 'active' | 'completed'

    const isEmpty = title.trim() === '';

    const handleSubmit = (event) => {
        event.preventDefault();
        if (isEmpty) return;

        onAdd(title.trim(), type === 'completed');
        setTitle('');
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="todo-title">Текст задачи</label>
            <input
                id="todo-title"
                className="todo-form__input"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Что нужно сделать?"
                maxLength={200}
                autoComplete="off"
            />

            <label className="visually-hidden" htmlFor="todo-type">Тип задачи</label>
            <select
                id="todo-type"
                className="todo-form__select"
                value={type}
                onChange={(event) => setType(event.target.value)}
            >
                <option value="active">Невыполненная</option>
                <option value="completed">Выполненная</option>
            </select>

            <button className="btn btn--primary" type="submit" disabled={isEmpty}>
                Добавить
            </button>
        </form>
    );
}

export default memo(TodoForm);
