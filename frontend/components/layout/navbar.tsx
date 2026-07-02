'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from './theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { notificationsService } from '@/services/notifications.service';
import { Badge } from '@/components/ui/badge';

export function Navbar({ title }: { title: string }) {
  const user = useAuth((s) => s.user);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    notificationsService
      .count()
      .then((res) => setUnread(res.unread))
      .catch(() => {});
  }, []);

  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur px-4 md:px-8">
      <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Link href="/notifications" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
          {unread > 0 && (
            <Badge variant="accent" className="absolute -top-2 -right-2 h-4 min-w-4 px-1 text-[10px] justify-center">
              {unread}
            </Badge>
          )}
        </Link>
        <Link href="/profile">
          <Avatar className="h-9 w-9">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}
