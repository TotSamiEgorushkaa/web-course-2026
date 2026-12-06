const REMOTE_TODOS_URL = 'https://jsonplaceholder.typicode.com/todos';

/**
 * Загружает «чужие» задачи с jsonplaceholder и приводит их к формату приложения.
 * Все ошибки превращаются в Error с понятным пользователю сообщением.
 *
 * @param {{ limit?: number }} [options]
 * @returns {Promise<import('./todos.js').Todo[]>}
 */
export async function fetchRemoteTodos({ limit = 10 } = {}) {
    let response;
    try {
        response = await fetch(`${REMOTE_TODOS_URL}?_limit=${limit}`);
    } catch (error) {
        throw new Error('Не удалось связаться с сервером. Проверьте подключение к интернету.', { cause: error });
    }

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}. Попробуйте позже.`);
    }

    let data;
    try {
        data = await response.json();
    } catch (error) {
        throw new Error('Сервер вернул повреждённые данные.', { cause: error });
    }
    if (!Array.isArray(data)) {
        throw new Error('Сервер вернул данные в неожиданном формате.');
    }

    // Время «добавления» у импортированных задач выдумываем, сохраняя порядок сервера:
    // все они «старше» текущего момента, первая из них самая старая.
    const now = Date.now();
    return data.map((item, index) => ({
        id: `jsonplaceholder-${item.id}`,   // стабильный id, чтобы повторный импорт не плодил дубликаты
        title: String(item.title ?? ''),
        completed: Boolean(item.completed),
        createdAt: now - (data.length - index)
    }));
}
