import { getDb } from '../db.js';

const SELECT_WITH_CATEGORY = `
SELECT t.id, t.amount, t.category_id, t.date, t.comment,
       c.name AS category_name, c.type AS type
FROM transactions t
JOIN categories c ON c.id = t.category_id
`;

export function findTransactions({ categoryId, type, from, to } = {}) {
  const conditions = [];
  const params = [];

  if (categoryId !== undefined) {
    conditions.push('t.category_id = ?');
    params.push(categoryId);
  }
  if (type !== undefined) {
    conditions.push('c.type = ?');
    params.push(type);
  }
  if (from !== undefined) {
    conditions.push('t.date >= ?');
    params.push(from);
  }
  if (to !== undefined) {
    conditions.push('t.date <= ?');
    params.push(to);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  const sql = `${SELECT_WITH_CATEGORY}${where} ORDER BY t.date DESC, t.id DESC`;
  return getDb().prepare(sql).all(...params);
}

export function findTransactionById(id) {
  return getDb().prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`).get(id);
}

export function createTransaction({ amount, categoryId, date, comment }) {
  const info = getDb()
    .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
    .run(amount, categoryId, date, comment);
  return findTransactionById(Number(info.lastInsertRowid));
}

export function updateTransaction(id, { amount, categoryId, date, comment }) {
  getDb()
    .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
    .run(amount, categoryId, date, comment, id);
  return findTransactionById(id);
}

export function deleteTransaction(id) {
  return getDb().prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
}
