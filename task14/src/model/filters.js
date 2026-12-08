/**
 * @typedef {Object} FilterDefinition
 * @property {string} id                              уникальный id фильтра
 * @property {string} label                           подпись на кнопке
 * @property {(todo: import('./todos.js').Todo) => boolean} predicate  оставлять ли задачу в списке
 * @property {Record<string, string>} [query]         параметры запроса к json-server для серверного режима;
 *                                                    фильтр без query в серверном режиме не показывается
 */

/**
 * РЕЕСТР ФИЛЬТРОВ.
 *
 * Единственное место, где перечислены фильтры. Компонент <Filters> просто
 * рисует кнопки по этому массиву, а селектор использует predicate.
 * Чтобы добавить новый фильтр, достаточно дописать сюда один объект,
 * остальной код менять не нужно. Например:
 *
 *   { id: 'long', label: 'Длинные', predicate: (todo) => todo.title.length > 30 }
 *
 * Чтобы фильтр работал и в режиме json-server, добавьте query, например:
 *
 *   { id: 'urgent', label: 'Срочные', predicate: (todo) => /срочно/i.test(todo.title), query: { title_like: 'срочно' } }
 *
 * @type {ReadonlyArray<FilterDefinition>}
 */
export const FILTERS = Object.freeze([
    { id: 'all', label: 'Все', predicate: () => true, query: {} },
    { id: 'active', label: 'Невыполненные', predicate: (todo) => !todo.completed, query: { completed: 'false' } },
    { id: 'completed', label: 'Выполненные', predicate: (todo) => todo.completed, query: { completed: 'true' } }
]);

export const SERVER_FILTERS = Object.freeze(FILTERS.filter((filter) => filter.query !== undefined));

export const DEFAULT_FILTER_ID = 'all';

/**
 * @param {string} id
 * @returns {FilterDefinition} найденный фильтр или фильтр по умолчанию
 */
export function getFilter(id) {
    return FILTERS.find((filter) => filter.id === id)
        ?? FILTERS.find((filter) => filter.id === DEFAULT_FILTER_ID);
}
