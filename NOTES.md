# NOTES.md

## Setup Steps

### Prerequisites
- Node.js (v20+ recommended)
- Docker (for PostgreSQL)

### Install
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Start database (Docker)
```bash
cd ..
docker-compose up db -d
```

### Migrate + seed
```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### Run backend
```bash
cd backend
npm run dev
```

### Run frontend
```bash
cd frontend
npm run dev
```

### Run tests
```bash
cd backend
npm test
```


## Key Design Decisions

### Data model
- `Save` uses a unique composite key `@@unique([userId, postId])` to prevent duplicate saves.
- Soft delete is implemented using `deletedAt` on `Save` to preserve bookmark history.
- Re-saving a previously unsaved post reactivates the same `Save` row (`deletedAt -> null`) rather than creating a new row.

### Authorization
- Protected forum routes use `authMiddleware` and return `401` when token is missing/invalid.
- Course feed and save action enforce enrollment boundaries (`403` for unenrolled course access).
- Saved list endpoint enforces ownership (`/users/:userId/saved` only for current user).

### Saved flags and counts
- Feed and saved list return hydrated post data with:
  - `hasSaved` for current user
  - `savesCount` for active saves (`deletedAt: null`)

### Business logic layering
- Save/unsave core rules are extracted to a pure module (`src/domain/save-logic.ts`) and unit-tested:
  - create / reactivate / noop behavior for save
  - active-save requirement for unsave

### Client state
- React Query manages server state for feed, courses, and saved posts.
- Bookmark toggle uses optimistic cache updates with rollback on error to avoid visible UI flicker.
- After mutation, related queries are invalidated for eventual consistency.

### i18n
- User-facing strings are centralized in message catalogs for English and Spanish.
- Pluralization is handled for bookmark counts (`0/1/n` forms).


## Trade-offs / Intentional Scope Choices

- Authentication is implemented with a lightweight login/token flow instead of a full identity system (per assignment guidance).
- API is built with Express + Prisma (accepted substitute) instead of Elysia + Drizzle.
- Unit tests are focused on save/unsave business rules, while broader route behavior is covered by integration tests.
- Moderator role capabilities are not implemented in this iteration.


## What I Would Do Next With Another Day

1. Add moderator role support (cross-course visibility + post removal) with role-based authorization tests.
2. Split route handlers into explicit service/use-case layer for cleaner dependency injection and easier testing.
3. Add stronger mutation concurrency handling (e.g., rapid repeated toggles) and more optimistic update tests.
4. Improve deployment readiness:
   - environment-specific config
   - CORS by env
   - hosted Postgres + reproducible deploy scripts
5. Add API schema validation (request/response) consistently across all endpoints.

