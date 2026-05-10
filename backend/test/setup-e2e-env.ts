// E2E tests must never mutate the developer database. This setup file runs
// before test modules are loaded, so AppModule and PrismaService read test.db.
process.env.DATABASE_URL = 'file:./test.db';
