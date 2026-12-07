import { createApp } from './src/app.js';
import { openDatabase } from './src/db/connection.js';
import { DB_FILE, PORT } from './src/config.js';

const db = openDatabase(DB_FILE);
const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`Zen-Money server: http://localhost:${PORT}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Порт ${PORT} уже занят. Закройте другой запущенный сервер и повторите.`);
  } else {
    console.error(error);
  }
  db.close();
  process.exit(1);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
