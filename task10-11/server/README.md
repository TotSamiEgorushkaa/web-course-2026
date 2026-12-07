# Zen-Money: сервер

Express + better-sqlite3 + cors. Порт 3001.

## Установка и запуск

```powershell
cd server
npm install
npm start
```

База `database.sqlite` создаётся автоматически при первом запуске (таблицы `categories` и `transactions`,
если их ещё нет). Если таблица `categories` пустая, добавляются категории «Еда» и «Транспорт» (расходы) и «Зарплата» (доход).
Файл базы не коммитится (он в `.gitignore`).

Режим разработки с автоперезапуском: `npm run dev`. Другой порт: переменная окружения `PORT`.

## Маршруты

| Метод | Путь | Что делает | Статусы |
|---|---|---|---|
| GET | `/categories` | все категории | 200 |
| POST | `/categories` | создать категорию (`name`, `type`) | 201, 400, 409 (такая уже есть) |
| GET | `/transactions` | операции; фильтры `?category_id=&type=&from=&to=` обрабатываются в SQL (`WHERE`) | 200, 400 |
| POST | `/transactions` | создать операцию (`amount`, `category_id`, `date`, `comment`) | 201, 400 |
| PUT | `/transactions/:id` | обновить операцию | 200, 400, 404 |
| DELETE | `/transactions/:id` | удалить операцию | 200, 400, 404 |

Операции возвращаются вместе с названием и типом категории:
`{ id, amount, category_id, date, comment, category_name, type }`.
Даты в формате `ГГГГ-ММ-ДД`, диапазон `from`..`to` включает обе границы.
Любая ошибка возвращается как `{ "error": "..." }`.

## Валидация на сервере

- `amount` число больше 0; `category_id` целое число существующей категории, иначе 400;
- `date` реальная дата `ГГГГ-ММ-ДД`; `comment` строка до 200 символов или пусто;
- категория: `name` непустая строка до 50 символов, `type` равен `income` или `expense`;
- параметры фильтра проверяются так же (неверный `type`, дата, `from` позже `to` дают 400);
- `:id` должен быть положительным целым числом; несуществующий id даёт 404;
- некорректный JSON в теле запроса даёт 400; каждый роут обёрнут в `try/catch`, непредвиденная ошибка даёт 500.

## Как проверить сервер без фронтенда

Автоматическая проверка всех роутов (сервер должен быть запущен):

```powershell
npm run smoke
```

Скрипт выполняет GET, POST, PUT и DELETE, печатает запросы, ответы и статусы и завершается с кодом 1,
если какой-то статус не совпал. Его вывод (или скриншот) нужно вставить в этот файл при сдаче.

Вручную через curl (в PowerShell используйте `curl.exe`):

```powershell
curl.exe http://localhost:3001/categories
curl.exe -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\"amount\":150.5,\"category_id\":1,\"date\":\"2026-12-01\",\"comment\":\"Обед\"}"
curl.exe "http://localhost:3001/transactions?type=expense&from=2026-12-01"
curl.exe -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d "{\"amount\":200,\"category_id\":1,\"date\":\"2026-12-02\"}"
curl.exe -X DELETE http://localhost:3001/transactions/1
curl.exe -X DELETE http://localhost:3001/transactions/999
```

### Пример вывода

```
GET /categories -> 200
  ответ:  [{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]

POST /transactions -> 201
  запрос: {"amount":150.5,"category_id":1,"date":"2026-12-01","comment":"Проверка сервера"}
  ответ:  {"id":1,"amount":150.5,"category_id":1,"date":"2026-12-01","comment":"Проверка сервера","category_name":"Еда","type":"expense"}

PUT /transactions/1 -> 200
  запрос: {"amount":200,"category_id":1,"date":"2026-12-02","comment":"Обновлено"}
  ответ:  {"id":1,"amount":200,"category_id":1,"date":"2026-12-02","comment":"Обновлено","category_name":"Еда","type":"expense"}

DELETE /transactions/1 -> 200
  ответ:  {"message":"Операция удалена","id":1}

DELETE /transactions/999 -> 404
  ответ:  {"error":"Операция не найдена"}
```
