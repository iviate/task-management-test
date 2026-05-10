# Frontend

React + Vite frontend for the Task Management Application.

For the full project overview, requirements checklist, and backend setup, see the root `README.md`.

## Setup

```bash
npm install
copy .env.example .env
npm run dev
```

## Environment

See `.env.example`.

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Scripts

```bash
npm run dev
npx tsc --noEmit
npm run lint
npm run build
```

## Notes

- API calls are centralized in `src/api/tasksApi.ts`.
- Shared task state is managed with Zustand in `src/stores/taskStore.ts`.
- Task creation and editing both use `src/components/TaskForm.tsx`.
- Task form validation uses React Hook Form with the Zod schema in `src/schemas/taskFormSchema.ts`.
