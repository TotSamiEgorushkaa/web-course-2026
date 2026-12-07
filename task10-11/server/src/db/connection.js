import Database from 'better-sqlite3';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  category_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  comment TEXT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`;

const STARTER_CATEGORIES = [
  ['Еда', 'expense'],
  ['Транспорт', 'expense'],
  ['Зарплата', 'income']
];

function seedCategories(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) return;

  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  for (const [name, type] of STARTER_CATEGORIES) {
    insert.run(name, type);
  }
}

export function openDatabase(file) {
  const db = new Database(file);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA);
  seedCategories(db);
  return db;
}
