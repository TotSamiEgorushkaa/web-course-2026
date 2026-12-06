import { memo } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} ServerStatusProps
 * @property {boolean} isLoading            идёт ли обмен с сервером
 * @property {string | null} errorMessage   текст ошибки или null
 * @property {() => void} onRetry           повторить загрузку
 */

/**
 * Индикатор загрузки и сообщение об ошибке серверного режима.
 *
 * @param {ServerStatusProps} props
 */
function ServerStatus({ isLoading, errorMessage, onRetry }) {
    logRender('ServerStatus');

    return (
        <div className="server-status" aria-live="polite">
            {isLoading && <p className="server-status__loading">Загрузка…</p>}
            {errorMessage && (
                <div className="import__error server-status__error" role="alert">
                    <p>{errorMessage}</p>
                    <button className="btn" type="button" onClick={onRetry}>Повторить</button>
                </div>
            )}
        </div>
    );
}

export default memo(ServerStatus);
