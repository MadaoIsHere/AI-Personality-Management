import { api, unwrap } from '@/lib/api-client';
import { Goal, Habit } from '@/types';

export const goalsService = {
  list: () => unwrap<Goal[]>(api.get('/goals')),
  create: (data: Partial<Goal>) => unwrap<Goal>(api.post('/goals', data)),
  update: (id: string, data: Partial<Goal>) => unwrap<Goal>(api.patch(`/goals/${id}`, data)),
  remove: (id: string) => unwrap<{ message: string }>(api.delete(`/goals/${id}`)),

  listHabits: () => unwrap<Habit[]>(api.get('/habits')),
  createHabit: (data: { title: string; goalId?: string; frequency?: string }) =>
    unwrap<Habit>(api.post('/habits', data)),
  checkInHabit: (id: string) => unwrap<Habit>(api.patch(`/habits/${id}/check-in`, {})),
  removeHabit: (id: string) => unwrap<{ message: string }>(api.delete(`/habits/${id}`)),
};
