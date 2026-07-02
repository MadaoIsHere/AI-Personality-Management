'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { notificationsService } from '@/services/notifications.service';
import { useToast } from '@/hooks/use-toast';
import { Notification } from '@/types';
import { Bell, Trash2, CheckCheck, Sparkles, ListChecks, Target, CalendarClock, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

const typeIcon: Record<string, any> = {
  TASK_REMINDER: ListChecks,
  GOAL_REMINDER: Target,
  EVENT_REMINDER: CalendarClock,
  AI_SUGGESTION: Sparkles,
  SYSTEM: Info,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const load = async () => {
    setIsLoading(true);
    try {
      setNotifications(await notificationsService.list());
    } catch {
      toast({ title: 'Gagal memuat notifikasi', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const markAllRead = async () => {
    await notificationsService.markAllAsRead();
    load();
  };

  const markRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    load();
  };

  const remove = async (id: string) => {
    await notificationsService.remove(id);
    load();
  };

  return (
    <AppShell title="Notifikasi">
      <div className="flex justify-end mb-6">
        <Button variant="outline" size="sm" onClick={markAllRead}><CheckCheck className="h-4 w-4" /> Tandai semua dibaca</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : notifications.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground flex flex-col items-center gap-2">
          <Bell className="h-8 w-8" /> Belum ada notifikasi.
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = typeIcon[n.type] || Info;
            return (
              <Card key={n.id} className={!n.read ? 'border-primary/40' : ''}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 cursor-pointer" onClick={() => !n.read && markRead(n.id)}>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{n.title}</p>
                      {!n.read && <Badge variant="accent">Baru</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: idLocale })}
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove(n.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
