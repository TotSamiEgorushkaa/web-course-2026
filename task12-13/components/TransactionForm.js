'use client';

import { useEffect, useMemo, useState } from 'react';
import { todayIso } from '../lib/client/dates.js';
import { validateTransactionForm } from '../lib/client/validation.js';

export default function TransactionForm({
  categories,
  initialValues,
  suggestedCategory,
  submitLabel,
  onSubmit,
  onCancel
}) {
  const [type, setType] = useState(initialValues?.type ?? 'expense');
  const [categoryId, setCategoryId] = useState(
    initialValues ? String(initialValues.category_id) : ''
  );
  const [amount, setAmount] = useState(initialValues ? String(initialValues.amount) : '');
  const [date, setDate] = useState(initialValues?.date ?? '');
  const [comment, setComment] = useState(initialValues?.comment ?? '');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialValues) setDate(todayIso());
  }, []);

  useEffect(() => {
    if (suggestedCategory) {
      setType(suggestedCategory.type);
      setCategoryId(String(suggestedCategory.id));
    }
  }, [suggestedCategory]);

  const categoriesOfType = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type]
  );

  const selectedCategoryId = categoriesOfType.some((category) => String(category.id) === categoryId)
    ? categoryId
    : String(categoriesOfType[0]?.id ?? '');

  async function handleSubmit(event) {
    event.preventDefault();

    const { value, error: validationError } = validateTransactionForm({
      amount,
      categoryId: selectedCategoryId,
      date,
      comment
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(value);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="txType">Тип</label>
        <select id="txType" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="txCategory">Категория</label>
        <select
          id="txCategory"
          value={selectedCategoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          {categoriesOfType.map((category) => (
            <option key={category.id} value={String(category.id)}>{category.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="txAmount">Сумма</label>
        <input
          id="txAmount"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0,00"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="txDate">Дата</label>
        <input
          id="txDate"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>
      <div className="field field--wide">
        <label htmlFor="txComment">Комментарий</label>
        <input
          id="txComment"
          type="text"
          maxLength={200}
          placeholder="Необязательно"
          autoComplete="off"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>
      {error ? <p className="field-error field--wide" role="alert">{error}</p> : null}
      <div className="actions field--wide">
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitLabel}
        </button>
        {onCancel ? (
          <button type="button" className="btn" onClick={onCancel}>Отмена</button>
        ) : null}
      </div>
    </form>
  );
}
