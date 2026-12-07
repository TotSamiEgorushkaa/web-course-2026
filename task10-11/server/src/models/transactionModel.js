const SELECT_WITH_CATEGORY = `
SELECT t.id, t.amount, t.category_id, t.date, t.comment,
       c.name AS category_name, c.type AS type
FROM transactions t
JOIN categories c ON c.id = t.category_id
`;

export function createTransactionModel(db) {
  const selectById = db.prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`);
  const insertStmt = db.prepare(
    'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
  );
  const updateStmt = db.prepare(
    'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
  );
  const removeStmt = db.prepare('DELETE FROM transactions WHERE id = ?');

  return {
    findAll({ categoryId, type, from, to } = {}) {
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
      return db.prepare(sql).all(...params);
    },

    findById(id) {
      return selectById.get(id);
    },

    create({ amount, categoryId, date, comment }) {
      const info = insertStmt.run(amount, categoryId, date, comment);
      return selectById.get(Number(info.lastInsertRowid));
    },

    update(id, { amount, categoryId, date, comment }) {
      updateStmt.run(amount, categoryId, date, comment, id);
      return selectById.get(id);
    },

    remove(id) {
      return removeStmt.run(id).changes > 0;
    }
  };
}
