import { api, unwrap } from '@/lib/api-client';
import { Task, TaskPriority, TaskStatus } from '@/types';

export interface TaskListResponse {
  items: Task[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

export const tasksService = {
  list: (params?: { status?: TaskStatus; priority?: TaskPriority; search?: string; page?: number }) =>
    unwrap<TaskListResponse>(api.get('/tasks', { params })),

  stats: () => unwrap<TaskStats>(api.get('/tasks/stats')),

  create: (data: Partial<Task>) => unwrap<Task>(api.post('/tasks', data)),

  update: (id: string, data: Partial<Task>) => unwrap<Task>(api.patch(`/tasks/${id}`, data)),

  remove: (id: string) => unwrap<{ message: string }>(api.delete(`/tasks/${id}`)),
};
