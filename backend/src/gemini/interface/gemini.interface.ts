export interface IChatMessage {
  role: 'USER' | 'ASSISTANT';
  content: string;
  createdAt?: Date;
}

export interface IDailyPlanItem {
  time: string;
  activity: string;
  reason: string;
}

export interface ITaskPriorityResult {
  taskId: string;
  title: string;
  suggestedPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  reason: string;
}

export interface IProductivityAnalysis {
  summary: string;
  strengths: string[];
  improvements: string[];
  score: number; // 0-100
}

export interface IHabitRecommendation {
  title: string;
  reason: string;
  frequency: string;
}

export interface IWeeklySummary {
  summary: string;
  highlights: string[];
  suggestionsForNextWeek: string[];
}
