export function createCategoryModel(db) {
  const selectAll = db.prepare('SELECT id, name, type FROM categories ORDER BY id');
  const selectById = db.prepare('SELECT id, name, type FROM categories WHERE id = ?');
  const selectByType = db.prepare('SELECT id, name, type FROM categories WHERE type = ?');
  const insertStmt = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');

  return {
    findAll() {
      return selectAll.all();
    },

    findById(id) {
      return selectById.get(id);
    },

    findDuplicate(name, type) {
      const wanted = name.toLocaleLowerCase();
      return selectByType.all(type).find((category) => category.name.toLocaleLowerCase() === wanted);
    },

    create({ name, type }) {
      const info = insertStmt.run(name, type);
      return selectById.get(Number(info.lastInsertRowid));
    }
  };
}
