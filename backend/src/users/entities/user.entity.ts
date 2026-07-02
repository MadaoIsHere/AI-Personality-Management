export class UserEntity {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
