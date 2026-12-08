import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TodoItem from './TodoItem.jsx';

const todo = { id: 'task-42', title: 'Купить хлеб', completed: false, createdAt: 1700000000000 };

function setup(overrides = {}) {
    const handlers = { onToggle: vi.fn(), onRename: vi.fn(), onDelete: vi.fn() };
    render(
        <ul>
            <TodoItem todo={{ ...todo, ...overrides }} {...handlers} />
        </ul>
    );
    return handlers;
}

describe('TodoItem', () => {
    it('показывает название задачи и состояние флажка', () => {
        setup();
        expect(screen.getByText('Купить хлеб')).toBeInTheDocument();
        expect(screen.getByRole('checkbox')).not.toBeChecked();
    });

    it('у выполненной задачи флажок отмечен', () => {
        setup({ completed: true });
        expect(screen.getByRole('checkbox')).toBeChecked();
    });

    it('при клике на «Удалить» вызывает onDelete с правильным id', () => {
        const { onDelete } = setup();

        fireEvent.click(screen.getByRole('button', { name: 'Удалить задачу «Купить хлеб»' }));

        expect(onDelete).toHaveBeenCalledTimes(1);
        expect(onDelete).toHaveBeenCalledWith('task-42');
    });

    it('при клике на флажок вызывает onToggle с id задачи', () => {
        const { onToggle } = setup();

        fireEvent.click(screen.getByRole('checkbox'));

        expect(onToggle).toHaveBeenCalledWith('task-42');
    });

    it('редактирование: после ввода нового названия и «Сохранить» вызывается onRename', () => {
        const { onRename } = setup();

        fireEvent.click(screen.getByRole('button', { name: 'Редактировать задачу «Купить хлеб»' }));
        const input = screen.getByLabelText('Новое название задачи');
        expect(input).toHaveValue('Купить хлеб');

        fireEvent.change(input, { target: { value: '  Купить батон  ' } });
        fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

        expect(onRename).toHaveBeenCalledWith('task-42', 'Купить батон');
        expect(screen.queryByLabelText('Новое название задачи')).not.toBeInTheDocument();
    });

    it('редактирование: «Отмена» возвращает прежний вид без вызова onRename', () => {
        const { onRename } = setup();

        fireEvent.click(screen.getByRole('button', { name: 'Редактировать задачу «Купить хлеб»' }));
        fireEvent.change(screen.getByLabelText('Новое название задачи'), { target: { value: 'Другое' } });
        fireEvent.click(screen.getByRole('button', { name: 'Отмена' }));

        expect(onRename).not.toHaveBeenCalled();
        expect(screen.getByText('Купить хлеб')).toBeInTheDocument();
    });

    it('некорректный ввод: пустое название при редактировании не сохраняется', () => {
        const { onRename } = setup();

        fireEvent.click(screen.getByRole('button', { name: 'Редактировать задачу «Купить хлеб»' }));
        fireEvent.change(screen.getByLabelText('Новое название задачи'), { target: { value: '   ' } });

        expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
        expect(onRename).not.toHaveBeenCalled();
    });
});
