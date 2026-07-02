import { api, unwrap } from '@/lib/api-client';
import { Note } from '@/types';

export const notesService = {
  list: (params?: { search?: string; tag?: string }) =>
    unwrap<Note[]>(api.get('/notes', { params })),
  create: (data: { title: string; content: string; tags?: string[] }) =>
    unwrap<Note>(api.post('/notes', data)),
  update: (id: string, data: Partial<Note>) => unwrap<Note>(api.patch(`/notes/${id}`, data)),
  remove: (id: string) => unwrap<{ message: string }>(api.delete(`/notes/${id}`)),
};
