import { api, unwrap } from '@/lib/api-client';
import { AnalyticsOverview } from '@/types';

export const analyticsService = {
  overview: () => unwrap<AnalyticsOverview>(api.get('/analytics/overview')),
  weeklyTrend: () => unwrap<Array<{ date: string; tasksCompleted: number }>>(api.get('/analytics/weekly-trend')),
  aiInsights: () =>
    unwrap<{ summary: string; strengths: string[]; improvements: string[]; score: number }>(
      api.get('/analytics/ai-insights'),
    ),
};
