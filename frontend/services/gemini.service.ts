import { api, unwrap } from '@/lib/api-client';
import { ChatMessage } from '@/types';

export const geminiService = {
  chat: (message: string) => unwrap<{ reply: string }>(api.post('/ai/chat', { message })),
  chatHistory: () => unwrap<ChatMessage[]>(api.get('/ai/chat/history')),
  clearChatHistory: () => unwrap<{ message: string }>(api.delete('/ai/chat/history')),

  dailyPlanner: (preferences?: string) =>
    unwrap<Array<{ time: string; activity: string; reason: string }>>(
      api.post('/ai/daily-planner', { preferences }),
    ),

  prioritizeTasks: () =>
    unwrap<Array<{ taskId: string; title: string; suggestedPriority: string; reason: string }>>(
      api.post('/ai/prioritize-tasks', {}),
    ),

  productivityAnalysis: () =>
    unwrap<{ summary: string; strengths: string[]; improvements: string[]; score: number }>(
      api.get('/ai/productivity-analysis'),
    ),

  habitRecommendations: () =>
    unwrap<{ recommendations: Array<{ title: string; reason: string; frequency: string }> }>(
      api.get('/ai/habit-recommendations'),
    ),

  weeklySummary: () =>
    unwrap<{ summary: string; highlights: string[]; suggestionsForNextWeek: string[] }>(
      api.get('/ai/weekly-summary'),
    ),
};
