import { api, unwrap } from '@/lib/api-client';
import { DashboardSummary } from '@/types';

export const dashboardService = {
  summary: () => unwrap<DashboardSummary>(api.get('/dashboard/summary')),
};
