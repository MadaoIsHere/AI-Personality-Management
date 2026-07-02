'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { usersService } from '@/services/users.service';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/types';
import { Loader2, Save, KeyRound } from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const { toast } = useToast();

  const [fullName, setFullName] = useState('');
  const [timezone, setTimezone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    usersService.me().then((u) => {
      setUser(u);
      setFullName(u.fullName);
      setTimezone(u.timezone);
    }).catch(() => toast({ title: 'Gagal memuat profil', variant: 'destructive' }))
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await usersService.update({ fullName, timezone });
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
      toast({ title: 'Profil berhasil diperbarui', variant: 'success' });
    } catch {
      toast({ title: 'Gagal memperbarui profil', variant: 'destructive' });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await usersService.changePassword({ currentPassword, newPassword });
      toast({ title: 'Password berhasil diubah', variant: 'success' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      toast({ title: err?.response?.data?.message || 'Gagal mengubah password', variant: 'destructive' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (isLoading || !user) {
    return (
      <AppShell title="Profil">
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
        </div>
      </AppShell>
    );
  }

  const initials = user.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <AppShell title="Profil">
      <div className="max-w-xl space-y-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <Avatar className="h-16 w-16 text-xl"><AvatarFallback>{initials}</AvatarFallback></Avatar>
            <div>
              <p className="font-display text-lg font-semibold">{user.fullName}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Informasi Profil</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2">
                <Label>Nama lengkap</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user.email} disabled />
              </div>
              <div className="space-y-2">
                <Label>Zona waktu</Label>
                <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Asia/Jakarta" />
              </div>
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan Perubahan
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" /> Ubah Password</CardTitle>
            <CardDescription>Gunakan password yang kuat dan unik.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={changePassword} className="space-y-4">
              <div className="space-y-2">
                <Label>Password saat ini</Label>
                <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Password baru</Label>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
              </div>
              <Button type="submit" disabled={savingPassword}>
                {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />} Ubah Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
