# Full-Stack Developer Technical Challenge

**Author:** [Your Name]

A task-management app built with Django (backend) and Next.js (frontend), with PostgreSQL and Docker.

---

## Requirements implemented

- **Django app:** CRUD for Tasks (Title, Description, Status: Pending / In Progress / Completed, Due Date).
- **Authentication:** Custom user login. Users see only their own tasks (filtered by owner).
- **Frontend:** Tailwind CSS, simple and responsive UI.
- **Database:** PostgreSQL.
- **Containerization:** Docker Compose with separate containers for Django (`web`), PostgreSQL (`db`), and Nginx (reverse proxy).
- **Extras:** Pytest-style tests (“user sees only own tasks”); REST API documented via drf-spectacular (Swagger/OpenAPI at `/api/docs/`).

---

## Setup and run

### Prerequisites

- Docker and Docker Compose
- (Optional) Node 20+ and Python 3.12+ for local dev without Docker

### Build and run with Docker

1. Clone the repo and from the **project root** (where `docker-compose.yml` lives) run:

   ```bash
   docker compose up --build
   ```

2. On first run, migrations are applied automatically. To create a superuser:

   ```bash
   docker compose exec web python manage.py createsuperuser
   ```

3. **Access in the browser**

   - **App (Next.js):** [http://localhost](http://localhost)
   - **Django API:** [http://localhost/api/v1/](http://localhost/api/v1/)
   - **Swagger/OpenAPI docs:** [http://localhost/api/docs/](http://localhost/api/docs/)
   - **Django Admin:** [http://localhost/admin/](http://localhost/admin/)

### Traffic flow

- **Browser → Nginx (port 80)**  
  Nginx is the single entry point.
- **`/api/` and `/admin/`** → Nginx proxies to the **Django** container (`web:8000`).
- **All other paths** (e.g. `/`, `/tasks`, `/login`) → Nginx proxies to the **Next.js** container (`frontend:3000`).

So: API and admin go to Django; the rest is served by the Next.js frontend.

---

## Running without Docker (local dev)

### Backend (Django)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # or `.venv\Scripts\activate` on Windows
pip install -r requirements.txt
export DATABASE_URL="postgres://postgres:postgres@localhost:5432/tasks_db"  # or set POSTGRES_* / use .env
python manage.py migrate
python manage.py runserver
```

API base: `http://localhost:8000`. OpenAPI: `http://localhost:8000/api/docs/`.

### Frontend (Next.js)

```bash
cd frontend
npm install
export NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Database (PostgreSQL)

Start Postgres (e.g. locally or via Docker) and ensure `tasks_db` exists and `DATABASE_URL` (or `POSTGRES_*`) points to it.

---

## Running tests

From the project root:

```bash
docker compose exec web python manage.py test apps.tasks.tests
```

Or locally:

```bash
cd backend
python manage.py test apps.tasks.tests
```

Tests include: listing returns only the current user’s tasks, retrieving another user’s task returns 404, and create sets the correct owner.

---

## Project structure

### Backend (`backend/`)

- **`config/`** – Django project: `settings/` (base, dev, prod), root `urls.py`, `api_urls.py`, `wsgi.py` / `asgi.py`.
- **`apps/core/`** – Shared app: custom `User` model, base serializers/views, auth endpoints (login, register, me, logout). Token auth via DRF.
- **`apps/tasks/`** – Tasks app: `Task` model (owner, title, description, status, due_date), `TaskReadSerializer` / `TaskWriteSerializer`, `TaskViewSet` with `get_queryset()` filtering by `request.user`. REST routes under `/api/v1/tasks/`.
- **Database:** PostgreSQL via `DATABASE_URL` or `POSTGRES_*` env vars.
- **API:** DRF; drf-spectacular for OpenAPI at `/api/schema/` and `/api/docs/`.

### Frontend (`frontend/`)

- **`app/`** – Next.js App Router: `(auth)/login/`, `(auth)/register/`, `tasks/` (list), `tasks/new/`, `tasks/[id]/` (edit).
- **`lib/api/core/client.ts`** – Axios singleton with `baseURL` from `NEXT_PUBLIC_API_URL` and `Authorization: Token …` interceptor.
- **`lib/api/clients/`** – `auth.ts` and `tasks.ts` calling `/api/v1/auth/` and `/api/v1/tasks/`.
- **`lib/hooks/api/use-tasks.ts`** – React Query hooks: `useTasks`, `useTask(id)`, `useCreateTask`, `useUpdateTask`, `useDeleteTask`; query keys in `lib/core/query-keys.ts`.
- **Styling:** Tailwind only; layout is responsive.

### Docker

- **`db`** – Postgres 16, volume for persistence.
- **`web`** – Django (gunicorn); depends on `db`; env from `docker-compose` for DB and `SECRET_KEY`.
- **`frontend`** – Next.js production build; `NEXT_PUBLIC_API_URL` set at build time for browser calls to `http://localhost`.
- **`nginx`** – Reverse proxy: `/api/`, `/admin/` → `web`; everything else → `frontend`.

---

## Approach summary

- **Auth:** Token-based (DRF `TokenAuthentication`). Login/register return a token; frontend stores it and sends `Authorization: Token <key>` so all task endpoints are user-scoped.
- **Tasks:** Every task has an `owner` FK to the user. `TaskViewSet.get_queryset()` uses `Task.objects.filter(owner=request.user)` so users only see and change their own tasks.
- **API design:** Read vs write serializers; ViewSet uses read serializer for list/retrieve and for responses of create/update/partial_update.
- **Frontend:** One API client, per-resource clients, and React Query for cache and invalidation. Login/register set token and redirect to `/tasks`; unauthenticated access to `/tasks` redirects to `/login`.

Replace `[Your Name]` in this README with your own name when submitting.
