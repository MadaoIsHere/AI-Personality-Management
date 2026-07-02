import { api, unwrap } from '@/lib/api-client';
import { Notification } from '@/types';

export const notificationsService = {
  list: () => unwrap<Notification[]>(api.get('/notifications')),
  count: () => unwrap<{ total: number; unread: number }>(api.get('/notifications/count')),
  markAsRead: (id: string) => unwrap<Notification>(api.patch(`/notifications/${id}/read`, {})),
  markAllAsRead: () => unwrap<{ message: string }>(api.patch('/notifications/read-all', {})),
  remove: (id: string) => unwrap<{ message: string }>(api.delete(`/notifications/${id}`)),
};
