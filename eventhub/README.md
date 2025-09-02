# EventHub — Full-Stack Showcase

EventHub is a **cross-platform event ticketing & check-in system** designed to demonstrate end-to-end engineering capability:
- Web (React + Vite) for organizers to manage events and tickets
- Mobile (Expo/React Native) for staff to check in attendees (ready for QR scanning and offline-first patterns)
- API (Node/Express + PostgreSQL) with **OpenAPI** contract
- Quality: tests, linting, CI, security, and performance budgets

## Architecture

```
frontend/ (React + Vite)  →  backend/ (Node/Express, OpenAPI)  →  PostgreSQL (db/ schema.sql)
mobile/ (Expo/ReactNative) →
```

- **Contracts-first**: `openapi/openapi.yaml` describes endpoints.
- **DB**: relational schema with FKs, constraints, and indexes.
- **CI**: GitHub Actions runs lint and tests.

## Quick Start

**Prereqs**: Node 20+, Docker, Docker Compose

```bash
# 1) Start Postgres
docker compose up -d db

# 2) Initialize DB
psql postgresql://postgres:postgres@localhost:5432/eventhub -f db/schema.sql
psql postgresql://postgres:postgres@localhost:5432/eventhub -f db/seed.sql

# 3) Run API
cd backend
cp .env.example .env
npm install
npm run dev

# 4) Run Web
cd ../frontend
npm install
npm run dev

# 5) Mobile (optional)
cd ../mobile
npm install
npx expo start
```

API base: `http://localhost:4000`  
Web app: `http://localhost:5173`

## Testing
- API unit/integration: Vitest + Supertest
- Web E2E: Playwright (scaffold-ready)
- Lint/format: ESLint + Prettier

## Performance & Accessibility
- Lighthouse budget (`frontend/budgets.json`)
- Future: Playwright + Axe for a11y checks

## Security
- Helmet, CORS, rate-limiting
- Parameterized queries via node-postgres
- Secrets via `.env` (not committed)

## Roadmap (ideas to extend)
- Generate a TypeScript client from OpenAPI and share types across web/mobile
- QR generation & scanning on mobile
- Offline check-in queue with background sync
- Feature flags for experimentation
