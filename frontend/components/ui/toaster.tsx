'use client';

import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'animate-fade-in flex items-start gap-3 rounded-lg border border-border bg-card p-4 shadow-lg',
          )}
        >
          {t.variant === 'destructive' ? (
            <XCircle className="h-5 w-5 text-destructive shrink-0" />
          ) : t.variant === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-sage shrink-0" />
          ) : (
            <Info className="h-5 w-5 text-primary shrink-0" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium">{t.title}</p>
            {t.description && <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
