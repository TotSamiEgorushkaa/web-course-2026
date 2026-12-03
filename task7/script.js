/**
 * Точка входа (composition root): единственное место, где собираются
 * зависимости. Глобальных переменных нет — модули изолированы.
 */
import { CONFIG } from './js/config.js';
import { PostsApi } from './js/model/PostsApi.js';
import { PostsModel } from './js/model/PostsModel.js';
import { PostsView } from './js/view/PostsView.js';
import { PostsController } from './js/controller/PostsController.js';

const model = new PostsModel();
const api = new PostsApi(CONFIG.apiBaseUrl, { timeoutMs: CONFIG.requestTimeoutMs });
const view = new PostsView(document, { scrollThresholdPx: CONFIG.scrollThresholdPx });

new PostsController({
    model,
    api,
    view,
    pageSize: CONFIG.pageSize,
    searchDebounceMs: CONFIG.searchDebounceMs
}).init();
