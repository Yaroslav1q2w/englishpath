# EnglishPath

A self-study platform for learning English in Ukrainian: a clear path from A1 to B2.
Open a lesson, finish it in 45–60 minutes, know the topic is done and what comes next.

> 🚧 Early development: the site, the course map, the lesson player and the vocabulary (13 topics, 1,100+ A1–A2 words) work; accounts are next.

## Tech stack

| Part     | Technology                                             |
| -------- | ------------------------------------------------------ |
| Frontend | React 19, TypeScript (strict), Vite, React Router, TanStack Query, Zustand, Tailwind CSS, shadcn/ui |
| Backend  | Node.js 24, NestJS 12, TypeScript (strict), Zod, PostgreSQL 18 |
| Quality  | Vitest, Testing Library, MSW, Supertest, oxlint, Prettier, Steiger, GitHub Actions |
| Planned  | ORM, Redis, Docker, S3, LLM API |

## Project structure

```
frontend/          React SPA
backend/           NestJS API and content scripts
packages/domain/   Zod schemas and pure rules shared by both apps
content/           lessons, word topics and the CEFR-J word list
docs/              architecture, feature specs, technical decisions
```

## Roadmap

- **v0.1** — site with a course map and a lesson player on a NestJS API: words, grammar, reading, exercises checked on the server, lessons unlock at 80%
- **v0.2** — PostgreSQL: accounts, saved progress, study schedule and the "Today" screen, vocabulary and grammar reference
- **v0.3** — spaced repetition, audio (TTS) and background jobs, email reminders
- **v0.4** — Docker, CI/CD, cloud deploy with a custom domain, S3 for media
- **v0.5** — AI: translation checking with explanations in Ukrainian, lesson generation pipeline
- **v1.0** — public beta: onboarding, PWA

## Getting started

Requirements: Node.js 24+, PostgreSQL 18.

```bash
npm install                            # from the repository root
cp backend/.env.example backend/.env   # set DATABASE_URL if needed

createdb englishpath
for file in backend/src/database/migrations/*.sql; do
  psql -d englishpath -v ON_ERROR_STOP=1 -1 -f "$file" || break
done
npm run words:import -w backend        # words and topics

npm run dev                            # site: http://localhost:5173, API: http://localhost:3000
```

The e2e tests need their own database: `createdb englishpath_test`. They erase it on every run.

## Commands

Run from the repository root. Add `-w frontend`, `-w backend` or `-w packages/domain` to run a script in one workspace, e.g. `npm test -w packages/domain`.

| Command                               | What it does                                        |
| ------------------------------------- | --------------------------------------------------- |
| `npm run dev`                         | Site, API and shared package with reload            |
| `npm run check`                       | Everything CI checks: build, lint, format, types, tests |
| `npm run build`                       | Build all workspaces                                |
| `npm run format`                      | Format all workspaces                               |
| `npm run content:validate -w backend` | Validate lessons and word topics                    |
| `npm run words:import -w backend`     | Load words and topics into the database             |

## Credits

CEFR levels of the words: [CEFR-J Wordlist 1.5](http://www.cefr-j.org/download.html), compiled by Yukio Tono, Tokyo University of Foreign Studies.

## Docs (Ukrainian)

- [docs/architecture.md](docs/architecture.md) — system overview, repository structure, how features are built
- [docs/frontend.md](docs/frontend.md) — frontend stack, state management, Feature-Sliced Design
- [docs/backend.md](docs/backend.md) — backend stack, layers, API contracts, security
- [docs/data-model.md](docs/data-model.md) — database tables, keys and constraints
- [docs/design.md](docs/design.md) — colors, typography, components, screens
- [docs/specs/](docs/specs/) — feature specs
- [docs/lesson-format.md](docs/lesson-format.md) — lesson JSON format
- [docs/decisions.md](docs/decisions.md) — technical decisions and why
