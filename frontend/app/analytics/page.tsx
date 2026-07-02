'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { analyticsService } from '@/services/analytics.service';
import { useToast } from '@/hooks/use-toast';
import { AnalyticsOverview } from '@/types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { Sparkles, Loader2, ListChecks, Target, Flame, NotebookPen } from 'lucide-react';
import { format } from 'date-fns';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trend, setTrend] = useState<Array<{ date: string; tasksCompleted: number }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [insights, setInsights] = useState<{ summary: string; strengths: string[]; improvements: string[]; score: number } | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    Promise.all([analyticsService.overview(), analyticsService.weeklyTrend()])
      .then(([o, t]) => { setOverview(o); setTrend(t); })
      .catch(() => toast({ title: 'Gagal memuat analitik', variant: 'destructive' }))
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadInsights = async () => {
    setLoadingInsights(true);
    try {
      setInsights(await analyticsService.aiInsights());
    } catch {
      toast({ title: 'Gagal memuat insight AI', variant: 'destructive' });
    } finally {
      setLoadingInsights(false);
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Analitik">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-72" />
      </AppShell>
    );
  }

  const chartData = trend.map((t) => ({ ...t, label: format(new Date(t.date), 'EEE') }));

  return (
    <AppShell title="Analitik">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard icon={ListChecks} label="Tingkat Penyelesaian" value={`${overview?.completionRate ?? 0}%`} />
        <MetricCard icon={Target} label="Goal Aktif" value={overview?.activeGoals ?? 0} />
        <MetricCard icon={Flame} label="Rata-rata Streak Habit" value={overview?.habitStreakAvg ?? 0} />
        <MetricCard icon={NotebookPen} label="Catatan Dibuat" value={overview?.notesCreated ?? 0} />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Tren Penyelesaian Tugas (7 Hari Terakhir)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
              />
              <Bar dataKey="tasksCompleted" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-accent" /> Insight AI</CardTitle>
          <CardDescription>Analisis produktivitas berbasis AI dari aktivitasmu.</CardDescription>
        </CardHeader>
        <CardContent>
          {!insights ? (
            <Button onClick={loadInsights} disabled={loadingInsights}>
              {loadingInsights && <Loader2 className="h-4 w-4 animate-spin" />} Dapatkan Insight
            </Button>
          ) : (
            <div className="space-y-4">
              <p className="text-sm">{insights.summary}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-sage mb-1">Kekuatan</p>
                  <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                    {insights.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold text-accent-foreground mb-1">Peningkatan</p>
                  <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                    {insights.improvements.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="h-11 w-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-5 w-5" /></div>
        <div>
          <p className="text-2xl font-display font-semibold leading-none">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
