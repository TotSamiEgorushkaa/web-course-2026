const BASE_URL = process.env.API_URL ?? 'http://localhost:3001';

let failures = 0;

async function call(method, path, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();

  console.log(`\n${method} ${path} -> ${response.status}`);
  if (body !== undefined) console.log(`  запрос: ${JSON.stringify(body)}`);
  console.log(`  ответ:  ${text}`);

  return { status: response.status, data: text ? JSON.parse(text) : null };
}

function expectStatus(result, expected) {
  const ok = result.status === expected;
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ожидался статус ${expected}`);
  if (!ok) failures += 1;
}

async function main() {
  const categories = await call('GET', '/categories');
  expectStatus(categories, 200);
  const expenseCategory = categories.data.find((category) => category.type === 'expense');

  const newCategory = await call('POST', '/categories', {
    name: `Проверка ${Date.now()}`,
    type: 'income'
  });
  expectStatus(newCategory, 201);

  expectStatus(await call('POST', '/categories', { name: '', type: 'income' }), 400);

  const created = await call('POST', '/transactions', {
    amount: 150.5,
    category_id: expenseCategory.id,
    date: '2026-12-01',
    comment: 'Проверка сервера'
  });
  expectStatus(created, 201);
  const id = created.data.id;

  expectStatus(await call('POST', '/transactions', {
    amount: -5,
    category_id: expenseCategory.id,
    date: '2026-12-01'
  }), 400);

  expectStatus(await call('POST', '/transactions', {
    amount: 10,
    category_id: 999999,
    date: '2026-12-01'
  }), 400);

  expectStatus(await call('GET', '/transactions'), 200);

  const filtered = await call(
    'GET',
    `/transactions?type=expense&category_id=${expenseCategory.id}&from=2026-12-01&to=2026-12-31`
  );
  expectStatus(filtered, 200);

  expectStatus(await call('GET', '/transactions?type=unknown'), 400);

  expectStatus(await call('PUT', `/transactions/${id}`, {
    amount: 200,
    category_id: expenseCategory.id,
    date: '2026-12-02',
    comment: 'Обновлено'
  }), 200);

  expectStatus(await call('PUT', '/transactions/999999', {
    amount: 1,
    category_id: expenseCategory.id,
    date: '2026-12-02'
  }), 404);

  expectStatus(await call('DELETE', `/transactions/${id}`), 200);
  expectStatus(await call('DELETE', '/transactions/999'), 404);

  console.log(failures === 0 ? '\nВсе проверки пройдены' : `\nПровалено проверок: ${failures}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(`\nНе удалось выполнить проверку: ${error.message}`);
  console.error(`Запущен ли сервер на ${BASE_URL}?`);
  process.exit(1);
});
