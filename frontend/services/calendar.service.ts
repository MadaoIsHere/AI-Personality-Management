import { api, unwrap } from '@/lib/api-client';
import { CalendarEvent } from '@/types';

export const calendarService = {
  list: (params?: { from?: string; to?: string }) =>
    unwrap<CalendarEvent[]>(api.get('/calendar/events', { params })),
  create: (data: Partial<CalendarEvent>) => unwrap<CalendarEvent>(api.post('/calendar/events', data)),
  update: (id: string, data: Partial<CalendarEvent>) =>
    unwrap<CalendarEvent>(api.patch(`/calendar/events/${id}`, data)),
  remove: (id: string) => unwrap<{ message: string }>(api.delete(`/calendar/events/${id}`)),
};
