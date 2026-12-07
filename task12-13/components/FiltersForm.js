'use client';

import { TYPE_LABELS } from '../lib/client/format.js';

export default function FiltersForm({ categories, filters, onChange, onReset }) {
  const update = (field) => (event) => onChange({ ...filters, [field]: event.target.value });

  return (
    <form className="form form--inline" onSubmit={(event) => event.preventDefault()}>
      <div className="field">
        <label htmlFor="filterCategory">Категория</label>
        <select id="filterCategory" value={filters.categoryId} onChange={update('categoryId')}>
          <option value="">Все категории</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name} ({TYPE_LABELS[category.type]})
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="filterType">Тип</label>
        <select id="filterType" value={filters.type} onChange={update('type')}>
          <option value="">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="filterFrom">С даты</label>
        <input id="filterFrom" type="date" value={filters.from} onChange={update('from')} />
      </div>
      <div className="field">
        <label htmlFor="filterTo">По дату</label>
        <input id="filterTo" type="date" value={filters.to} onChange={update('to')} />
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={onReset}>Сбросить</button>
      </div>
    </form>
  );
}
