import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FILTERS } from '../model/filters.js';
import Filters from './Filters.jsx';

function setup(activeFilterId = 'all') {
    const onChange = vi.fn();
    render(<Filters filters={FILTERS} activeFilterId={activeFilterId} onChange={onChange} />);
    return onChange;
}

describe('Filters', () => {
    it('создаёт кнопку для каждого фильтра из реестра', () => {
        setup();
        for (const filter of FILTERS) {
            expect(screen.getByRole('button', { name: filter.label })).toBeInTheDocument();
        }
    });

    it('при клике вызывает onChange с id выбранного фильтра', () => {
        const onChange = setup();
        fireEvent.click(screen.getByRole('button', { name: 'Выполненные' }));
        expect(onChange).toHaveBeenCalledWith('completed');
    });

    it('активный фильтр помечен атрибутом aria-pressed', () => {
        setup('active');
        expect(screen.getByRole('button', { name: 'Невыполненные' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('button', { name: 'Все' })).toHaveAttribute('aria-pressed', 'false');
    });
});
