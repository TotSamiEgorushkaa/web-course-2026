/**
 * Все «магические числа» приложения в одном месте.
 * Object.freeze защищает конфигурацию от случайной мутации.
 */
export const CONFIG = Object.freeze({
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    pageSize: 10,               // размер одной «порции» постов
    searchDebounceMs: 300,      // задержка перед применением фильтра
    scrollThresholdPx: 200,     // за сколько px до конца страницы грузить следующую порцию
    requestTimeoutMs: 10_000    // максимальное время ожидания ответа сервера
});
