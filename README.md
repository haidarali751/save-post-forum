# Saved Posts Forum: Project & Navigation Guide

This project is a full-stack, monorepo discussion forum application implementing course discussion feeds and a user-specific "Saved Posts" bookmarking system (with soft deletes). 

It is split into two packages:
- **`backend/`**: An Express server written in TypeScript utilizing Prisma ORM to interact with a PostgreSQL database.
- **`frontend/`**: A Next.js App Router workspace utilizing React Query for client state/cache and Vanilla CSS for layout and animations.

---

## Environment setup

Copy the example env files before running locally:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

| File | Purpose |
|------|---------|
| `.env` | Shared DB credentials + backend vars (used by Docker Compose) |
| `backend/.env` | `DATABASE_URL` for Prisma/backend |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` for frontend API calls |

---

## Running with Docker (DB only)

Docker Compose in this repo is currently used to run **PostgreSQL only**.  
Backend and frontend run locally via Node.

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose v2)

### Start database
```bash
docker compose up db -d
```

Docker Compose will:
1. Spin up a **PostgreSQL 16** container and wait until it is healthy.
2. Expose it on host port **5433**.

| Service  | URL                    |
|----------|------------------------|
| Postgres | localhost:5433         |

### Stop and clean up
```bash
# Stop containers (data volume is preserved)
docker compose down

# Stop and wipe DB volume
docker compose down -v
```

### Rebuild/restart DB container
```bash
docker compose up db -d --build
```

---

## 🛠️ Running Locally (App local, DB in Docker)

### Prerequisites
* **Node.js** (v18.0 or later, v22.14.0 is active)
* **Docker** (to run PostgreSQL on port `5433`)

### 1. Start Database + Backend
Navigate to the `backend/` directory:
```bash
cd ..
docker compose up db -d

cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
* **Env Config:** root `.env` and `backend/.env` include `DATABASE_URL` for local DB on `localhost:5433`.
* **Dev URL:** http://localhost:4000
* **Test Command:** `npm test` runs unit + integration tests via Vitest & Supertest.

### 2. Frontend client Setup & Start
Navigate to the `frontend/` directory (in a separate terminal):
```bash
cd frontend
npm install
npm run dev
```
* **Dev URL:** http://localhost:3000 (or on the local network like `192.168.*.*:3000`)

---

## 🧭 How to Navigate the Frontend (UI Flow)

### 1. Landing & Authentication
* **Home Page:** Opening `http://localhost:3000` renders a landing login screen.
* **Quick Login Buttons:** We provided quick action buttons:
  * **Alice Smith:** Enrolled in courses CS-101 and CS-102.
  * **Bob Johnson:** Enrolled in courses CS-102 and CS-201.
  * **Charlie Brown:** Enrolled in course CS-101.
* **Custom Sign-In Form:** Key in seed emails (e.g. `alice@example.com`, `bob@example.com`) and the default password `password123` to log in manually.

### 2. Discussion Feed & Course Selector
* After logging in, you will land on the **Discussion Feed** tab.
* **Sidebar Course Selection:** List of enrolled courses is displayed in the left panel. Selecting a course loads its relative discussion posts thread on the right.
* **Authorization Check:**
  * By default, students can only view and select courses they are enrolled in.
  * If a user tries to forge a URL or hit endpoint parameters for an unenrolled course, they will see a **403 Forbidden** alert box on the UI.

### 3. Bookmarking / Saving Posts
* **Save/Bookmark Button:** Click the outlined Bookmark ribbon icon (`Bookmark`) below any post. The button turns indigo and changes label to `Saved`.
* **Idempotency & Soft Deletes:**
  * Clicking it twice maintains its status.
  * Clicking the `Saved` button unsaves the post, setting a `deletedAt` timestamp in the database (preserving bookmark history). Saving it again reactivates the record.
* **Dynamic Pluralization:** The UI dynamically adjusts labels next to the bookmark button depending on active saves:
  * `0 bookmarks`
  * `1 bookmark`
  * `3 bookmarks`

### 4. Saved Bookmarks Page
* Click **Saved Bookmarks** from the top header.
* This renders a list of *only your* bookmarked posts across all enrolled courses (ordered by bookmark timestamp, newest first).
* Cards display a purple tag identifying the course origin (e.g. `Course: CS-102`).
* Unsaving a post here immediately removes it from the list. If no bookmarks remain, an interactive empty state graphic appears.

### 5. Multi-Language Switcher (i18n)
* Locate the **EN | ES** toggler in the top right of the navigation header.
* Clicking **ES** (Spanish) translates strings on-the-fly (dynamic client hydration):
  * Navigation links: `Feed de Discusión` and `Marcadores Guardados`.
  * Alerts, buttons, empty placeholders, and pluralization words (e.g., `1 marcador` vs `2 marcadores`).
* Selected language is persisted in `localStorage`.

### 6. Sign Out
* Click the red log-out icon button in the header to clear user cookies/localStorage and redirect to the login screen.

---

## 📡 Backend API Endpoints (Port 4000)

All endpoints (except login) require a stateless JWT token passed via the `Authorization: Bearer <TOKEN>` header or a browser cookie named `token`.

### 🔑 Authentication Routes
* **`POST /api/auth/login`**: Authenticate credentials.
  * **Payload:** `{ "email": "...", "password": "..." }`
  * **Returns:** `{ "token": "JWT...", "user": { "id": 1, "email": "...", "name": "..." } }`
* **`GET /api/auth/me`**: Get current verify payload.

### 📚 Course Routes
* **`GET /api/courses`**: Get all courses open to the authenticated User.
  * **Returns:** `[{ "id": 1, "title": "CS-101" }]`

### 💬 Discussion Posts Feed
* **`GET /api/courses/:courseId/posts?page=N&limit=K`**: Returns course feed posts.
  * **Authorization:** Restricts with `403 Forbidden` if student is not enrolled.
  * **Query Params:** `page` (default `1`), `limit` (default `10`).
  * **Response Format:**
    ```json
    {
      "posts": [
        {
          "id": 1,
          "content": "...",
          "createdAt": "...",
          "authorId": 2,
          "courseId": 1,
          "hasSaved": true,
          "savesCount": 2,
          "author": { "id": 2, "name": "...", "email": "..." }
        }
      ],
      "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
    }
    ```

### 🔖 Bookmarking Operations
* **`POST /api/posts/:postId/save`**: Bookmark a post (Idempotent; resets `deletedAt` for soft-deletes).
  * **Response:** `200 OK` (or `403 Forbidden` if post is from an unenrolled course).
* **`DELETE /api/posts/:postId/save`**: Unsave a post (performs a soft delete by setting `deletedAt`).
  * **Response:** `200 OK`.

### 📂 User Bookmarks
* **`GET /api/users/:userId/saved?page=N&limit=K`**: Returns paginated saved posts for a student.
  * **Authorization:** Restricts with `403 Forbidden` if `:userId` does not match the authenticated student.
