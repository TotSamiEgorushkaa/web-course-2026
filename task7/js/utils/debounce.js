export function debounce(fn, wait) {
    const getDelay = typeof wait === 'function' ? wait : () => wait;
    let timerId = null;

    const debounced = (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = null;
            fn(...args);
        }, getDelay(...args));
    };

    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };

    return debounced;
}