import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

function addTodo(title, { completed = false } = {}) {
    fireEvent.change(screen.getByPlaceholderText('Что нужно сделать?'), { target: { value: title } });
    fireEvent.change(screen.getByLabelText('Тип задачи'), { target: { value: completed ? 'completed' : 'active' } });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
}

const statsText = (label) => screen.getByText(label).textContent;

describe('App (интеграция компонентов)', () => {
    it('сначала показывает сообщение о пустом списке и нулевые счётчики', () => {
        render(<App />);
        expect(screen.getByText('Задач пока нет. Добавьте первую!')).toBeInTheDocument();
        expect(statsText('Всего:')).toBe('Всего: 0');
    });

    it('добавленная через форму задача появляется в списке и счётчиках', () => {
        render(<App />);
        addTodo('Купить молоко');

        expect(screen.getByText('Купить молоко')).toBeInTheDocument();
        expect(statsText('Всего:')).toBe('Всего: 1');
        expect(statsText('Осталось:')).toBe('Осталось: 1');
    });

    it('отметка выполнения меняет счётчики', () => {
        render(<App />);
        addTodo('Купить молоко');

        fireEvent.click(screen.getByRole('checkbox'));

        expect(statsText('Выполнено:')).toBe('Выполнено: 1');
        expect(statsText('Осталось:')).toBe('Осталось: 0');
    });

    it('фильтр «Выполненные» скрывает невыполненные задачи', () => {
        render(<App />);
        addTodo('Сделанная', { completed: true });
        addTodo('Несделанная');

        fireEvent.click(screen.getByRole('button', { name: 'Выполненные' }));

        expect(screen.getByText('Сделанная')).toBeInTheDocument();
        expect(screen.queryByText('Несделанная')).not.toBeInTheDocument();
    });

    it('если под фильтр ничего не подходит, показывается сообщение', () => {
        render(<App />);
        addTodo('Несделанная');

        fireEvent.click(screen.getByRole('button', { name: 'Выполненные' }));

        expect(screen.getByText('Нет задач, подходящих под выбранный фильтр.')).toBeInTheDocument();
    });

    it('удаление убирает задачу из списка', () => {
        render(<App />);
        addTodo('Купить молоко');

        fireEvent.click(screen.getByRole('button', { name: 'Удалить задачу «Купить молоко»' }));

        expect(screen.queryByText('Купить молоко')).not.toBeInTheDocument();
        expect(statsText('Всего:')).toBe('Всего: 0');
    });

    it('сортировка по алфавиту меняет порядок задач', () => {
        const { container } = render(<App />);
        addTodo('Яблоко');
        addTodo('арбуз');
        addTodo('Банан');

        fireEvent.change(screen.getByDisplayValue('Сначала старые'), { target: { value: 'title-asc' } });

        const titles = Array.from(container.querySelectorAll('.todo-item__title')).map((node) => node.textContent);
        expect(titles).toEqual(['арбуз', 'Банан', 'Яблоко']);
    });

    it('добавленные задачи сохраняются и восстанавливаются после перезагрузки', () => {
        const first = render(<App />);
        addTodo('Не забыть');
        first.unmount();

        render(<App />);

        expect(screen.getByText('Не забыть')).toBeInTheDocument();
    });
});
