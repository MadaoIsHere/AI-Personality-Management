export class NoteEntity {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<NoteEntity>) {
    Object.assign(this, partial);
  }
}
