export class CalendarEventEntity {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  startTime: Date;
  endTime: Date;
  location?: string | null;
  allDay: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<CalendarEventEntity>) {
    Object.assign(this, partial);
  }
}
