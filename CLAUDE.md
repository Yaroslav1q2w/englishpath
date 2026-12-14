# EnglishPath

Платформа для самостійного вивчення англійської українською (A1 → B2).

- docs/architecture.md — система, структура репозиторію, порядок додавання фічі.
- docs/frontend.md — **читати перед роботою у `frontend/`**: стек, де живе стан, FSD, шаблони.
- docs/backend.md — **читати перед роботою у `backend/`**: стек, шари, контракти, помилки, безпека.
- docs/data-model.md — таблиці, зв'язки, ключі. **Читати перед роботою з базою.**
- docs/design.md — кольори, шрифт, компоненти, будова екранів. **Читати перед роботою з інтерфейсом.**
- docs/specs/ — специфікації фіч. Фічу реалізуємо за її специфікацією; якщо специфікації немає — спершу пишемо її.
- docs/decisions.md — технічні рішення і чому.
- docs/lesson-format.md — формат JSON-уроку; схема — `packages/domain/src/lesson.schema.ts` (Zod).

## Стек

- `frontend/`: React 19 + TypeScript (strict), Vite, React Router 8, TanStack Query, Zustand, Tailwind CSS 4 + shadcn/ui, Vitest + MSW, oxlint, Steiger, Prettier
- `backend/`: Node.js 24, NestJS 12, TypeScript (strict), oxlint (type-aware), Prettier, Vitest, Supertest
- `packages/domain/` (`@englishpath/domain`): схеми Zod і чисті правила, спільні для обох
- Далі: див. таблиці стеку в docs/frontend.md і docs/backend.md — там версія продукту, з якої потрібна кожна бібліотека. Раніше за неї не додаємо.

## Структура

- `frontend/src/` — FSD: `app/`, `pages/`, `widgets/`, `features/`, `entities/`, `shared/`. Шар створюємо, коли в ньому з'являється код. Імпорти через `@/`.
- `backend/src/` — NestJS: модуль на кожну фічу (`health/`, `lessons/`, `words/`, далі `auth/`…), `config/` — змінні оточення, `database/` — підключення й міграції. У модулі: controller → service; з появою бази — repository.
- `backend/src/**/*.spec.ts` — unit-тести поруч із кодом; `backend/test/*.e2e-spec.ts` — e2e-тести через HTTP.
- `packages/domain/src/` — `lesson.schema.ts`, `task.ts` (завдання й відповіді), `check-answer.ts`, `score.ts`, `course-progress.ts` (які уроки відкрито), `api.ts` (контракти API). Після змін — `npm run build -w packages/domain`: застосунки беруть `dist/`.
- `content/` — JSON-уроки (`content/a2/unit-01/lesson-01.json`).

## NestJS 12: на що зважати

- Проєкт ESM: відносні імпорти закінчуються на `.js` (`./health.controller.js`), замість `__dirname` — `import.meta.dirname`.
- Тести на Vitest (`vi.fn()`, не `jest.fn()`), `describe` / `it` / `expect` глобальні.
- Документація Nest 12 новіша за пам'ять моделей: індекс — https://docs.nestjs.com/llms.txt, кожен розділ — markdown за адресою з `.md` в кінці.

## Правила

- Інтерфейс і пояснення для користувача — українською.
- Код, назви змінних і коміти — англійською.
- Коментарів — мінімум. Код пояснюють назви й структура, а не текст над ним. Коментар в один рядок доречний лише тоді, коли з коду не видно, **чому** так: обхід чужого обмеження, неочевидне рішення. Не пишемо, що робить функція, компонент чи проп, і не лишаємо TODO та закоментований код.
- Типізація всюди (TypeScript strict на фронті й бекенді).
- Кожен новий ендпоінт — з тестом (unit або e2e).
- Секрети лише в `.env`, ніколи в коді.
- У стану один власник: сервер → TanStack Query, посилання → URL, форма → React Hook Form, спільний стан клієнта → Zustand, решта → `useState`. Обчислюване не зберігаємо.
- FSD: імпорт лише з нижчих шарів і через `index.ts` слайса. Новий код — спершу в `pages/`, нижче — коли є другий споживач.
- NestJS: кожен `@Body` / `@Query` / `@Param` має `schema`, кожна відповідь з даними — `@SerializeOptions({ schema })`. Правильні відповіді вправ з API не виходять.
- Правила продукту — чисті функції в `packages/domain`, з тестами.
- Відповіді вправ перевіряє лише бекенд. Фронтенд `checkAnswer` не викликає.
- Кольори — лише через токени з docs/design.md. Насичений зелений і червоний — тільки для «правильно» і «неправильно».

## Команди

npm workspaces: один `npm install` і один `package-lock.json` у корені. Команди — з кореня, одна частина — через `-w frontend`, `-w backend`, `-w packages/domain`.

- `npm run dev` — усе разом: сайт http://localhost:5173, API http://localhost:3000 (перевірка: `/health`), збірка `packages/domain`. Окремо — `npm run dev:frontend`, `npm run dev:backend`
- `npm run check` — усе, що перевіряє CI: збірка, лінтер, формат, типи, тести
- `npm test -w packages/domain`, `npm run test:watch -w packages/domain` — тести правил
- `npm test -w backend`, `npm run test:e2e -w backend` (e2e потрібна база: `createdb englishpath_test`)
- `npm run format` — відформатувати все
- `npm run content:validate -w backend` — перевірити всі уроки й теми слів у `content/`
- `npm run words:import -w backend` — завантажити слова CEFR-J і теми з `content/words/` у базу (потрібен `backend/.env`)
