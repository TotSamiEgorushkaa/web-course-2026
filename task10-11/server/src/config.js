import { fileURLToPath } from 'node:url';

export const PORT = Number(process.env.PORT) || 3001;

export const DB_FILE = process.env.DB_FILE
  || fileURLToPath(new URL('../database.sqlite', import.meta.url));
