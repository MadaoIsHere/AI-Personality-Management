import { Injectable } from '@nestjs/common';
import { TaskStatus, GoalStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { GeminiService } from '../gemini/gemini.service';
import { AnalyticsOverviewEntity } from './entities/analytics.entity';
import { IWeeklyTrendPoint } from './interface/analytics.interface';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private geminiService: GeminiService,
  ) {}

  async getOverview(userId: string): Promise<AnalyticsOverviewEntity> {
    const [tasks, goals, habits, notes] = await Promise.all([
      this.prisma.task.findMany({ where: { userId } }),
      this.prisma.goal.findMany({ where: { userId, status: GoalStatus.ACTIVE } }),
      this.prisma.habit.findMany({ where: { userId } }),
      this.prisma.note.count({ where: { userId } }),
    ]);

    const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;
    const avgStreak = habits.length
      ? habits.reduce((sum, h) => sum + h.streak, 0) / habits.length
      : 0;

    return new AnalyticsOverviewEntity({
      tasksCompleted: completed,
      tasksTotal: tasks.length,
      completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
      activeGoals: goals.length,
      habitStreakAvg: Math.round(avgStreak * 10) / 10,
      notesCreated: notes,
    });
  }

  async getWeeklyTrend(userId: string): Promise<IWeeklyTrendPoint[]> {
    const points: IWeeklyTrendPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      day.setHours(0, 0, 0, 0);
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      const count = await this.prisma.task.count({
        where: {
          userId,
          status: TaskStatus.DONE,
          completedAt: { gte: day, lt: nextDay },
        },
      });

      points.push({ date: day.toISOString().split('T')[0], tasksCompleted: count });
    }
    return points;
  }

  // Delegates to Gemini for AI-powered narrative analysis
  async getAiInsights(userId: string) {
    return this.geminiService.analyzeProductivity(userId);
  }
}
