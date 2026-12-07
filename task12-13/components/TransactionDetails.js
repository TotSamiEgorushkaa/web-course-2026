'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteTransaction, getTransaction, updateTransaction } from '../lib/client/api.js';
import { formatDate, formatMoney, TYPE_LABELS } from '../lib/client/format.js';
import { useCategories } from '../hooks/useCategories.js';
import Message from './Message.js';
import TransactionForm from './TransactionForm.js';

export default function TransactionDetails({ id }) {
  const router = useRouter();
  const { categories } = useCategories();
  const [transaction, setTransaction] = useState(null);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');
      try {
        const data = await getTransaction(id);
        if (cancelled) return;
        setTransaction(data);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        setStatus(error.status === 404 ? 'notfound' : 'error');
        setMessage({ kind: 'error', text: error.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleUpdate(value) {
    const updated = await updateTransaction(id, value);
    setTransaction(updated);
    setIsEditing(false);
    setMessage({ kind: 'success', text: 'Операция обновлена' });
  }

  async function handleDelete() {
    if (!window.confirm('Удалить эту операцию?')) return;

    try {
      await deleteTransaction(id);
    } catch (error) {
      setMessage({ kind: 'error', text: error.message });
      return;
    }
    router.push('/');
  }

  if (status === 'loading') {
    return <p className="status">Загрузка…</p>;
  }

  if (status !== 'ready') {
    return (
      <>
        <Message message={message} />
        <Link href="/" className="btn">← К списку операций</Link>
      </>
    );
  }

  const sign = transaction.type === 'income' ? '+' : '−';

  return (
    <>
      <Message message={message} />
      <section className="card details">
        <h2 className="card__title">Операция №{transaction.id}</h2>
        {isEditing ? (
          <TransactionForm
            categories={categories}
            initialValues={transaction}
            submitLabel="Сохранить"
            onSubmit={handleUpdate}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <>
            <dl className="details__list">
              <dt>Категория</dt>
              <dd>{transaction.category_name} ({TYPE_LABELS[transaction.type]})</dd>
              <dt>Сумма</dt>
              <dd className={`amount amount--${transaction.type}`}>
                {sign}{formatMoney(transaction.amount)}
              </dd>
              <dt>Дата</dt>
              <dd>{formatDate(transaction.date)}</dd>
              <dt>Комментарий</dt>
              <dd>{transaction.comment ?? '—'}</dd>
            </dl>
            <div className="actions">
              <button type="button" className="btn btn--primary" onClick={() => setIsEditing(true)}>
                Редактировать
              </button>
              <button type="button" className="btn" onClick={handleDelete}>Удалить</button>
              <Link href="/" className="btn">← К списку</Link>
            </div>
          </>
        )}
      </section>
    </>
  );
}
