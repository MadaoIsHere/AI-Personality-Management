import { GoalStatus } from '@prisma/client';

export class GoalEntity {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  status: GoalStatus;
  targetDate?: Date | null;
  progress: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<GoalEntity>) {
    Object.assign(this, partial);
  }
}

export class HabitEntity {
  id: string;
  userId: string;
  goalId?: string | null;
  title: string;
  frequency: string;
  streak: number;
  lastCheckIn?: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<HabitEntity>) {
    Object.assign(this, partial);
  }
}
