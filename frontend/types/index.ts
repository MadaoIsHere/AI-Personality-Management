export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  timezone: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  completedAt?: string | null;
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface Habit {
  id: string;
  title: string;
  frequency: string;
  streak: number;
  lastCheckIn?: string | null;
  goalId?: string | null;
}

export interface Goal {
  id: string;
  title: string;
  description?: string | null;
  status: GoalStatus;
  targetDate?: string | null;
  progress: number;
  habits?: Habit[];
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  location?: string | null;
  allDay: boolean;
}

export type NotificationType =
  | 'TASK_REMINDER'
  | 'GOAL_REMINDER'
  | 'EVENT_REMINDER'
  | 'AI_SUGGESTION'
  | 'SYSTEM';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  createdAt: string;
}

export interface DashboardSummary {
  greeting: string;
  taskStats: {
    total: number;
    todo: number;
    inProgress: number;
    done: number;
    overdue: number;
  };
  upcomingEvents: Array<{ id: string; title: string; startTime: string }>;
  activeGoals: Array<{ id: string; title: string; progress: number }>;
  unreadNotifications: number;
}

export interface AnalyticsOverview {
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  activeGoals: number;
  habitStreakAvg: number;
  notesCreated: number;
}

export interface UserSettings {
  theme: string;
  language: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  aiPersonality: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}
