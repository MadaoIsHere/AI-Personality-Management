import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../auth/interface/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getOverview(user.id);
  }

  @Get('weekly-trend')
  getWeeklyTrend(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getWeeklyTrend(user.id);
  }

  @Get('ai-insights')
  getAiInsights(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getAiInsights(user.id);
  }
}
