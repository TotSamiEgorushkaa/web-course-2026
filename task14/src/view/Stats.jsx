import { memo } from 'react';
import { logRender } from '../utils/debug.js';

/**
 * @typedef {Object} StatsProps
 * @property {number} total      всего задач
 * @property {number} active     осталось выполнить
 * @property {number} completed  выполнено
 */

/**
 * Счётчики. Принимает три числа, а не объект: числа сравниваются по значению,
 * поэтому memo пропускает перерисовку, если счётчики не изменились.
 *
 * @param {StatsProps} props
 */
function Stats({ total, active, completed }) {
    logRender('Stats');

    return (
        <p className="stats" aria-live="polite">
            <span>Всего: <strong>{total}</strong></span>
            <span>Осталось: <strong>{active}</strong></span>
            <span>Выполнено: <strong>{completed}</strong></span>
        </p>
    );
}

export default memo(Stats);
