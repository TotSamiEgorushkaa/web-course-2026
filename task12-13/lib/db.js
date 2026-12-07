import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { seedCategories, seedDemoTransactions } from './seed.js';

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

function resolveDatabaseFile() {
  if (process.env.DATABASE_FILE) return process.env.DATABASE_FILE;
  if (process.env.VERCEL) return '/tmp/zen-money.sqlite';
  return path.join(process.cwd(), 'data', 'database.sqlite');
}

function openDatabase() {
  const file = resolveDatabaseFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new Database(file);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMA);

  seedCategories(db);
  if (process.env.VERCEL || process.env.SEED_DEMO_DATA === 'true') {
    seedDemoTransactions(db);
  }
  return db;
}

export function getDb() {
  if (!globalThis.__zenMoneyDb) {
    globalThis.__zenMoneyDb = openDatabase();
  }
  return globalThis.__zenMoneyDb;
}
