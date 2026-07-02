export interface IDashboardSummary {
  greeting: string;
  taskStats: {
    total: number;
    todo: number;
    inProgress: number;
    done: number;
    overdue: number;
  };
  upcomingEvents: Array<{ id: string; title: string; startTime: Date }>;
  activeGoals: Array<{ id: string; title: string; progress: number }>;
  unreadNotifications: number;
}
