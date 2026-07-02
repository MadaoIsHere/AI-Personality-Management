import { api, unwrap } from '@/lib/api-client';
import { User } from '@/types';

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export const authService = {
  register: (data: { email: string; password: string; fullName: string }) =>
    unwrap<AuthResponse>(api.post('/auth/register', data)),

  login: (data: { email: string; password: string }) =>
    unwrap<AuthResponse>(api.post('/auth/login', data)),

  me: () => unwrap<User>(api.get('/auth/me')),
};
