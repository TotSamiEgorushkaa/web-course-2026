import { getDb } from '../db.js';

export function findAllCategories() {
  return getDb().prepare('SELECT id, name, type FROM categories ORDER BY id').all();
}

export function findCategoryById(id) {
  return getDb().prepare('SELECT id, name, type FROM categories WHERE id = ?').get(id);
}

export function findDuplicateCategory(name, type) {
  const wanted = name.toLocaleLowerCase();
  return getDb()
    .prepare('SELECT id, name, type FROM categories WHERE type = ?')
    .all(type)
    .find((category) => category.name.toLocaleLowerCase() === wanted);
}

export function createCategory({ name, type }) {
  const db = getDb();
  const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
  return findCategoryById(Number(info.lastInsertRowid));
}
