# HealthCare Directory

npm-workspaces monorepo.

```
apps/
  frontend/   Next.js 16 + TypeScript + Tailwind  (http://localhost:3000)
  backend/    Node.js + Express 5 + TypeScript    (http://localhost:4000)
packages/
  shared/     Types shared by frontend and backend (@healthcare/shared)
```

## Getting started

```bash
npm install
npm run dev        # builds shared, then runs shared (watch), backend, and frontend together
```

Env files: copy `apps/backend/.env.example` → `apps/backend/.env` and `apps/frontend/.env.example` → `apps/frontend/.env.local`.

## Scripts (from the root)

| Script              | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Run everything in watch mode         |
| `npm run dev:frontend`   | Frontend only                        |
| `npm run dev:backend`   | Backend only                         |
| `npm run build`     | Build shared → backend → frontend             |
| `npm run typecheck` | Typecheck every workspace            |
| `npm run lint`      | Lint every workspace that has a lint |

Add a dependency to one app: `npm install <pkg> -w @healthcare/backend`.
