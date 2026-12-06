export const CONFIG = Object.freeze({
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    pageSize: 10,
    search: Object.freeze({
        shortQueryMaxLength: 5,
        shortQueryDebounceMs: 2000,
        longQueryDebounceMs: 300
    }),
    scrollThresholdPx: 200,
    requestTimeoutMs: 10_000
});