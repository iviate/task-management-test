# Backend

NestJS REST API for the Task Management Application.

For the full project overview, requirements checklist, and frontend setup, see the root `README.md`.

## Setup

```bash
npm install
copy .env.example .env
npx prisma migrate dev
npm run start:dev
```

## Environment

See `.env.example`.

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

## API Docs

Swagger is available after the backend starts:

```txt
http://localhost:3000/api/docs
```

Health check:

```txt
http://localhost:3000/health
```

## Scripts

```bash
npm run start:dev
npx tsc --noEmit
npm run lint
npm test -- --runInBand
npm run test:e2e
```

## Testing

- Unit tests cover the task service/controller and health service/controller.
- E2E tests use `prisma/test.db`, not `prisma/dev.db`.
- The e2e setup files create and clean the small SQLite test schema automatically.
