import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTER_ID, FILTERS, SERVER_FILTERS, getFilter } from './filters.js';

const done = { id: '1', title: 'сделано', completed: true, createdAt: 1 };
const open = { id: '2', title: 'в работе', completed: false, createdAt: 2 };

describe('реестр фильтров', () => {
    it('«Все» пропускает любую задачу', () => {
        const { predicate } = getFilter('all');
        expect(predicate(done)).toBe(true);
        expect(predicate(open)).toBe(true);
    });

    it('«Невыполненные» пропускает только невыполненные задачи', () => {
        const { predicate } = getFilter('active');
        expect(predicate(open)).toBe(true);
        expect(predicate(done)).toBe(false);
    });

    it('«Выполненные» пропускает только выполненные задачи', () => {
        const { predicate } = getFilter('completed');
        expect(predicate(done)).toBe(true);
        expect(predicate(open)).toBe(false);
    });

    it('id фильтров уникальны, у каждого есть подпись и функция', () => {
        const filterIds = FILTERS.map((filter) => filter.id);
        expect(new Set(filterIds).size).toBe(filterIds.length);
        for (const filter of FILTERS) {
            expect(typeof filter.label).toBe('string');
            expect(typeof filter.predicate).toBe('function');
        }
    });

    it('неизвестный id заменяется фильтром по умолчанию', () => {
        expect(getFilter('нет такого').id).toBe(DEFAULT_FILTER_ID);
        expect(getFilter(undefined).id).toBe(DEFAULT_FILTER_ID);
    });

    it('в серверном режиме остаются фильтры с параметрами запроса', () => {
        expect(SERVER_FILTERS.length).toBe(FILTERS.length);
        expect(getFilter('completed').query).toEqual({ completed: 'true' });
        expect(getFilter('active').query).toEqual({ completed: 'false' });
    });
});
