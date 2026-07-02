'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { usersService } from '@/services/users.service';
import { useToast } from '@/hooks/use-toast';
import { UserSettings } from '@/types';
import { Moon, Sun, Monitor } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    usersService.getSettings().then(setSettings).catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  const update = async (patch: Partial<UserSettings>) => {
    if (!settings) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      await usersService.updateSettings(patch);
    } catch {
      toast({ title: 'Gagal menyimpan pengaturan', variant: 'destructive' });
    }
  };

  if (isLoading || !settings) {
    return (
      <AppShell title="Pengaturan">
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-40" /><Skeleton className="h-40" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Pengaturan">
      <div className="max-w-xl space-y-6">
        <Card>
          <CardHeader><CardTitle>Tampilan</CardTitle><CardDescription>Sesuaikan tema aplikasi.</CardDescription></CardHeader>
          <CardContent className="flex gap-2">
            {[
              { value: 'light', label: 'Terang', icon: Sun },
              { value: 'dark', label: 'Gelap', icon: Moon },
              { value: 'system', label: 'Sistem', icon: Monitor },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`flex-1 flex flex-col items-center gap-2 rounded-lg border p-4 text-sm transition-colors ${
                  theme === opt.value ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                <opt.icon className="h-5 w-5" /> {opt.label}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Bahasa</CardTitle></CardHeader>
          <CardContent>
            <Select value={settings.language} onValueChange={(v) => update({ language: v })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="id">Bahasa Indonesia</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notifikasi</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notif">Notifikasi Email</Label>
              <Switch id="email-notif" checked={settings.emailNotifications} onCheckedChange={(v) => update({ emailNotifications: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="push-notif">Notifikasi Push</Label>
              <Switch id="push-notif" checked={settings.pushNotifications} onCheckedChange={(v) => update({ pushNotifications: v })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Kepribadian AI Assistant</CardTitle><CardDescription>Pilih gaya komunikasi AI Assistant-mu.</CardDescription></CardHeader>
          <CardContent>
            <Select value={settings.aiPersonality} onValueChange={(v) => update({ aiPersonality: v })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="friendly">Ramah & Santai</SelectItem>
                <SelectItem value="professional">Profesional</SelectItem>
                <SelectItem value="motivational">Motivator</SelectItem>
                <SelectItem value="concise">Singkat & Padat</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
