# EnglishPath

Платформа для самостійного вивчення англійської українською (A1 → B2).

- docs/architecture.md — система, структура репозиторію, порядок додавання фічі.
- docs/frontend.md — **читати перед роботою у `frontend/`**: стек, де живе стан, FSD, шаблони.
- docs/backend.md — **читати перед роботою у `backend/`**: стек, шари, контракти, помилки, безпека.
- docs/specs/ — специфікації фіч. Фічу реалізуємо за її специфікацією; якщо специфікації немає — спершу пишемо її.
- docs/decisions.md — технічні рішення і чому.
- docs/lesson-format.md — формат JSON-уроку; схема — `backend/src/content/lesson.schema.ts` (Zod).

## Стек

- `frontend/`: React 19 + TypeScript (strict), Vite, oxlint, Prettier
- `backend/`: Node.js 24, NestJS 12, TypeScript (strict), Zod, oxlint (type-aware), Prettier, Vitest, Supertest
- Далі: див. таблиці стеку в docs/frontend.md і docs/backend.md — там версія продукту, з якої потрібна кожна бібліотека. Раніше за неї не додаємо.

## Структура

- `frontend/src/` — FSD: `app/`, `pages/`, `widgets/`, `features/`, `entities/`, `shared/`. Шар створюємо, коли в ньому з'являється код. Імпорти через `@/`.
- `backend/src/` — NestJS: модуль на кожну фічу (`health/`, `content/`, далі `lessons/`, `auth/`…). У модулі: controller → service; з появою бази — repository.
- `backend/src/**/*.spec.ts` — unit-тести поруч із кодом; `backend/test/*.e2e-spec.ts` — e2e-тести через HTTP.
- `content/` — JSON-уроки (`content/a2/unit-01/lesson-01.json`).

## NestJS 12: на що зважати

- Проєкт ESM: відносні імпорти закінчуються на `.js` (`./health.controller.js`), замість `__dirname` — `import.meta.dirname`.
- Тести на Vitest (`vi.fn()`, не `jest.fn()`), `describe` / `it` / `expect` глобальні.
- Документація Nest 12 новіша за пам'ять моделей: індекс — https://docs.nestjs.com/llms.txt, кожен розділ — markdown за адресою з `.md` в кінці.

## Правила

- Інтерфейс і пояснення для користувача — українською.
- Код, назви змінних і коміти — англійською.
- Типізація всюди (TypeScript strict на фронті й бекенді).
- Кожен новий ендпоінт — з тестом (unit або e2e).
- Секрети лише в `.env`, ніколи в коді.
- У стану один власник: сервер → TanStack Query, посилання → URL, форма → React Hook Form, спільний стан клієнта → Zustand, решта → `useState`. Обчислюване не зберігаємо.
- FSD: імпорт лише з нижчих шарів і через `index.ts` слайса. Новий код — спершу в `pages/`, нижче — коли є другий споживач.
- NestJS: кожен `@Body` / `@Query` / `@Param` має `schema`, кожна відповідь з даними — `@SerializeOptions({ schema })`. Правильні відповіді вправ з API не виходять.
- Правила продукту — чисті функції в `packages/domain`, з тестами.

## Команди

Фронтенд (`cd frontend`):
- `npm run dev` — dev-сервер (http://localhost:5173)
- `npm run lint` / `npm run format` / `npm run typecheck` / `npm run build`

Бекенд (`cd backend`):
- `npm install` — встановити залежності
- `npm run start:dev` — dev-сервер з перезапуском (http://localhost:3000, перевірка: `/health`)
- `npm test` — unit-тести, `npm run test:e2e` — e2e-тести
- `npm run lint` / `npm run format` / `npm run typecheck` / `npm run build`
- `npm run content:validate` — перевірити всі уроки в `content/`
