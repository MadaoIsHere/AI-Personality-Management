import { TaskStatus, TaskPriority } from '@prisma/client';

export interface ITask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
}

export interface ITaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}
