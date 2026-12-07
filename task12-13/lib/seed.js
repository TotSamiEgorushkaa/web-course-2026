const STARTER_CATEGORIES = [
  ['Еда', 'expense'],
  ['Транспорт', 'expense'],
  ['Зарплата', 'income']
];

function isoDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function seedCategories(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) return;

  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  for (const [name, type] of STARTER_CATEGORIES) {
    insert.run(name, type);
  }
}

export function seedDemoTransactions(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM transactions').get();
  if (count > 0) return;

  const idByName = Object.fromEntries(
    db.prepare('SELECT id, name FROM categories').all().map((row) => [row.name, row.id])
  );
  const demo = [
    ['Зарплата', 2500, 10, 'Зарплата за месяц'],
    ['Транспорт', 20, 3, 'Проездной'],
    ['Еда', 45.3, 2, 'Продукты'],
    ['Еда', 12.5, 1, 'Обед'],
    ['Еда', 8.9, 0, 'Кофе']
  ];

  const insert = db.prepare(
    'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
  );
  for (const [categoryName, amount, daysAgo, comment] of demo) {
    if (idByName[categoryName] !== undefined) {
      insert.run(amount, idByName[categoryName], isoDaysAgo(daysAgo), comment);
    }
  }
}
