import { getFilter } from './filters.js';
import { getSort } from './sorts.js';

/**
 * @typedef {Object} Todo
 * @property {string | number} id  уникальный идентификатор (используется как key в списке)
 * @property {string} title      текст задачи
 * @property {boolean} completed выполнена ли задача
 * @property {number} createdAt  момент добавления, мс с 1970 года (для сортировки по дате)
 */

/**
 * @typedef {Object} TodoStats
 * @property {number} total
 * @property {number} completed
 * @property {number} active
 */

/** @returns {string} */
export function createId() {
    return globalThis.crypto?.randomUUID?.()
        ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Создаёт новую задачу. Функция «нечистая» (время и случайный id),
 * поэтому её нельзя вызывать внутри функции-обновлятора setState.
 * @param {{ title: string, completed?: boolean }} data
 * @returns {Todo}
 */
export function createTodo({ title, completed = false }) {
    return {
        id: createId(),
        title: title.trim(),
        completed,
        createdAt: Date.now()
    };
}

/**
 * Сортировка, которая НЕ мутирует переданный массив:
 * `Array.prototype.sort` сортирует «на месте», поэтому сначала делаем копию.
 * @param {readonly Todo[]} todos
 * @param {(a: Todo, b: Todo) => number} compare
 * @returns {Todo[]}
 */
export function sortTodos(todos, compare) {
    return [...todos].sort(compare);
}

/**
 * Список, который видит пользователь: фильтр, затем сортировка.
 * Исходный массив не изменяется.
 * @param {readonly Todo[]} todos
 * @param {string} filterId
 * @param {string} sortId
 * @returns {Todo[]}
 */
export function selectVisibleTodos(todos, filterId, sortId) {
    const { predicate } = getFilter(filterId);
    const { compare } = getSort(sortId);
    return sortTodos(todos.filter(predicate), compare);
}

/**
 * @param {readonly Todo[]} todos
 * @returns {TodoStats}
 */
export function countStats(todos) {
    const completed = todos.filter((todo) => todo.completed).length;
    return {
        total: todos.length,
        completed,
        active: todos.length - completed
    };
}

/**
 * Добавляет к текущему списку только те задачи, которых в нём ещё нет
 * (повторный импорт не создаёт дубликатов).
 * @param {readonly Todo[]} current
 * @param {readonly Todo[]} incoming
 * @returns {Todo[]}
 */
export function mergeTodos(current, incoming) {
    const knownIds = new Set(current.map((todo) => todo.id));
    return [...current, ...incoming.filter((todo) => !knownIds.has(todo.id))];
}
