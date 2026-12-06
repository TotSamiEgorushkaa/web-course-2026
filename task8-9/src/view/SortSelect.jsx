import { memo } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} SortSelectProps
 * @property {ReadonlyArray<{ id: string, label: string }>} sorts  доступные сортировки (из реестра)
 * @property {string} activeSortId                                  id выбранной сортировки
 * @property {(sortId: string) => void} onChange                    вызывается при выборе сортировки
 */

/**
 * Выпадающий список сортировок. Как и Filters, строится по реестру (model/sorts.js).
 *
 * @param {SortSelectProps} props
 */
function SortSelect({ sorts, activeSortId, onChange }) {
    logRender('SortSelect');

    return (
        <label className="sort">
            <span className="sort__label">Сортировка:</span>
            <select
                className="sort__select"
                value={activeSortId}
                onChange={(event) => onChange(event.target.value)}
            >
                {sorts.map(({ id, label }) => (
                    <option key={id} value={id}>{label}</option>
                ))}
            </select>
        </label>
    );
}

export default memo(SortSelect);
