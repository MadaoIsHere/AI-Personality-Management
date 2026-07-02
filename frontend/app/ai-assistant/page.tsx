'use client';

import { useEffect, useRef, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { geminiService } from '@/services/gemini.service';
import { useToast } from '@/hooks/use-toast';
import { ChatMessage } from '@/types';
import {
  Sparkles, Send, Loader2, CalendarClock, ListOrdered, TrendingUp, Lightbulb, ScrollText, Trash2,
} from 'lucide-react';

export default function AiAssistantPage() {
  return (
    <AppShell title="AI Assistant">
      <Tabs defaultValue="chat">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="chat"><Sparkles className="h-4 w-4 mr-1" /> Chat</TabsTrigger>
          <TabsTrigger value="planner"><CalendarClock className="h-4 w-4 mr-1" /> Daily Planner</TabsTrigger>
          <TabsTrigger value="prioritize"><ListOrdered className="h-4 w-4 mr-1" /> Prioritas Tugas</TabsTrigger>
          <TabsTrigger value="analysis"><TrendingUp className="h-4 w-4 mr-1" /> Analisis Produktivitas</TabsTrigger>
          <TabsTrigger value="habits"><Lightbulb className="h-4 w-4 mr-1" /> Rekomendasi Habit</TabsTrigger>
          <TabsTrigger value="summary"><ScrollText className="h-4 w-4 mr-1" /> Ringkasan Mingguan</TabsTrigger>
        </TabsList>

        <TabsContent value="chat"><ChatTab /></TabsContent>
        <TabsContent value="planner"><PlannerTab /></TabsContent>
        <TabsContent value="prioritize"><PrioritizeTab /></TabsContent>
        <TabsContent value="analysis"><AnalysisTab /></TabsContent>
        <TabsContent value="habits"><HabitsTab /></TabsContent>
        <TabsContent value="summary"><SummaryTab /></TabsContent>
      </Tabs>
    </AppShell>
  );
}

function ChatTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const { toast } = useToast();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    geminiService.chatHistory().then(setMessages).catch(() => {}).finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || sending) return;
    const userMsg: ChatMessage = { id: `tmp-${Date.now()}`, role: 'USER', content: input, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    const text = input;
    setInput('');
    setSending(true);
    try {
      const res = await geminiService.chat(text);
      setMessages((prev) => [...prev, { id: `tmp-r-${Date.now()}`, role: 'ASSISTANT', content: res.reply, createdAt: new Date().toISOString() }]);
    } catch {
      toast({ title: 'Gagal mengirim pesan ke AI', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    await geminiService.clearChatHistory();
    setMessages([]);
    toast({ title: 'Riwayat chat dihapus', variant: 'success' });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Chat dengan AI Assistant</CardTitle>
          <CardDescription>Tanyakan apa saja seputar produktivitas dan rencana harianmu.</CardDescription>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearHistory}><Trash2 className="h-4 w-4" /> Hapus riwayat</Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="h-[420px] overflow-y-auto scrollbar-thin border border-border rounded-lg p-4 space-y-3 mb-4 bg-muted/30">
          {loadingHistory ? (
            <p className="text-sm text-muted-foreground text-center mt-20">Memuat riwayat...</p>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground gap-2">
              <Sparkles className="h-8 w-8 text-accent" />
              <p className="text-sm">Mulai percakapan dengan AI Assistant-mu.</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${m.role === 'USER' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border'}`}>
                  {m.content}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Tulis pesan..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            disabled={sending}
          />
          <Button onClick={send} disabled={sending || !input.trim()}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PlannerTab() {
  const [plan, setPlan] = useState<Array<{ time: string; activity: string; reason: string }> | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const generate = async () => {
    setLoading(true);
    try {
      setPlan(await geminiService.dailyPlanner());
    } catch {
      toast({ title: 'Gagal membuat rencana harian', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Smart Daily Planner</CardTitle>
        <CardDescription>AI menyusun rencana harian berdasarkan tugas dan jadwalmu.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={generate} disabled={loading} className="mb-4">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Buat Rencana Hari Ini
        </Button>
        {plan && (
          <ol className="space-y-3">
            {plan.map((item, i) => (
              <li key={i} className="flex gap-4 border-l-2 border-accent pl-4">
                <div>
                  <p className="text-sm font-semibold text-primary">{item.time}</p>
                  <p className="font-medium">{item.activity}</p>
                  <p className="text-sm text-muted-foreground">{item.reason}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function PrioritizeTab() {
  const [results, setResults] = useState<Array<{ taskId: string; title: string; suggestedPriority: string; reason: string }> | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const run = async () => {
    setLoading(true);
    try {
      setResults(await geminiService.prioritizeTasks());
    } catch {
      toast({ title: 'Gagal menganalisis prioritas', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Prioritization</CardTitle>
        <CardDescription>AI menganalisis dan merekomendasikan prioritas tugas yang belum selesai.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={run} disabled={loading} className="mb-4">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Analisis Prioritas
        </Button>
        {results && results.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada tugas aktif untuk dianalisis.</p>}
        {results && results.length > 0 && (
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.taskId} className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium">{r.title}</p>
                  <Badge variant="accent">{r.suggestedPriority}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{r.reason}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AnalysisTab() {
  const [result, setResult] = useState<{ summary: string; strengths: string[]; improvements: string[]; score: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const run = async () => {
    setLoading(true);
    try {
      setResult(await geminiService.productivityAnalysis());
    } catch {
      toast({ title: 'Gagal menganalisis produktivitas', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Productivity Analysis</CardTitle>
        <CardDescription>Insight AI berdasarkan aktivitas 14 hari terakhir.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={run} disabled={loading} className="mb-4">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Analisis Sekarang
        </Button>
        {result && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display text-xl font-semibold">
                {result.score}
              </div>
              <p className="text-sm">{result.summary}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold text-sage mb-2">Kekuatan</p>
                <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                  {result.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-accent-foreground mb-2">Area Peningkatan</p>
                <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                  {result.improvements.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function HabitsTab() {
  const [result, setResult] = useState<{ recommendations: Array<{ title: string; reason: string; frequency: string }> } | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const run = async () => {
    setLoading(true);
    try {
      setResult(await geminiService.habitRecommendations());
    } catch {
      toast({ title: 'Gagal mengambil rekomendasi', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Habit & Goal Recommendation</CardTitle>
        <CardDescription>Rekomendasi habit berdasarkan goal aktifmu.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={run} disabled={loading} className="mb-4">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Dapatkan Rekomendasi
        </Button>
        {result && result.recommendations.length === 0 && (
          <p className="text-sm text-muted-foreground">Belum ada goal aktif. Tambahkan goal terlebih dahulu di halaman Goals & Habits.</p>
        )}
        {result && result.recommendations.length > 0 && (
          <div className="space-y-3">
            {result.recommendations.map((r, i) => (
              <div key={i} className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium">{r.title}</p>
                  <Badge variant="sage">{r.frequency}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{r.reason}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryTab() {
  const [result, setResult] = useState<{ summary: string; highlights: string[]; suggestionsForNextWeek: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const run = async () => {
    setLoading(true);
    try {
      setResult(await geminiService.weeklySummary());
    } catch {
      toast({ title: 'Gagal membuat ringkasan mingguan', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Summary</CardTitle>
        <CardDescription>Rangkuman aktivitas dan progres mingguanmu.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={run} disabled={loading} className="mb-4">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Buat Ringkasan
        </Button>
        {result && (
          <div className="space-y-4">
            <p className="text-sm">{result.summary}</p>
            <div>
              <p className="text-sm font-semibold text-sage mb-2">Pencapaian Minggu Ini</p>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                {result.highlights.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-accent-foreground mb-2">Saran Minggu Depan</p>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                {result.suggestionsForNextWeek.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
