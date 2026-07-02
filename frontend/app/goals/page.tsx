'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import { goalsService } from '@/services/goals.service';
import { useToast } from '@/hooks/use-toast';
import { Goal, Habit } from '@/types';
import { Plus, Trash2, Flame, Target, Loader2 } from 'lucide-react';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [habitDialogOpen, setHabitDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [goalForm, setGoalForm] = useState({ title: '', description: '', targetDate: '' });
  const [habitForm, setHabitForm] = useState({ title: '', frequency: 'daily', goalId: '' });

  const load = async () => {
    setIsLoading(true);
    try {
      const [g, h] = await Promise.all([goalsService.list(), goalsService.listHabits()]);
      setGoals(g);
      setHabits(h);
    } catch {
      toast({ title: 'Gagal memuat goals & habits', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveGoal = async () => {
    if (!goalForm.title.trim()) return;
    setSaving(true);
    try {
      await goalsService.create({
        title: goalForm.title,
        description: goalForm.description || undefined,
        targetDate: goalForm.targetDate ? new Date(goalForm.targetDate).toISOString() : undefined,
      });
      toast({ title: 'Goal ditambahkan', variant: 'success' });
      setGoalDialogOpen(false);
      setGoalForm({ title: '', description: '', targetDate: '' });
      load();
    } catch {
      toast({ title: 'Gagal menyimpan goal', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const saveHabit = async () => {
    if (!habitForm.title.trim()) return;
    setSaving(true);
    try {
      await goalsService.createHabit({
        title: habitForm.title,
        frequency: habitForm.frequency,
        goalId: habitForm.goalId || undefined,
      });
      toast({ title: 'Habit ditambahkan', variant: 'success' });
      setHabitDialogOpen(false);
      setHabitForm({ title: '', frequency: 'daily', goalId: '' });
      load();
    } catch {
      toast({ title: 'Gagal menyimpan habit', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const checkIn = async (id: string) => {
    try {
      await goalsService.checkInHabit(id);
      toast({ title: 'Check-in berhasil! 🔥', variant: 'success' });
      load();
    } catch {
      toast({ title: 'Gagal check-in', variant: 'destructive' });
    }
  };

  const deleteGoal = async (id: string) => {
    await goalsService.remove(id);
    toast({ title: 'Goal dihapus', variant: 'success' });
    load();
  };

  const deleteHabit = async (id: string) => {
    await goalsService.removeHabit(id);
    toast({ title: 'Habit dihapus', variant: 'success' });
    load();
  };

  if (isLoading) {
    return (
      <AppShell title="Goals & Habits">
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Goals & Habits">
      <div className="grid lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2"><Target className="h-5 w-5" /> Goals</h2>
            <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" /> Goal Baru</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Goal Baru</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Judul</Label><Input value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Deskripsi</Label><Textarea value={goalForm.description} onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Target Tanggal</Label><Input type="date" value={goalForm.targetDate} onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })} /></div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setGoalDialogOpen(false)}>Batal</Button>
                  <Button onClick={saveGoal} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Simpan</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {goals.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">Belum ada goal.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {goals.map((g) => (
                <Card key={g.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium">{g.title}</p>
                        {g.description && <p className="text-sm text-muted-foreground">{g.description}</p>}
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => deleteGoal(g.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full bg-sage rounded-full" style={{ width: `${g.progress}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{g.progress}% selesai</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2"><Flame className="h-5 w-5" /> Habits</h2>
            <Dialog open={habitDialogOpen} onOpenChange={setHabitDialogOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" /> Habit Baru</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Habit Baru</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Judul</Label><Input value={habitForm.title} onChange={(e) => setHabitForm({ ...habitForm, title: e.target.value })} /></div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setHabitDialogOpen(false)}>Batal</Button>
                  <Button onClick={saveHabit} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Simpan</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {habits.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">Belum ada habit.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {habits.map((h) => (
                <Card key={h.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{h.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="accent"><Flame className="h-3 w-3 mr-1" /> {h.streak} hari</Badge>
                        <Badge variant="secondary">{h.frequency}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" onClick={() => checkIn(h.id)}>Check-in</Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteHabit(h.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
