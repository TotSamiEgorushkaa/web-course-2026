import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TodoList from './TodoList.jsx';

const todos = [
    { id: 'a', title: 'Первая', completed: false, createdAt: 1 },
    { id: 'b', title: 'Вторая', completed: true, createdAt: 2 }
];

function renderList(props = {}) {
    const handlers = { onToggle: vi.fn(), onRename: vi.fn(), onDelete: vi.fn() };
    render(<TodoList todos={todos} emptyMessage="Пока пусто" {...handlers} {...props} />);
    return handlers;
}

describe('TodoList', () => {
    it('показывает все переданные задачи', () => {
        renderList();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(screen.getByText('Первая')).toBeInTheDocument();
        expect(screen.getByText('Вторая')).toBeInTheDocument();
    });

    it('краевой случай: для пустого списка показывает сообщение', () => {
        renderList({ todos: [] });
        expect(screen.getByText('Пока пусто')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('передаёт в onDelete id именно той задачи, у которой нажали «Удалить»', () => {
        const { onDelete } = renderList();
        fireEvent.click(screen.getByRole('button', { name: 'Удалить задачу «Вторая»' }));
        expect(onDelete).toHaveBeenCalledWith('b');
    });
});
