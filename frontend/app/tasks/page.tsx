'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { tasksService } from '@/services/tasks.service';
import { useToast } from '@/hooks/use-toast';
import { Task, TaskPriority, TaskStatus } from '@/types';
import { Plus, Trash2, Pencil, Loader2, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const statusLabels: Record<TaskStatus, string> = {
  TODO: 'Belum Dikerjakan', IN_PROGRESS: 'Sedang Berjalan', DONE: 'Selesai', CANCELLED: 'Dibatalkan',
};
const priorityVariant: Record<TaskPriority, 'secondary' | 'accent' | 'destructive'> = {
  LOW: 'secondary', MEDIUM: 'secondary', HIGH: 'accent', URGENT: 'destructive',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM' as TaskPriority, dueDate: '' });

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const res = await tasksService.list(filterStatus !== 'ALL' ? { status: filterStatus } : undefined);
      setTasks(res.items);
    } catch {
      toast({ title: 'Gagal memuat tugas', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        priority: form.priority,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
      };
      if (editing) {
        await tasksService.update(editing.id, payload);
        toast({ title: 'Tugas berhasil diperbarui', variant: 'success' });
      } else {
        await tasksService.create(payload);
        toast({ title: 'Tugas berhasil dibuat', variant: 'success' });
      }
      setDialogOpen(false);
      loadTasks();
    } catch {
      toast({ title: 'Gagal menyimpan tugas', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDone = async (task: Task) => {
    try {
      await tasksService.update(task.id, {
        status: task.status === 'DONE' ? 'TODO' : 'DONE',
      });
      loadTasks();
    } catch {
      toast({ title: 'Gagal memperbarui status', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await tasksService.remove(id);
      toast({ title: 'Tugas dihapus', variant: 'success' });
      loadTasks();
    } catch {
      toast({ title: 'Gagal menghapus tugas', variant: 'destructive' });
    }
  };

  return (
    <AppShell title="Tugas">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {(['ALL', 'TODO', 'IN_PROGRESS', 'DONE'] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={filterStatus === s ? 'default' : 'outline'}
              onClick={() => setFilterStatus(s)}
            >
              {s === 'ALL' ? 'Semua' : statusLabels[s]}
            </Button>
          ))}
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}><Plus className="h-4 w-4" /> Tugas Baru</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Tugas' : 'Tugas Baru'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Judul</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Judul tugas" />
              </div>
              <div className="space-y-2">
                <Label>Deskripsi</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detail tugas (opsional)" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prioritas</Label>
                  <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Rendah</SelectItem>
                      <SelectItem value="MEDIUM">Sedang</SelectItem>
                      <SelectItem value="HIGH">Tinggi</SelectItem>
                      <SelectItem value="URGENT">Mendesak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tenggat</Label>
                  <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : tasks.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">
          Belum ada tugas. Klik &quot;Tugas Baru&quot; untuk menambahkan.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id} className={task.status === 'DONE' ? 'opacity-60' : ''}>
              <CardContent className="p-4 flex items-start gap-4">
                <button onClick={() => handleToggleDone(task)} className="mt-0.5 shrink-0">
                  <CheckCircle2 className={`h-5 w-5 ${task.status === 'DONE' ? 'text-sage fill-sage/20' : 'text-muted-foreground'}`} />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`font-medium ${task.status === 'DONE' ? 'line-through' : ''}`}>{task.title}</p>
                    <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                    {task.aiGenerated && <Badge variant="sage">AI</Badge>}
                  </div>
                  {task.description && <p className="text-sm text-muted-foreground mt-1">{task.description}</p>}
                  {task.dueDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Tenggat: {format(new Date(task.dueDate), 'd MMM yyyy')}
                    </p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(task)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(task.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
