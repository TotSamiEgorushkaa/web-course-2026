import { memo } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} ImportPanelProps
 * @property {boolean} isLoading                 идёт ли загрузка
 * @property {string | null} errorMessage        текст ошибки или null
 * @property {() => void} onImport               запустить загрузку
 */

/**
 * Кнопка «Загрузить с jsonplaceholder» + индикатор и сообщение об ошибке.
 *
 * @param {ImportPanelProps} props
 */
function ImportPanel({ isLoading, errorMessage, onImport }) {
    logRender('ImportPanel');

    return (
        <div className="import">
            <button className="btn" type="button" onClick={onImport} disabled={isLoading}>
                {isLoading ? 'Загрузка…' : 'Загрузить примеры с jsonplaceholder'}
            </button>
            {errorMessage && <p className="import__error" role="alert">{errorMessage}</p>}
        </div>
    );
}

export default memo(ImportPanel);
