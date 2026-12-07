'use client';

import { useEffect, useMemo, useState } from 'react';
import { deleteTransaction, listTransactions } from '../lib/client/api.js';
import { createSettings, EMPTY_FILTERS } from '../lib/client/settings.js';
import { calculateSummary } from '../lib/client/summary.js';
import { validateFilterRange } from '../lib/client/validation.js';
import { useCategories } from '../hooks/useCategories.js';
import FiltersForm from './FiltersForm.js';
import Message from './Message.js';
import Summary from './Summary.js';
import TransactionList from './TransactionList.js';

export default function TransactionsPage() {
  const { categories, error: categoriesError } = useCategories();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersReady, setFiltersReady] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setFilters(createSettings().loadFilters());
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    if (categories.length === 0 || filters.categoryId === '') return;
    if (!categories.some((category) => String(category.id) === filters.categoryId)) {
      setFilters((previous) => ({ ...previous, categoryId: '' }));
    }
  }, [categories, filters.categoryId]);

  useEffect(() => {
    if (!filtersReady) return undefined;
    let cancelled = false;

    async function load() {
      setStatus('loading');
      try {
        const data = await listTransactions(filters);
        if (cancelled) return;
        setTransactions(data);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        setTransactions([]);
        setStatus('error');
        setMessage({ kind: 'error', text: error.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [filters, filtersReady, reloadKey]);

  const summary = useMemo(() => calculateSummary(transactions), [transactions]);

  function applyFilters(next) {
    const { error } = validateFilterRange(next);
    if (error) {
      setMessage({ kind: 'error', text: error });
      return;
    }
    setMessage(null);
    setFilters(next);
    createSettings().saveFilters(next);
  }

  function resetFilters() {
    setMessage(null);
    setFilters(EMPTY_FILTERS);
    createSettings().saveFilters(EMPTY_FILTERS);
  }

  async function handleDelete(transaction) {
    if (!window.confirm(`Удалить операцию «${transaction.category_name}»?`)) return;

    try {
      await deleteTransaction(transaction.id);
      setMessage({ kind: 'success', text: 'Операция удалена' });
    } catch (error) {
      setMessage({ kind: 'error', text: error.message });
      if (error.status !== 404) return;
    }
    setReloadKey((value) => value + 1);
  }

  let statusText = '';
  if (status === 'loading') statusText = 'Загрузка…';
  else if (status === 'error') statusText = 'Не удалось загрузить операции';
  else if (transactions.length === 0) statusText = 'Операций не найдено';

  return (
    <>
      <Message message={message} />
      {categoriesError ? <Message message={{ kind: 'error', text: categoriesError }} /> : null}
      <Summary {...summary} />
      <section className="card">
        <h2 className="card__title">Фильтры</h2>
        <FiltersForm
          categories={categories}
          filters={filters}
          onChange={applyFilters}
          onReset={resetFilters}
        />
      </section>
      <section className="card">
        <h2 className="card__title">Операции</h2>
        {statusText ? <p className="status">{statusText}</p> : null}
        <TransactionList transactions={transactions} onDelete={handleDelete} />
      </section>
    </>
  );
}
