import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

type HealthResponse = {
  status: 'ok';
  timestamp: string;
  uptime: number;
  database: 'ok';
};

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const anyString = expect.any(String) as string;
  const anyNumber = expect.any(Number) as number;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/health (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);
    const body = response.body as unknown as HealthResponse;

    expect(body).toEqual({
      status: 'ok',
      timestamp: anyString,
      uptime: anyNumber,
      database: 'ok',
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
