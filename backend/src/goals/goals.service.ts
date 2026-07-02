import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { CreateHabitDto } from './dto/create-habit.dto';
import { GoalEntity, HabitEntity } from './entities/goal.entity';

@Injectable()
export class GoalsService {
  constructor(private prisma: PrismaService) {}

  // ---- Goals ----
  async create(userId: string, dto: CreateGoalDto): Promise<GoalEntity> {
    const goal = await this.prisma.goal.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
    return new GoalEntity(goal);
  }

  async findAll(userId: string) {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
      include: { habits: true },
      orderBy: { createdAt: 'desc' },
    });
    return goals.map((g) => new GoalEntity(g));
  }

  async findOne(userId: string, id: string): Promise<GoalEntity> {
    const goal = await this.prisma.goal.findUnique({
      where: { id },
      include: { habits: true },
    });
    if (!goal) throw new NotFoundException('Goal tidak ditemukan');
    if (goal.userId !== userId) throw new ForbiddenException();
    return new GoalEntity(goal);
  }

  async update(userId: string, id: string, dto: UpdateGoalDto): Promise<GoalEntity> {
    await this.findOne(userId, id);
    const goal = await this.prisma.goal.update({
      where: { id },
      data: {
        ...dto,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
    return new GoalEntity(goal);
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    await this.findOne(userId, id);
    await this.prisma.goal.delete({ where: { id } });
    return { message: 'Goal berhasil dihapus' };
  }

  // ---- Habits ----
  async createHabit(userId: string, dto: CreateHabitDto): Promise<HabitEntity> {
    const habit = await this.prisma.habit.create({
      data: {
        userId,
        title: dto.title,
        goalId: dto.goalId,
        frequency: dto.frequency,
      },
    });
    return new HabitEntity(habit);
  }

  async findAllHabits(userId: string) {
    const habits = await this.prisma.habit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return habits.map((h) => new HabitEntity(h));
  }

  async checkInHabit(userId: string, id: string): Promise<HabitEntity> {
    const habit = await this.prisma.habit.findUnique({ where: { id } });
    if (!habit) throw new NotFoundException('Habit tidak ditemukan');
    if (habit.userId !== userId) throw new ForbiddenException();

    const now = new Date();
    const isConsecutive =
      habit.lastCheckIn &&
      now.getTime() - new Date(habit.lastCheckIn).getTime() < 1000 * 60 * 60 * 48;

    const updated = await this.prisma.habit.update({
      where: { id },
      data: {
        streak: isConsecutive ? habit.streak + 1 : 1,
        lastCheckIn: now,
      },
    });
    return new HabitEntity(updated);
  }

  async removeHabit(userId: string, id: string): Promise<{ message: string }> {
    const habit = await this.prisma.habit.findUnique({ where: { id } });
    if (!habit) throw new NotFoundException('Habit tidak ditemukan');
    if (habit.userId !== userId) throw new ForbiddenException();
    await this.prisma.habit.delete({ where: { id } });
    return { message: 'Habit berhasil dihapus' };
  }
}
