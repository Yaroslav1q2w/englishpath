# EnglishPath

Платформа для самостійного вивчення англійської українською (A1 → B2).

- docs/decisions.md — технічні рішення і чому.
- docs/lesson-format.md — формат JSON-уроку; схема — `backend/src/content/lesson.schema.ts` (Zod).

## Стек

- `frontend/`: React 19 + TypeScript (strict), Vite, oxlint, Prettier
- `backend/`: Node.js 24, NestJS 12, TypeScript (strict), Zod, oxlint (type-aware), Prettier, Vitest, Supertest
- Далі: PostgreSQL, ORM + міграції (вибір — разом з API), Redis, Docker, S3, LLM API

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
