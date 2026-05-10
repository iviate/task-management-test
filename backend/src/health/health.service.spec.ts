import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { HealthService } from './health.service';

const prismaMock = {
  $queryRaw: jest.fn(),
};

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns ok when the database is reachable', async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ result: 1 }]);

    const result = await service.check();

    expect(result).toEqual({
      status: 'ok',
      timestamp: expect.any(String) as string,
      uptime: expect.any(Number) as number,
      database: 'ok',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('throws ServiceUnavailableException when the database check fails', async () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error('database unavailable'));

    await expect(service.check()).rejects.toThrow(ServiceUnavailableException);
  });
});
