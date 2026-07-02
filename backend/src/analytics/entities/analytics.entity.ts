export class AnalyticsOverviewEntity {
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  activeGoals: number;
  habitStreakAvg: number;
  notesCreated: number;

  constructor(partial: Partial<AnalyticsOverviewEntity>) {
    Object.assign(this, partial);
  }
}
