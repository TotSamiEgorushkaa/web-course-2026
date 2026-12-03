/**
 * Дебаунс: откладывает вызов fn до тех пор, пока в течение waitMs
 * не было новых вызовов. Каждый новый вызов сбрасывает таймер.
 *
 * Реализация на setTimeout/clearTimeout, без библиотек.
 *
 * @template {(...args: any[]) => void} F
 * @param {F} fn
 * @param {number} waitMs
 * @returns {((...args: Parameters<F>) => void) & { cancel: () => void }}
 */
export function debounce(fn, waitMs) {
    let timerId = null;

    const debounced = (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = null;
            fn(...args);
        }, waitMs);
    };

    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };

    return debounced;
}
