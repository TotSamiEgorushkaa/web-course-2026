'use client';

import { useState } from 'react';
import { validateCategoryForm } from '../lib/client/validation.js';

export default function CategoryForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const { value, error: validationError } = validateCategoryForm({ name, type });
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(value);
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form form--inline" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="catName">Название</label>
        <input
          id="catName"
          type="text"
          maxLength={50}
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="catType">Тип</label>
        <select id="catType" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </div>
      <div className="actions">
        <button type="submit" className="btn" disabled={submitting}>Создать категорию</button>
      </div>
      {error ? <p className="field-error field--wide" role="alert">{error}</p> : null}
    </form>
  );
}
