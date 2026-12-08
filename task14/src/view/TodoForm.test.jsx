import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TodoForm from './TodoForm.jsx';

function setup() {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);
    return {
        onAdd,
        input: screen.getByPlaceholderText('Что нужно сделать?'),
        select: screen.getByLabelText('Тип задачи'),
        button: screen.getByRole('button', { name: 'Добавить' })
    };
}

describe('TodoForm', () => {
    it('рендерит поле ввода, выбор типа и кнопку «Добавить»', () => {
        const { input, select, button } = setup();
        expect(input).toBeInTheDocument();
        expect(select).toBeInTheDocument();
        expect(button).toBeInTheDocument();
    });

    it('кнопка «Добавить» заблокирована, пока поле пустое', () => {
        const { button } = setup();
        expect(button).toBeDisabled();
    });

    it('при вводе текста и клике на «Добавить» вызывает onAdd с названием и флагом false', () => {
        const { onAdd, input, button } = setup();

        fireEvent.change(input, { target: { value: 'Купить молоко' } });
        fireEvent.click(button);

        expect(onAdd).toHaveBeenCalledTimes(1);
        expect(onAdd).toHaveBeenCalledWith('Купить молоко', false);
    });

    it('после добавления поле ввода очищается', () => {
        const { input, button } = setup();

        fireEvent.change(input, { target: { value: 'Купить молоко' } });
        fireEvent.click(button);

        expect(input).toHaveValue('');
    });

    it('если выбран тип «Выполненная», onAdd вызывается с флагом true', () => {
        const { onAdd, input, select, button } = setup();

        fireEvent.change(input, { target: { value: 'Сдать отчёт' } });
        fireEvent.change(select, { target: { value: 'completed' } });
        fireEvent.click(button);

        expect(onAdd).toHaveBeenCalledWith('Сдать отчёт', true);
    });

    it('обрезает пробелы по краям названия', () => {
        const { onAdd, input, button } = setup();

        fireEvent.change(input, { target: { value: '   Позвонить   ' } });
        fireEvent.click(button);

        expect(onAdd).toHaveBeenCalledWith('Позвонить', false);
    });

    it('некорректный ввод: название из одних пробелов не добавляется', () => {
        const { onAdd, input, button } = setup();

        fireEvent.change(input, { target: { value: '     ' } });
        expect(button).toBeDisabled();
        fireEvent.submit(input.closest('form'));

        expect(onAdd).not.toHaveBeenCalled();
    });
});
