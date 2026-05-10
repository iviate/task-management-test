import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TaskStatus } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type TaskResponse = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

describe('Tasks API (e2e)', () => {
  let app: INestApplication;
  let httpServer: unknown;
  let prisma: PrismaService;
  const anyNumber = expect.any(Number) as number;
  const anyString = expect.any(String) as string;
  const getHttpServer = () => httpServer as App;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    httpServer = app.getHttpServer();
    prisma = app.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    await prisma.task.deleteMany();
  });

  afterAll(async () => {
    await prisma.task.deleteMany();
    await app.close();
  });

  it('POST /tasks creates a task', async () => {
    const response = await request(getHttpServer())
      .post('/tasks')
      .send({
        title: 'Create e2e task',
        description: 'Created from e2e test',
        status: TaskStatus.TODO,
      })
      .expect(201);

    const body = response.body as unknown as TaskResponse;

    expect(body).toEqual(
      expect.objectContaining({
        id: anyNumber,
        title: 'Create e2e task',
        description: 'Created from e2e test',
        status: TaskStatus.TODO,
        createdAt: anyString,
        updatedAt: anyString,
        deletedAt: null,
      }),
    );
  });

  it('POST /tasks returns 400 when title is empty', async () => {
    await request(getHttpServer())
      .post('/tasks')
      .send({
        title: '',
        status: TaskStatus.TODO,
      })
      .expect(400);
  });

  it('GET /tasks returns active tasks', async () => {
    await prisma.task.create({
      data: {
        title: 'Visible task',
        status: TaskStatus.TODO,
      },
    });

    const response = await request(getHttpServer()).get('/tasks').expect(200);
    const body = response.body as unknown as TaskResponse[];

    expect(body).toHaveLength(1);
    expect(body[0]).toEqual(
      expect.objectContaining({
        title: 'Visible task',
        status: TaskStatus.TODO,
        deletedAt: null,
      }),
    );
  });

  it('GET /tasks filters tasks by status', async () => {
    await prisma.task.createMany({
      data: [
        {
          title: 'Todo task',
          status: TaskStatus.TODO,
        },
        {
          title: 'Done task',
          status: TaskStatus.DONE,
        },
      ],
    });

    const response = await request(getHttpServer())
      .get('/tasks')
      .query({ status: TaskStatus.DONE })
      .expect(200);
    const body = response.body as unknown as TaskResponse[];

    expect(body).toHaveLength(1);
    expect(body[0]).toEqual(
      expect.objectContaining({
        title: 'Done task',
        status: TaskStatus.DONE,
      }),
    );
  });

  it('GET /tasks/:id returns one task', async () => {
    const task = await prisma.task.create({
      data: {
        title: 'Find me',
        status: TaskStatus.TODO,
      },
    });

    const response = await request(getHttpServer())
      .get(`/tasks/${task.id}`)
      .expect(200);
    const body = response.body as unknown as TaskResponse;

    expect(body).toEqual(
      expect.objectContaining({
        id: task.id,
        title: 'Find me',
        status: TaskStatus.TODO,
      }),
    );
  });

  it('GET /tasks/:id returns 400 for invalid id', async () => {
    await request(getHttpServer()).get('/tasks/abc').expect(400);
  });

  it('GET /tasks/:id returns 404 for missing task', async () => {
    await request(getHttpServer()).get('/tasks/999999').expect(404);
  });

  it('PUT /tasks/:id updates a task with a complete payload', async () => {
    const task = await prisma.task.create({
      data: {
        title: 'Old title',
        description: 'Old description',
        status: TaskStatus.TODO,
      },
    });

    const response = await request(getHttpServer())
      .put(`/tasks/${task.id}`)
      .send({
        title: 'New title',
        description: 'New description',
        status: TaskStatus.IN_PROGRESS,
      })
      .expect(200);
    const body = response.body as unknown as TaskResponse;

    expect(body).toEqual(
      expect.objectContaining({
        id: task.id,
        title: 'New title',
        description: 'New description',
        status: TaskStatus.IN_PROGRESS,
      }),
    );
  });

  it('PUT /tasks/:id returns 400 when title is missing', async () => {
    const task = await prisma.task.create({
      data: {
        title: 'Needs full update payload',
        status: TaskStatus.TODO,
      },
    });

    await request(getHttpServer())
      .put(`/tasks/${task.id}`)
      .send({
        description: 'Missing title',
        status: TaskStatus.DONE,
      })
      .expect(400);
  });

  it('PUT /tasks/:id returns 400 when status is missing', async () => {
    const task = await prisma.task.create({
      data: {
        title: 'Needs status',
        status: TaskStatus.TODO,
      },
    });

    await request(getHttpServer())
      .put(`/tasks/${task.id}`)
      .send({
        title: 'Missing status',
        description: 'This should fail',
      })
      .expect(400);
  });

  it('PUT /tasks/:id returns 400 for invalid id', async () => {
    await request(getHttpServer())
      .put('/tasks/abc')
      .send({
        title: 'Invalid id',
        status: TaskStatus.DONE,
      })
      .expect(400);
  });

  it('PUT /tasks/:id returns 404 for missing task', async () => {
    await request(getHttpServer())
      .put('/tasks/999999')
      .send({
        title: 'Missing task',
        description: 'This task does not exist',
        status: TaskStatus.DONE,
      })
      .expect(404);
  });

  it('DELETE /tasks/:id soft deletes a task', async () => {
    const task = await prisma.task.create({
      data: {
        title: 'Delete me',
        status: TaskStatus.TODO,
      },
    });

    const deleteResponse = await request(getHttpServer())
      .delete(`/tasks/${task.id}`)
      .expect(200);
    const deleteBody = deleteResponse.body as unknown as TaskResponse;

    expect(deleteBody).toEqual(
      expect.objectContaining({
        id: task.id,
        deletedAt: anyString,
      }),
    );

    await request(getHttpServer()).get(`/tasks/${task.id}`).expect(404);

    const listResponse = await request(getHttpServer())
      .get('/tasks')
      .expect(200);
    const listBody = listResponse.body as unknown as TaskResponse[];

    expect(listBody).toHaveLength(0);
  });

  it('DELETE /tasks/:id returns 400 for invalid id', async () => {
    await request(getHttpServer()).delete('/tasks/abc').expect(400);
  });

  it('DELETE /tasks/:id returns 404 for missing task', async () => {
    await request(getHttpServer()).delete('/tasks/999999').expect(404);
  });
});
