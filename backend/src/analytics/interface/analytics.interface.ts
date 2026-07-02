export interface IAnalyticsOverview {
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  activeGoals: number;
  habitStreakAvg: number;
  notesCreated: number;
}

export interface IWeeklyTrendPoint {
  date: string;
  tasksCompleted: number;
}
