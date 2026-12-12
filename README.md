# EnglishPath

A self-study platform for learning English in Ukrainian: a clear path from A1 to B2.
Open a lesson, finish it in 45–60 minutes, know the topic is done and what comes next.

> 🚧 Early development: project foundation and lesson format are in place, the lesson player is next.

## Tech stack

| Part     | Technology                                             |
| -------- | ------------------------------------------------------ |
| Frontend | React 19, TypeScript (strict), Vite                    |
| Backend  | Node.js 24, NestJS 12, TypeScript (strict), Zod        |
| Quality  | oxlint, Prettier, Vitest, Supertest, GitHub Actions    |
| Planned  | PostgreSQL, ORM + migrations, Redis, Docker, S3, LLM API |

## Project structure

```
frontend/   React SPA
backend/    NestJS API and content scripts
content/    lesson JSON files
docs/       architecture, feature specs, technical decisions
```

## Roadmap

- **v0.1** — lesson player without a backend: course map, words, grammar, reading, exercises, 80% pass rule
- **v0.2** — NestJS + PostgreSQL: lessons API, accounts, saved progress, server-side answer checking
- **v0.3** — spaced repetition, audio (TTS) and background jobs, email reminders
- **v0.4** — Docker, CI/CD, cloud deploy with a custom domain, S3 for media
- **v0.5** — AI: translation checking with explanations in Ukrainian, lesson generation pipeline
- **v1.0** — public beta: onboarding, "Today" screen, PWA

## Getting started

Requirements: Node.js 24+.

```bash
# frontend → http://localhost:5173
cd frontend
npm install
npm run dev

# backend → http://localhost:3000 (health check: /health)
cd backend
npm install
npm run start:dev
```

## Commands

|                  | `frontend/`         | `backend/`                         |
| ---------------- | ------------------- | ---------------------------------- |
| Dev server       | `npm run dev`       | `npm run start:dev`                |
| Tests            | —                   | `npm test` / `npm run test:e2e`    |
| Lint             | `npm run lint`      | `npm run lint`                     |
| Format           | `npm run format`    | `npm run format`                   |
| Type check       | `npm run typecheck` | `npm run typecheck`                |
| Build            | `npm run build`     | `npm run build`                    |
| Validate lessons | —                   | `npm run content:validate`         |

## Docs (Ukrainian)

- [docs/architecture.md](docs/architecture.md) — system overview, repository structure, how features are built
- [docs/frontend.md](docs/frontend.md) — frontend stack, state management, Feature-Sliced Design
- [docs/backend.md](docs/backend.md) — backend stack, layers, API contracts, security
- [docs/specs/](docs/specs/) — feature specs
- [docs/lesson-format.md](docs/lesson-format.md) — lesson JSON format
- [docs/decisions.md](docs/decisions.md) — technical decisions and why
