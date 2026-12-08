import { describe, expect, it } from 'vitest';
import { getSort } from './sorts.js';
import { countStats, createTodo, mergeTodos, selectVisibleTodos, sortTodos } from './todos.js';

function todo(id, title, completed, createdAt) {
    return Object.freeze({ id, title, completed, createdAt });
}

const SAMPLE = Object.freeze([
    todo('1', 'Купить хлеб', false, 300),
    todo('2', 'Apple pie', true, 100),
    todo('3', 'Позвонить в банк', false, 200),
    todo('4', 'banana', true, 400)
]);

const ids = (list) => list.map((item) => item.id);

describe('selectVisibleTodos', () => {
    it('обычный случай: фильтр «Невыполненные» и сортировка «Сначала новые»', () => {
        expect(ids(selectVisibleTodos(SAMPLE, 'active', 'created-desc'))).toEqual(['1', '3']);
    });

    it('обычный случай: фильтр «Выполненные» и сортировка «Сначала старые»', () => {
        expect(ids(selectVisibleTodos(SAMPLE, 'completed', 'created-asc'))).toEqual(['2', '4']);
    });

    it('полное совпадение: фильтр «Все» возвращает все задачи', () => {
        expect(selectVisibleTodos(SAMPLE, 'all', 'created-asc')).toHaveLength(4);
    });

    it('нет совпадений: среди задач нет выполненных', () => {
        const onlyActive = [todo('1', 'a', false, 1), todo('2', 'b', false, 2)];
        expect(selectVisibleTodos(onlyActive, 'completed', 'created-asc')).toEqual([]);
    });

    it('краевой случай: пустой список даёт пустой результат', () => {
        expect(selectVisibleTodos([], 'all', 'title-asc')).toEqual([]);
    });

    it('исходный массив не изменяется', () => {
        const before = ids(SAMPLE);
        selectVisibleTodos(SAMPLE, 'all', 'title-desc');
        expect(ids(SAMPLE)).toEqual(before);
    });

    it('некорректные данные: неизвестные id фильтра и сортировки заменяются значениями по умолчанию', () => {
        expect(ids(selectVisibleTodos(SAMPLE, 'неизвестный', 'тоже неизвестная'))).toEqual(['2', '3', '1', '4']);
    });
});

describe('sortTodos', () => {
    it('возвращает новый массив и не мутирует исходный (замороженный) массив', () => {
        const sorted = sortTodos(SAMPLE, getSort('created-asc').compare);
        expect(sorted).not.toBe(SAMPLE);
        expect(ids(sorted)).toEqual(['2', '3', '1', '4']);
        expect(ids(SAMPLE)).toEqual(['1', '2', '3', '4']);
    });

    it('алфавитная сортировка латиницы не зависит от регистра', () => {
        const items = [todo('1', 'banana', false, 1), todo('2', 'Apple', false, 2), todo('3', 'cherry', false, 3)];
        const titles = sortTodos(items, getSort('title-asc').compare).map((item) => item.title);
        expect(titles).toEqual(['Apple', 'banana', 'cherry']);
    });

    it('алфавитная сортировка кириллицы не зависит от регистра, порядок Я→А обратный', () => {
        const items = [todo('1', 'Яблоко', false, 1), todo('2', 'арбуз', false, 2), todo('3', 'Банан', false, 3)];
        expect(sortTodos(items, getSort('title-asc').compare).map((item) => item.title)).toEqual(['арбуз', 'Банан', 'Яблоко']);
        expect(sortTodos(items, getSort('title-desc').compare).map((item) => item.title)).toEqual(['Яблоко', 'Банан', 'арбуз']);
    });

    it('краевой случай: задачи с одинаковой датой сохраняют исходный порядок', () => {
        const items = [todo('a', 'x', false, 5), todo('b', 'y', false, 5), todo('c', 'z', false, 5)];
        expect(ids(sortTodos(items, getSort('created-asc').compare))).toEqual(['a', 'b', 'c']);
    });
});

describe('countStats', () => {
    it('считает всего, выполненные и оставшиеся', () => {
        expect(countStats(SAMPLE)).toEqual({ total: 4, completed: 2, active: 2 });
    });

    it('краевой случай: пустой список', () => {
        expect(countStats([])).toEqual({ total: 0, completed: 0, active: 0 });
    });

    it('краевой случай: все задачи выполнены', () => {
        const done = [todo('1', 'a', true, 1), todo('2', 'b', true, 2)];
        expect(countStats(done)).toEqual({ total: 2, completed: 2, active: 0 });
    });
});

describe('mergeTodos', () => {
    it('добавляет только задачи с новыми id и не меняет исходные массивы', () => {
        const current = Object.freeze([todo('a', 'старая', false, 1)]);
        const incoming = Object.freeze([todo('a', 'дубликат', true, 9), todo('b', 'новая', false, 2)]);
        const merged = mergeTodos(current, incoming);
        expect(ids(merged)).toEqual(['a', 'b']);
        expect(merged[0].title).toBe('старая');
    });

    it('краевой случай: нечего добавлять', () => {
        const current = [todo('a', 'x', false, 1)];
        expect(mergeTodos(current, [])).toEqual(current);
    });
});

describe('createTodo', () => {
    it('обрезает пробелы в названии и по умолчанию создаёт невыполненную задачу', () => {
        const created = createTodo({ title: '  Купить молоко  ' });
        expect(created.title).toBe('Купить молоко');
        expect(created.completed).toBe(false);
    });

    it('учитывает флаг completed и создаёт уникальные id', () => {
        const first = createTodo({ title: 'a', completed: true });
        const second = createTodo({ title: 'b' });
        expect(first.completed).toBe(true);
        expect(first.id).not.toBe(second.id);
    });

    it('записывает время добавления', () => {
        const before = Date.now();
        const created = createTodo({ title: 'a' });
        expect(created.createdAt >= before && created.createdAt <= Date.now()).toBe(true);
    });
});
