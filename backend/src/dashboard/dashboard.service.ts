import { Injectable } from '@nestjs/common';
import { TaskStatus, GoalStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { DashboardSummaryEntity } from './entities/dashboard.entity';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(userId: string, fullName: string): Promise<DashboardSummaryEntity> {
    const now = new Date();
    const hour = now.getHours();
    const greeting =
      hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';

    const [tasks, upcomingEvents, activeGoals, unreadNotifications] = await Promise.all([
      this.prisma.task.findMany({ where: { userId } }),
      this.prisma.calendarEvent.findMany({
        where: { userId, startTime: { gte: now } },
        orderBy: { startTime: 'asc' },
        take: 5,
        select: { id: true, title: true, startTime: true },
      }),
      this.prisma.goal.findMany({
        where: { userId, status: GoalStatus.ACTIVE },
        take: 5,
        select: { id: true, title: true, progress: true },
      }),
      this.prisma.notification.count({ where: { userId, read: false } }),
    ]);

    const taskStats = {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === TaskStatus.TODO).length,
      inProgress: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
      done: tasks.filter((t) => t.status === TaskStatus.DONE).length,
      overdue: tasks.filter(
        (t) => t.dueDate && t.dueDate < now && t.status !== TaskStatus.DONE,
      ).length,
    };

    return new DashboardSummaryEntity({
      greeting: `${greeting}, ${fullName.split(' ')[0]}!`,
      taskStats,
      upcomingEvents,
      activeGoals,
      unreadNotifications,
    });
  }
}
