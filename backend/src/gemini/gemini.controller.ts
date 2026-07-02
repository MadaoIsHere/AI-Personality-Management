import { Body, Controller, Delete, Get, Post, UseGuards } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { ChatDto } from './dto/chat.dto';
import { DailyPlannerDto } from './dto/daily-planner.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../auth/interface/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class GeminiController {
  constructor(private readonly geminiService: GeminiService) {}

  @Post('chat')
  chat(@CurrentUser() user: AuthenticatedUser, @Body() dto: ChatDto) {
    return this.geminiService.chat(user.id, dto.message);
  }

  @Get('chat/history')
  getChatHistory(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.getChatHistory(user.id);
  }

  @Delete('chat/history')
  clearChatHistory(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.clearChatHistory(user.id);
  }

  @Post('daily-planner')
  generateDailyPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DailyPlannerDto,
  ) {
    return this.geminiService.generateDailyPlan(user.id, dto.preferences);
  }

  @Post('prioritize-tasks')
  prioritizeTasks(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.prioritizeTasks(user.id);
  }

  @Get('productivity-analysis')
  analyzeProductivity(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.analyzeProductivity(user.id);
  }

  @Get('habit-recommendations')
  recommendHabits(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.recommendHabits(user.id);
  }

  @Get('weekly-summary')
  generateWeeklySummary(@CurrentUser() user: AuthenticatedUser) {
    return this.geminiService.generateWeeklySummary(user.id);
  }
}
