'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCategory, createTransaction } from '../lib/client/api.js';
import { useCategories } from '../hooks/useCategories.js';
import CategoryForm from './CategoryForm.js';
import Message from './Message.js';
import TransactionForm from './TransactionForm.js';

export default function AddTransactionPage() {
  const router = useRouter();
  const { categories, error, addCategory } = useCategories();
  const [suggestedCategory, setSuggestedCategory] = useState(null);
  const [message, setMessage] = useState(null);

  async function handleCreateTransaction(value) {
    await createTransaction(value);
    router.push('/');
  }

  async function handleCreateCategory(value) {
    const created = await createCategory(value);
    addCategory(created);
    setSuggestedCategory(created);
    setMessage({ kind: 'success', text: `Категория «${created.name}» создана` });
  }

  return (
    <>
      <Message message={message} />
      {error ? <Message message={{ kind: 'error', text: error }} /> : null}
      <section className="card">
        <h2 className="card__title">Новая операция</h2>
        <TransactionForm
          categories={categories}
          suggestedCategory={suggestedCategory}
          submitLabel="Добавить"
          onSubmit={handleCreateTransaction}
        />
      </section>
      <section className="card">
        <h2 className="card__title">Новая категория</h2>
        <CategoryForm onSubmit={handleCreateCategory} />
      </section>
    </>
  );
}
