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
- `backend/src/` — NestJS: модуль на кожну фічу (`health/`, `lessons/`, `words/`, далі `auth/`…), `config/` — змінні оточення, `database/` — підключення й міграції, `content/` — читання й перевірка файлів `content/`. У модулі: controller → service → repository; шар додаємо, коли йому є що робити (`health/` — лише контролер).
- Тести лежать поруч із кодом. Суфікс залежить від частини: бекенд і domain — `*.spec.ts`, e2e — `backend/test/*.e2e-spec.ts`, фронтенд — `*.test.ts(x)` (спільне — `frontend/src/test/`). Кожен Vitest шукає лише свій суфікс, тож тест із чужим просто не запуститься.
- `packages/domain/src/` — `lesson.schema.ts`, `task.ts` (завдання й відповіді), `check-answer.ts`, `score.ts`, `course-progress.ts` (які уроки відкрито), `reading-text.ts` (розмітка `[worked](work-verb)` у тексті й діалозі), `emphasis.ts` (виділення `**...**` у граматиці), `word-topic.schema.ts` (тема словника), `word-progress.ts` (статус теми за вивченими словами), `api.ts` (контракти API). Після змін — `npm run build -w packages/domain`: застосунки беруть `dist/`.
- `content/` — JSON-уроки (`content/a2/unit-01/lesson-01.json`); `content/words/<тема>.json` — теми словника; `content/words/topic-order.json` — порядок тем на кожному рівні; `content/words/cefr-j-1.5.csv` — список CEFR-J, не редагуємо; `content/words/cefr-j-excluded.json` — слова CEFR-J A1–A2, яких у словнику немає, з причиною (без рішення про слово `content:validate` не пройде).

## Звідки беруться дані

- **Уроки — з файлів.** `LessonsRepository` під час старту API читає `content/` у пам'ять, бази для уроків ще немає. Змінили JSON — перезапустіть API.
- **Словник — з PostgreSQL.** `DatabaseModule` віддає `Pool` з `pg`, репозиторії пишуть параметризований SQL руками (ORM обираємо у v0.2). Теми в базі повторюють `content/words/`: змінили файл теми — запустіть `words:import`.
- **Прогрес (уроки й слова) — у браузері**: Zustand `persist` у `localStorage`, дані перевіряє `mergePersisted(schema)`. Акаунтів поки немає.
- `backend/src/configure-app.ts` спільний для `main.ts` і e2e-тестів: префікс `/api` (крім `/health`), глобальні `StandardSchemaValidationPipe` і `StandardSchemaSerializerInterceptor`. Вони діють лише там, де вказано схему.
- Фронтенд звертається до відносного `/api` (Vite проксує його на `:3000`). `request()` з `@/shared/api` перевіряє відповідь схемою Zod, а в разі помилки кидає `ApiError` з `errorCode`.
- Міграції — нумеровані SQL-файли в `backend/src/database/migrations/`. Інструменту міграцій ще немає: застосовуємо їх через `psql` (команда — в docs/data-model.md). Застосовану міграцію не редагуємо, пишемо нову з наступним номером. E2e-тести самі очищують базу й застосовують усі міграції; вони відмовляються працювати з базою, назва якої не закінчується на `_test` (адреса — `TEST_DATABASE_URL`, без неї — локальна `englishpath_test`).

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
- `npm run check` — усе, що перевіряє CI: збірка, лінтер (на фронтенді з ним Steiger), формат, типи, тести. Сюди входять і e2e, тож потрібен запущений PostgreSQL з базою `englishpath_test`
- `npm test -w packages/domain`, `npm run test:watch -w packages/domain` — тести правил
- `npm test -w frontend`, `npm run test:watch -w frontend` — тести фронтенду
- `npm test -w backend`, `npm run test:e2e -w backend` (e2e потрібна база: `createdb englishpath_test`)
- Один файл або тест: шлях — від папки частини, після `--`: `npm test -w backend -- src/lessons/public-lesson.spec.ts -t "answer"`, `npm run test:e2e -w backend -- test/lessons.e2e-spec.ts`
- `npm run format` — відформатувати все
- `npm run content:validate -w backend` — перевірити всі уроки й теми слів у `content/`
- `/new-lesson a2-u01-l03` — написати урок за стандартом (docs/lesson-format.md: ~40 завдань, ~55 хв), `/review-lesson a2-u01-l02` — перевірити урок (скіли в `.claude/skills/`)
- `npm run words:import -w backend` — завантажити слова CEFR-J і теми з `content/words/` у базу (потрібен `backend/.env`)
