'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { Loader2 } from 'lucide-react';

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { isAuthenticated, isLoading, hydrate } = useAuth();
  const router = useRouter();

  useEffect(() => {
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="md:pl-64">
        <Navbar title={title} />
        <main className="p-4 md:p-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
