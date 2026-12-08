import { describe, expect, it } from 'vitest';
import { DEFAULT_SORT_ID, SERVER_SORTS, SORTS, getSort } from './sorts.js';

const older = { id: '1', title: 'item 2', completed: false, createdAt: 100 };
const newer = { id: '2', title: 'item 10', completed: false, createdAt: 200 };

describe('реестр сортировок', () => {
    it('по дате: сначала старые и сначала новые', () => {
        expect(getSort('created-asc').compare(older, newer) < 0).toBe(true);
        expect(getSort('created-desc').compare(older, newer) > 0).toBe(true);
    });

    it('числа внутри названий сравниваются как числа: «item 2» раньше «item 10»', () => {
        expect(getSort('title-asc').compare(older, newer) < 0).toBe(true);
        expect(getSort('title-desc').compare(older, newer) > 0).toBe(true);
    });

    it('одинаковые значения дают 0', () => {
        expect(getSort('created-asc').compare(older, { ...older })).toBe(0);
        expect(getSort('title-asc').compare(older, { ...older })).toBe(0);
    });

    it('id сортировок уникальны, у каждой есть подпись и функция сравнения', () => {
        const sortIds = SORTS.map((sort) => sort.id);
        expect(new Set(sortIds).size).toBe(sortIds.length);
        for (const sort of SORTS) {
            expect(typeof sort.label).toBe('string');
            expect(typeof sort.compare).toBe('function');
        }
    });

    it('неизвестный id заменяется сортировкой по умолчанию', () => {
        expect(getSort('нет такой').id).toBe(DEFAULT_SORT_ID);
    });

    it('в серверном режиме у каждой сортировки есть параметры _sort и _order', () => {
        expect(SERVER_SORTS.length).toBe(SORTS.length);
        for (const sort of SERVER_SORTS) {
            expect(typeof sort.query._sort).toBe('string');
            expect(['asc', 'desc']).toContain(sort.query._order);
        }
    });
});
