const STORAGE_KEY = 'todo-react:todos:v1';

/**
 * Проверка формы объекта: в localStorage мог оказаться мусор
 * (старая версия приложения, ручная правка и т. п.).
 * @param {unknown} value
 * @returns {value is import('./todos.js').Todo}
 */
function isTodo(value) {
    return typeof value === 'object' && value !== null
        && typeof value.id === 'string'
        && typeof value.title === 'string'
        && typeof value.completed === 'boolean'
        && Number.isFinite(value.createdAt);
}

/**
 * Читает задачи из localStorage. Любая проблема (нет доступа, битый JSON,
 * неожиданная структура) даёт пустой список, а не падение приложения.
 * @returns {import('./todos.js').Todo[]}
 */
export function loadTodos() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw === null) return [];

        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
    } catch (error) {
        console.warn('[todos] не удалось прочитать сохранённые задачи:', error);
        return [];
    }
}

/**
 * @param {readonly import('./todos.js').Todo[]} todos
 */
export function saveTodos(todos) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
        // Например, переполнено хранилище или включён приватный режим
        console.warn('[todos] не удалось сохранить задачи:', error);
    }
}
