/**
 * @typedef {Object} SortDefinition
 * @property {string} id
 * @property {string} label                            подпись в выпадающем списке
 * @property {(a: import('./todos.js').Todo, b: import('./todos.js').Todo) => number} compare
 * @property {Record<string, string>} [query]  параметры запроса к json-server для серверного режима;
 *                                            сортировка без query в серверном режиме не показывается
 */

/**
 * Сравнение строк «по алфавиту» для русских и латинских букв сразу:
 * без учёта регистра, числа внутри строк сравниваются как числа ("2" < "10").
 */
const collator = new Intl.Collator(['ru', 'en'], { sensitivity: 'base', numeric: true });

/**
 * РЕЕСТР СОРТИРОВОК (аналог реестра фильтров).
 * Новая сортировка это один новый объект в этом массиве. Например:
 *
 *   { id: 'status', label: 'Сначала невыполненные', compare: (a, b) => a.completed - b.completed }
 *
 * Для режима json-server добавьте query, например: { _sort: 'completed', _order: 'asc' }.
 *
 * @type {ReadonlyArray<SortDefinition>}
 */
export const SORTS = Object.freeze([
    { id: 'created-asc', label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt, query: { _sort: 'createdAt', _order: 'asc' } },
    { id: 'created-desc', label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt, query: { _sort: 'createdAt', _order: 'desc' } },
    { id: 'title-asc', label: 'По алфавиту (А→Я / A→Z)', compare: (a, b) => collator.compare(a.title, b.title), query: { _sort: 'title', _order: 'asc' } },
    { id: 'title-desc', label: 'Против алфавита (Я→А / Z→A)', compare: (a, b) => collator.compare(b.title, a.title), query: { _sort: 'title', _order: 'desc' } }
]);

export const SERVER_SORTS = Object.freeze(SORTS.filter((sort) => sort.query !== undefined));

export const DEFAULT_SORT_ID = 'created-asc';

/**
 * @param {string} id
 * @returns {SortDefinition} найденная сортировка или сортировка по умолчанию
 */
export function getSort(id) {
    return SORTS.find((sort) => sort.id === id)
        ?? SORTS.find((sort) => sort.id === DEFAULT_SORT_ID);
}
