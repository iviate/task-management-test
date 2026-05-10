# Task Management Application

A fullstack task management application built from the Fullstack Developer Test requirements. The project includes a NestJS REST API, Prisma/SQLite persistence, and a React frontend with Zustand state management.

## Tech Stack

- Backend: NestJS, Prisma, SQLite, class-validator, Swagger
- Frontend: React, TypeScript, Vite, Tailwind CSS, Zustand, Axios, React Hook Form, Zod
- Tooling: ESLint, TypeScript, Jest

## Features

- Create tasks with title, optional description, and status
- List all active tasks
- Filter tasks by status
- Update tasks through `PUT /tasks/:id`
- Edit task title, description, and status from the shared task form
- Validate frontend task form input with React Hook Form and Zod
- Change task status from the task list
- Prevent deleting the task currently being edited
- Delete tasks with a reusable SweetAlert confirmation dialog
- Soft delete tasks by setting `deletedAt`
- Basic validation and readable API error messages
- Health check endpoint with database connectivity check
- Swagger API documentation at `/api/docs`
- Backend unit and e2e tests with an isolated SQLite test database

## Requirements Checklist

- `GET /tasks`: implemented
- `POST /tasks`: implemented
- `PUT /tasks/:id`: implemented
- `DELETE /tasks/:id`: implemented as soft delete
- `GET /health`: implemented with database check
- Task fields: `id`, `title`, `description`, `status`, `createdAt`, `updatedAt`
- Optional status filter: implemented with `GET /tasks?status=TODO`
- Basic validation: implemented with NestJS `ValidationPipe` and DTOs
- Frontend task list: implemented
- Frontend create form: implemented
- Frontend form validation: implemented with React Hook Form and Zod
- Frontend update status/delete: implemented
- Frontend full task edit: implemented through `TaskForm`
- Zustand state management: implemented
- Bonus soft delete: implemented with `deletedAt`

## Environment

Create environment files from each app's local example file. The backend and frontend read `.env` from their own folder.

Backend `backend/.env.example`:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

Frontend `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Do not commit real `.env` files or local SQLite database files.

E2E tests do not use `dev.db`. Jest sets `DATABASE_URL=file:./test.db` in `backend/test/setup-e2e-env.ts`, and `backend/test/setup-e2e-db.ts` creates/cleans the small SQLite test schema automatically.

## Setup

Install dependencies:

```bash
cd backend
npm install
copy .env.example .env

cd ../frontend
npm install
copy .env.example .env
```

Prepare the database:

```bash
cd backend
npx prisma migrate dev
```

Run the backend:

```bash
cd backend
npm run start:dev
```

Run the frontend:

```bash
cd frontend
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`
- Swagger docs: `http://localhost:3000/api/docs`
- Health check: `http://localhost:3000/health`

## Project Structure

```txt
backend/
  prisma/                  Prisma schema and migrations
  src/health/              Health check endpoint, service, and unit tests
  src/prisma/              Prisma module/service
  src/tasks/               Task DTOs, controller, service, and unit tests
  test/                    E2E tests and isolated test database setup

frontend/
  src/api/                 Axios API client
  src/components/          Task form, list, filter, and status badge
  src/schemas/             Zod schemas for frontend form validation
  src/stores/              Zustand task store
  src/types/               Shared frontend task types
  src/utils/               Reusable confirmation dialog helper
```

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/tasks` | List active tasks |
| `GET` | `/tasks?status=TODO` | List active tasks filtered by status |
| `GET` | `/tasks/:id` | Get one active task |
| `POST` | `/tasks` | Create a task |
| `PUT` | `/tasks/:id` | Replace editable task fields with a complete payload |
| `DELETE` | `/tasks/:id` | Soft delete a task |
| `GET` | `/health` | Check application and database health |

Create task payload:

```json
{
  "title": "Write README",
  "description": "Document setup and API usage",
  "status": "TODO"
}
```

Update task payload:

```json
{
  "title": "Write professional README",
  "description": "Document setup, API usage, and verification",
  "status": "IN_PROGRESS"
}
```

Valid statuses:

- `TODO`
- `IN_PROGRESS`
- `DONE`

Health response:

```json
{
  "status": "ok",
  "timestamp": "2026-05-10T10:00:00.000Z",
  "uptime": 120.45,
  "database": "ok"
}
```

## Verification

Backend:

```bash
cd backend
npx tsc --noEmit
npm run lint
npm test -- --runInBand
npm run test:e2e
```

Frontend:

```bash
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

## Testing Notes

- Unit tests cover the task service/controller and health service/controller.
- E2E tests cover task API behavior through a real Nest application and `supertest`.
- E2E tests use `backend/prisma/test.db`, not `backend/prisma/dev.db`.
- Local SQLite files are ignored by Git through `backend/.gitignore`.
