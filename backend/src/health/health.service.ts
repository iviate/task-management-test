import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type HealthCheckResponse = {
  status: 'ok';
  timestamp: string;
  uptime: number;
  database: 'ok';
};

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResponse> {
    try {
      // The health check verifies the application can reach the database without
      // depending on task data, so deployment/runtime probes catch DB outages.
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'ok',
      };
    } catch {
      throw new ServiceUnavailableException('Database health check failed');
    }
  }
}
