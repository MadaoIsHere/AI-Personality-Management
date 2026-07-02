export class DashboardSummaryEntity {
  greeting: string;
  taskStats: Record<string, number>;
  upcomingEvents: unknown[];
  activeGoals: unknown[];
  unreadNotifications: number;

  constructor(partial: Partial<DashboardSummaryEntity>) {
    Object.assign(this, partial);
  }
}
