/**
 * Отладочный журнал перерисовок для проверки мемоизации.
 *
 * Включается только в режиме разработки и только если в адресе есть ?debug=renders:
 *   http://localhost:5173/?debug=renders
 * Тогда каждая отрисовка компонента пишет строку в консоль браузера.
 */
const enabled = import.meta.env.DEV
    && new URLSearchParams(window.location.search).get('debug') === 'renders';

/** @param {string} label */
export function logRender(label) {
    if (enabled) console.log(`[render] ${label}`);
}
