import { memo } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} FiltersProps
 * @property {ReadonlyArray<{ id: string, label: string }>} filters  доступные фильтры (из реестра)
 * @property {string} activeFilterId                                  id выбранного фильтра
 * @property {(filterId: string) => void} onChange                    вызывается при выборе фильтра
 */

/**
 * Кнопки фильтров. Сам компонент ничего не знает о конкретных фильтрах:
 * он рисует кнопку для каждого элемента массива filters.
 * Поэтому новый фильтр добавляется только в model/filters.js.
 *
 * @param {FiltersProps} props
 */
function Filters({ filters, activeFilterId, onChange }) {
    logRender('Filters');

    return (
        <div className="filters" role="group" aria-label="Фильтр задач">
            {filters.map(({ id, label }) => (
                <button
                    key={id}
                    type="button"
                    className={`btn btn--filter${id === activeFilterId ? ' btn--active' : ''}`}
                    aria-pressed={id === activeFilterId}
                    onClick={() => onChange(id)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

export default memo(Filters);
