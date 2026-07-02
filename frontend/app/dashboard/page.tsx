'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { dashboardService } from '@/services/dashboard.service';
import { DashboardSummary } from '@/types';
import { ListChecks, CalendarDays, Target, Bell, ArrowRight, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dashboardService
      .summary()
      .then(setData)
      .catch(() => setError('Gagal memuat ringkasan dashboard'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <AppShell title="Dashboard">
      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
        </div>
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : data ? (
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">{data.greeting}</h2>
            <p className="text-muted-foreground text-sm mt-1">Berikut ringkasan aktivitasmu hari ini.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={ListChecks} label="Total Tugas" value={data.taskStats.total} accent="primary" />
            <StatCard icon={ListChecks} label="Sedang Berjalan" value={data.taskStats.inProgress} accent="accent" />
            <StatCard icon={ListChecks} label="Selesai" value={data.taskStats.done} accent="sage" />
            <StatCard icon={ListChecks} label="Terlambat" value={data.taskStats.overdue} accent="destructive" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5" /> Jadwal Mendatang</CardTitle>
                <Link href="/calendar" className="text-sm text-primary flex items-center gap-1 hover:underline">
                  Lihat semua <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent>
                {data.upcomingEvents.length === 0 ? (
                  <EmptyState message="Belum ada jadwal mendatang." />
                ) : (
                  <ul className="space-y-3">
                    {data.upcomingEvents.map((ev) => (
                      <li key={ev.id} className="flex items-center justify-between text-sm border-b border-border last:border-0 pb-3 last:pb-0">
                        <span className="font-medium">{ev.title}</span>
                        <span className="text-muted-foreground">
                          {format(new Date(ev.startTime), "d MMM, HH:mm", { locale: idLocale })}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Goals Aktif</CardTitle>
                <Link href="/goals" className="text-sm text-primary flex items-center gap-1 hover:underline">
                  Lihat <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent>
                {data.activeGoals.length === 0 ? (
                  <EmptyState message="Belum ada goal aktif." />
                ) : (
                  <ul className="space-y-4">
                    {data.activeGoals.map((g) => (
                      <li key={g.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium">{g.title}</span>
                          <span className="text-muted-foreground">{g.progress}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-sage rounded-full" style={{ width: `${g.progress}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-accent shrink-0" />
                <div>
                  <p className="font-display font-semibold">Butuh bantuan menyusun rencana hari ini?</p>
                  <p className="text-sm text-primary-foreground/70">Biarkan AI Assistant membuatkan daily planner untukmu.</p>
                </div>
              </div>
              <Link href="/ai-assistant" className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium hover:bg-accent/90 transition-colors shrink-0">
                Buka AI Assistant <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>

          {data.unreadNotifications > 0 && (
            <Link href="/notifications" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <Bell className="h-4 w-4" />
              Kamu punya <Badge variant="accent">{data.unreadNotifications}</Badge> notifikasi belum dibaca
            </Link>
          )}
        </div>
      ) : null}
    </AppShell>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: number; accent: 'primary' | 'accent' | 'sage' | 'destructive' }) {
  const colorMap = {
    primary: 'text-primary bg-primary/10',
    accent: 'text-accent-foreground bg-accent/20',
    sage: 'text-sage bg-sage/10',
    destructive: 'text-destructive bg-destructive/10',
  };
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${colorMap[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-display font-semibold leading-none">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground py-4 text-center">{message}</p>;
}
