import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthCheckResponse, HealthService } from './health.service';

const healthServiceMock = {
  check: jest.fn(),
};

describe('HealthController', () => {
  let controller: HealthController;

  const healthResponse: HealthCheckResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: 10,
    database: 'ok',
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: healthServiceMock,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns health status from the service', async () => {
    healthServiceMock.check.mockResolvedValue(healthResponse);

    await expect(controller.check()).resolves.toEqual(healthResponse);

    expect(healthServiceMock.check).toHaveBeenCalledTimes(1);
  });
});
