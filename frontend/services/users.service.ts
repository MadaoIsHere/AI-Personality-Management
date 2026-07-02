import { api, unwrap } from '@/lib/api-client';
import { User, UserSettings } from '@/types';

export const usersService = {
  me: () => unwrap<User>(api.get('/users/me')),
  update: (data: Partial<User>) => unwrap<User>(api.patch('/users/me', data)),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    unwrap<{ message: string }>(api.patch('/users/me/password', data)),
  getSettings: () => unwrap<UserSettings>(api.get('/users/me/settings')),
  updateSettings: (data: Partial<UserSettings>) =>
    unwrap<UserSettings>(api.patch('/users/me/settings', data)),
};
