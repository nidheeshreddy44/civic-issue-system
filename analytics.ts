import { Controller, Get, Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async stats() {
    const [totalIssues, resolvedIssues, registeredUsers] = await Promise.all([
      this.prisma.issue.count(),
      this.prisma.issue.count({ where: { status: 'RESOLVED' } }),
      this.prisma.user.count()
    ]);
    return {
      totalIssues,
      resolvedIssues,
      registeredUsers,
      resolutionRate: totalIssues ? Number(((resolvedIssues / totalIssues) * 100).toFixed(2)) : 0
    };
  }
}

@Controller('analytics')
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}
  @Get('public') stats() { return this.service.stats(); }
}
