# Лабораторная №10–11. Zen-Money (full-stack)

Учёт доходов и расходов. Backend на Node.js + Express + SQLite, frontend на чистом JavaScript (ES-модули).

```
task10-11/
├── server/        backend: Express + better-sqlite3, порт 3001
└── client/        frontend: HTML + CSS + ES-модули
```

## Запуск (сначала сервер, потом клиент)

### 1. Сервер

Нужен Node.js 20 или новее. В PowerShell из папки `task10-11`:

```powershell
cd server
npm install
npm start
```

Должна появиться строка `Zen-Money server: http://localhost:3001`.
Файл базы `server/database.sqlite` создаётся автоматически при первом запуске, в пустую таблицу `categories`
добавляются стартовые категории (Еда, Транспорт, Зарплата).

### 2. Клиент

Клиент использует ES-модули, поэтому его нужно открывать через HTTP-сервер, а не двойным кликом по файлу.
Любой из вариантов (сервер из шага 1 при этом должен продолжать работать в первом терминале):

- VS Code с расширением Live Server: правой кнопкой по `client/index.html` → Open with Live Server;
- во втором терминале: `cd client`, затем `npx serve -l 5500`, затем открыть `http://localhost:5500`;
- во втором терминале: `cd client`, затем `py -m http.server 5500`, затем открыть `http://localhost:5500`.

Клиент обращается к серверу по адресу из `client/js/config.js` (по умолчанию `http://localhost:3001`).

## Структура кода (MVC)

```
server/
├── server.js                       запуск
└── src/
    ├── app.js                      сборка Express-приложения
    ├── config.js                   порт и путь к базе
    ├── db/connection.js            подключение, создание таблиц, стартовые категории
    ├── models/                     SQL-запросы (categoryModel, transactionModel)
    ├── controllers/                обработчики роутов
    ├── routes/                     таблицы маршрутов
    ├── validators/                 проверка входных данных
    ├── middleware/errors.js        404 и обработка ошибок
    └── utils/http.js
client/
├── index.html
├── style.css
└── js/
    ├── main.js                     точка входа
    ├── config.js                   адрес сервера
    ├── model/                      api.js (все запросы), validation, summary, settings, dates
    ├── view/                       ui.js (отрисовка), format.js
    └── controller/AppController.js связывает модель и представление
```

## Критерии проверки

| Критерий | Где |
|---|---|
| Сервер отвечает на все 6 роутов | `server/src/routes`, проверка `npm run smoke` |
| Валидация на сервере и на клиенте | `server/src/validators`, `client/js/model/validation.js` |
| Фильтрация в SQL (`WHERE`), а не `.filter()` на клиенте | `server/src/models/transactionModel.js`, клиент передаёт параметры в `api.js` |
| Полный CRUD через интерфейс | форма добавления, кнопки ✎ и ✕ у операций |
| Сводка «Доходы / Расходы / Баланс» на клиенте | `client/js/model/summary.js` |
| localStorage только для настроек интерфейса | `client/js/model/settings.js`: последний фильтр и тема |
