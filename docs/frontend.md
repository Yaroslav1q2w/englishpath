# Архітектура фронтенду

React SPA за Feature-Sliced Design 2.1. Загальна картина — в [architecture.md](architecture.md), кольори й компоненти — у [design.md](design.md).

## Стек

| Задача | Інструмент | З версії | Чому саме він |
| --- | --- | --- | --- |
| UI | React 19, TypeScript strict, Vite | є | — |
| Маршрути | React Router 8, data mode | v0.1 | Найпоширеніший роутер, ліниве завантаження сторінок |
| Дані з сервера | TanStack Query 5 | v0.1 | Кеш, повтори, стани завантаження й помилки без ручного коду |
| Спільний стан клієнта | Zustand 5 | v0.1 | Мало коду, підписка на частину стану, збереження в `localStorage` |
| Схеми й типи | Zod 4 з `packages/domain` | v0.1 | Ті самі схеми, що на бекенді |
| Стилі й компоненти | Tailwind CSS 4 + shadcn/ui | v0.1 | Код компонентів лежить у репозиторії, доступність з коробки |
| Тести | Vitest, Testing Library | v0.1 | Той самий раннер, що на бекенді |
| Межі шарів | Steiger | v0.1 | Лінтер від авторів FSD. Версія ще 0.x, тому фіксуємо точну |
| Форми | React Hook Form 7 + `@hookform/resolvers` | v0.2 | Перші справжні форми — вхід і реєстрація |
| Підміна API в тестах | MSW | v0.1 | Тести компонентів не залежать від запущеного бекенду |
| Тести в браузері | Playwright | v0.2 | Сценарій «вхід → урок → прогрес» |

Не беремо:

- **Redux Toolkit** — TanStack Query і Zustand разом закривають його задачі меншим кодом.
- **axios** — вистачає `fetch` з невеликою обгорткою в `shared/api`.
- **`react-router-dom`** — у React Router 8 цього пакета немає: імпорти з `react-router`, а `RouterProvider` — з `react-router/dom`.
- **`useMemo` / `useCallback` про запас** — додаємо після заміру в React Profiler.

## Де живе стан

Головне правило: **у кожного стану один власник**. Вид стану визначає інструмент:

| Запитання (по порядку) | Де тримаємо | Приклад |
| --- | --- | --- |
| 1. Можна обчислити з того, що вже є? | Ніде, рахуємо під час рендеру | Відсоток за урок, «чи активна кнопка» |
| 2. Прийшло з сервера? | TanStack Query | Урок, профіль |
| 3. Має жити в посиланні й працювати з кнопкою «Назад»? | URL | Який урок і яка його сторінка відкриті |
| 4. Це поля форми? | React Hook Form | Вхід, реєстрація |
| 5. Потрібне віддаленим компонентам або має пережити перезавантаження? | Zustand | Відповіді в незавершеному уроці |
| 6. Усе інше | `useState` | Чи перевернута картка |

Заборонено:

- копіювати дані з TanStack Query в `useState` чи Zustand: копія застаріє;
- синхронізувати два стани через `useEffect`: один із них зайвий;
- тримати в Zustand те, що потрібне одному компоненту.

### Коли в компоненті багато `useState`

Перенести десять `useState` у Zustand — це той самий безлад в іншому місці. Спершу зменшуємо кількість стану:

```tsx
// Погано: шість станів, які можуть суперечити один одному
const [lesson, setLesson] = useState<Lesson | null>(null)
const [isLoading, setIsLoading] = useState(true)
const [error, setError] = useState<Error | null>(null)
const [page, setPage] = useState('overview')
const [answers, setAnswers] = useState({})
const [score, setScore] = useState(0)

// Добре: у кожного стану свій власник, результат обчислюється
const { lessonId, page } = useParams()                            // URL
const { data: lesson } = useQuery(lessonQueries.detail(lessonId)) // сервер
const session = useSession(lessonId)                              // Zustand
const score = lesson && testScore(lesson, session)                // обчислення
```

Якщо після цього лишилося три й більше пов'язаних `useState` — `useReducer` або власний хук у сегменті `model/`.

## Структура: FSD

```
src/
  app/        запуск: провайдери, маршрути, глобальні стилі
  pages/      сторінки: lesson/, course-map/, vocabulary/…
  widgets/    великі блоки, які є на кількох сторінках: layout/
  features/   дії користувача, які є на кількох сторінках: auth/
  entities/   поняття продукту: course/, lesson/, lesson-progress/, word-topic/, word-progress/
  shared/     без знання про продукт: ui/, api/, lib/, config/
```

**Імпорт — лише з шарів нижче.** `pages` може імпортувати з `entities`, навпаки — ні. Слайси одного шару не імпортують один одного.

**Починаємо зі сторінки** (підхід FSD 2.1). Увесь код нової сторінки лежить у її слайсі. Нижче переносимо, коли з'явився другий споживач:

| Ситуація | Куди |
| --- | --- |
| Потрібно лише цій сторінці | Лишається в `pages/<сторінка>/` |
| Дія потрібна на двох сторінках | `features/` |
| Дані й правила поняття потрібні на двох сторінках | `entities/` |
| Великий блок інтерфейсу на двох сторінках | `widgets/` |
| Не знає про уроки й користувачів | `shared/` |

Усередині слайса — сегменти за призначенням: `ui/`, `model/` (стан і логіка), `api/` (запити), `lib/`, `config/`. Папок `components/`, `hooks/`, `types/` немає: вони кажуть, чим є файл, а не навіщо він.

**Публічний API.** Кожен слайс має `index.ts`, і ззовні імпортуємо лише з нього: `@/entities/lesson`. Усередині слайса — відносні шляхи. Так само `shared/api` і `shared/config`. Виняток — `shared/ui` і `shared/lib`: там кожен файл імпортуємо окремо (`@/shared/ui/button`), щоб не тягнути всі разом.

**Назви файлів:** компоненти — `PascalCase.tsx`, решта — `kebab-case.ts` (`lesson.queries.ts`, `lesson-session.store.ts`). У `shared/ui` лишаємо назви, які генерує shadcn.

## Шаблони

### Запит даних

Ключ і функція запиту — разом, у фабриці. Компоненти не пишуть ключі руками:

```ts
// entities/lesson/api/lesson.queries.ts
export const lessonQueries = {
  all: () => ['lessons'] as const,
  detail: (lessonId: string) =>
    queryOptions({
      queryKey: [...lessonQueries.all(), 'detail', lessonId] as const,
      queryFn: ({ signal }) => fetchLesson(lessonId, signal),
    }),
}
```

`fetchLesson` робить запит через обгортку в `shared/api` і повертає дані, перевірені схемою.

Сторінки завантажуються окремими частинами (`lazy` у `app/routes`): відкриваючи список уроків, користувач не завантажує плеєр.

У розробці Vite перенаправляє `/api` на `localhost:3000` (`server.proxy`), тому адреса API в коді однакова всюди, а CORS локально не потрібен.

Мутації (`useMutation`) лежать поруч із місцем використання — у `pages/*/api` або `features/*/api`. Після успіху оновлюємо дані через `queryClient.invalidateQueries`.

### Стор

```ts
// pages/lesson/model/lesson-session.store.ts (скорочено)
export const useLessonSessionStore = create<LessonSessionState>()(
  persist((): LessonSessionState => ({ sessions: {} }), {
    name: 'englishpath:lesson-session',
    version: 1,
    merge: mergePersisted(SavedSessions), // схема Zod
  }),
)

export function useSession(lessonId: string): LessonSession {
  return useLessonSessionStore(
    (state) => state.sessions[lessonId] ?? EMPTY_SESSION,
  )
}

export function markWordsSeen(lessonId: string, count: number): void {
  update(lessonId, (session) => ({
    ...session,
    wordsSeen: Math.max(session.wordsSeen, count),
  }))
}
```

- Один стор — одна задача. Загального `useAppStore` немає.
- Компоненти беруть хуки й функції (`useSession`, `markWordsSeen`), а не сам стор: тоді його можна замінити запитом до API.
- Селектор повертає те саме посилання, якщо дані не змінилися. Новий об'єкт у селекторі (`?? {}`) спричиняє нескінченний рендер, тому порожнє значення — константа. Для вибірки кількох полів — `useShallow`.
- `persist` завжди має `version` і перевірку схемою через `mergePersisted`: пошкоджені дані ігноруємо, застосунок починає з початкового стану. Змінили форму даних — піднімаємо версію і додаємо `migrate`.

### Форма

```tsx
// features/auth/ui/LoginForm.tsx
const {
  register,
  handleSubmit,
  setError,
  formState: { errors, isSubmitting },
} = useForm<LoginRequest>({
  resolver: zodResolver(LoginRequest), // схема з @englishpath/domain
  defaultValues: { email: '', password: '' },
})

const onSubmit = handleSubmit(async (data) => {
  try {
    await login(data)
  } catch (error) {
    setError('root', { message: errorText(error) })
  }
})
```

Клієнтська перевірка — для зручності, бекенд перевіряє ті самі дані тією самою схемою.

React Hook Form — для форм із кількома полями й відправкою. Вправа з одним полем — це `<form>` і один `useState`.

### Компонент

- Одна відповідальність. Сторінка збирає дані й блоки, блоки отримують готові props.
- Понад ~150 рядків або кілька незалежних `useEffect` — сигнал розділити.
- Логіка, яку хочеться перевірити тестом, — у функції чи хуку в `model/`, а не в JSX.
- Варіанти одного поняття — розмічене об'єднання і `switch` за `type`, а не набір прапорців `isFillGap`, `isMatchPairs`.

## Стани екрана

Кожен екран із даними має чотири стани, і всі описані в специфікації фічі:

| Стан | Що показуємо |
| --- | --- |
| Завантаження | Скелет у формі майбутнього вмісту |
| Помилка | Що сталося і кнопка «Спробувати ще раз» |
| Порожньо | Пояснення і наступна дія |
| Успіх | Вміст |

Неочікувані помилки рендеру ловить `ErrorBoundary` маршруту, тож падіння однієї сторінки не ламає застосунок.

## Доступність

- Усе, що працює мишею, працює і з клавіатури. Клікабельне — це `<button>` або `<a>`, а не `<div>`.
- Кожне поле має `<label>`. Помилка поля пов'язана з ним і має `role="alert"`.
- Правильно / неправильно — це колір **і** текст або іконка.
- Англійський текст — з `lang="en"`: так його правильно читає скринрідер.
- Розмір натискних елементів — від 44×44 px.

## Тести

Файли `*.test.ts(x)` лежать поруч із кодом. API підмінює MSW. Спільне для тестів — у `src/test`: `renderRoutes` і приклад курсу.

| Що | Як |
| --- | --- |
| Правила (`checkAnswer`, `calculateScore`) | Unit-тести в `packages/domain` |
| Логіка в `model/` | Unit-тести без рендеру |
| Компоненти з поведінкою | Testing Library: діємо як користувач, шукаємо за роллю й текстом |
| Головні сценарії | Playwright |

Не тестуємо стилі, розмітку й саму бібліотеку.
