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
import { notesService } from '@/services/notes.service';
import { useToast } from '@/hooks/use-toast';
import { Note } from '@/types';
import { Plus, Trash2, Pin, PinOff, Search, Loader2 } from 'lucide-react';

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const [form, setForm] = useState({ title: '', content: '', tags: '' });

  const load = async (q?: string) => {
    setIsLoading(true);
    try {
      setNotes(await notesService.list({ search: q }));
    } catch {
      toast({ title: 'Gagal memuat catatan', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(search || undefined);
  };

  const openCreate = () => {
    setForm({ title: '', content: '', tags: '' });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    try {
      await notesService.create({
        title: form.title,
        content: form.content,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      toast({ title: 'Catatan disimpan', variant: 'success' });
      setDialogOpen(false);
      load();
    } catch {
      toast({ title: 'Gagal menyimpan catatan', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (note: Note) => {
    await notesService.update(note.id, { pinned: !note.pinned });
    load();
  };

  const remove = async (id: string) => {
    await notesService.remove(id);
    toast({ title: 'Catatan dihapus', variant: 'success' });
    load();
  };

  return (
    <AppShell title="Catatan">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <Input placeholder="Cari catatan..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button type="submit" variant="outline" size="icon"><Search className="h-4 w-4" /></Button>
        </form>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button onClick={openCreate}><Plus className="h-4 w-4" /> Catatan Baru</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Catatan Baru</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Judul</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="space-y-2"><Label>Isi</Label><Textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
              <div className="space-y-2"><Label>Tag (pisahkan dengan koma)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="kerja, ide, pribadi" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button onClick={save} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : notes.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">Belum ada catatan.</CardContent></Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <Card key={note.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium line-clamp-1">{note.title}</p>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => togglePin(note)}>
                      {note.pinned ? <Pin className="h-4 w-4 text-accent fill-accent" /> : <PinOff className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(note.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {note.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
