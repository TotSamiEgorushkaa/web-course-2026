# Лабораторная работа №15. «Быки и коровы» на Angular

Игра «Быки и коровы» из ЛР №4, переписанная на Angular 22: компонент `GameComponent`, сервис `GameService` (внедряется через DI), `[(ngModel)]`, `*ngFor`, `*ngIf`.

## Запуск

```bash
npm install        # один раз, ставит зависимости (папка node_modules)
npm start          # = ng serve, затем открыть http://localhost:4200
npm test           # unit-тесты (Vitest), 17 тестов
```

Нужен Node.js 20.19+ / 22.12+ / 24+. Глобальный Angular CLI не обязателен — `npm start` использует локальный.

## Структура

```
src/app/
├── app.ts                       корневой компонент, выводит <app-game />
└── game/
    ├── bulls-cows.ts            чистая логика: генерация числа, валидация, подсчёт быков/коров
    ├── game.service.ts          @Injectable-сервис: состояние игры (число, история, статус)
    ├── game.component.ts        @Component: свойства guess/error и методы-обработчики
    ├── game.component.html      шаблон: [(ngModel)], *ngFor, *ngIf
    ├── bulls-cows.spec.ts       тесты логики
    └── game.service.spec.ts     тесты сервиса
```

## Где выполнены требования

| Требование | Где |
|---|---|
| Компонент со свойствами и методами (`@Component`) | `game.component.ts` — свойства `guess`, `error`; методы `onSubmit`, `onNewGame`, `onSurrender` |
| `[(ngModel)]` + `FormsModule` | `<input [(ngModel)]="guess">`, `FormsModule` в `imports` компонента |
| `*ngFor` | список истории попыток |
| `*ngIf` | «Ходов пока нет», сообщение об ошибке, «Победа!», «Вы сдались» |
| Сервис с DI (`@Injectable`) | `GameService`, получаем в `constructor(public readonly game: GameService)` |

## Angular vs React

В React состояние игры лежало бы в `useState` родительского компонента и спускалось к детям через `props`, а изменять его можно было только через `setState`. В Angular состояние и правила игры вынесены в отдельный класс-сервис: Angular сам создаёт его один раз (`providedIn: 'root'`) и передаёт в конструктор компонента, так что любой компонент может получить тот же экземпляр без «прокидывания» через props. `[(ngModel)]` — это двустороннее связывание: поле ввода и свойство `guess` синхронизируются автоматически, тогда как в React нужно писать `value={guess}` и `onChange={e => setGuess(e.target.value)}` вручную. Непривычнее всего в Angular — декораторы, TypeScript и шаблонный синтаксис (`*ngIf`, `(click)`, `[disabled]`), привычнее — что код разбит по классам с понятной ответственностью.

> В Angular 17+ вместо `*ngIf`/`*ngFor` рекомендуется новый синтаксис `@if`/`@for`; здесь использованы `*ngIf`/`*ngFor`, потому что их требует задание.
