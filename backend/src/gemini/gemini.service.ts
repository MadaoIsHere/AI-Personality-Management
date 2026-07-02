import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaService } from '../database/prisma.service';
import { ChatRole, TaskStatus, GoalStatus } from '@prisma/client';
import {
  IProductivityAnalysis,
  IWeeklySummary,
} from './interface/gemini.interface';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly genAI: GoogleGenerativeAI;
  private readonly modelName: string;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('gemini.apiKey') || '';
this.modelName = this.configService.get<string>('gemini.model') || 'gemini-1.5-flash';
this.genAI = new GoogleGenerativeAI(apiKey);
  }

  /** Low-level helper to call Gemini with a system + user prompt */
  private async generate(prompt: string): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({ model: this.modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      this.logger.error('Gemini API error', error);
      throw new InternalServerErrorException(
        'Gagal menghubungi layanan AI. Silakan coba lagi.',
      );
    }
  }

  private async generateJson<T>(prompt: string): Promise<T> {
    const raw = await this.generate(
      `${prompt}\n\nPENTING: Jawab HANYA dengan JSON valid, tanpa markdown, tanpa penjelasan tambahan, tanpa backticks.`,
    );
    const cleaned = raw.replace(/```json|```/g, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch (e) {
      this.logger.error(`Failed to parse Gemini JSON: ${cleaned}`);
      throw new InternalServerErrorException('AI mengembalikan format tidak valid');
    }
  }

  // ---------------- AI Chat Assistant ----------------
  async chat(userId: string, message: string) {
    await this.prisma.aiChatMessage.create({
      data: { userId, role: ChatRole.USER, content: message },
    });

    const history = await this.prisma.aiChatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const conversation = history
      .reverse()
      .map((m) => `${m.role === ChatRole.USER ? 'User' : 'Asisten'}: ${m.content}`)
      .join('\n');

    const prompt = `Kamu adalah asisten produktivitas harian yang ramah dan suportif bernama "Daily AI Assistant". Bantu user mengelola tugas, jadwal, dan tujuan hariannya. Jawab dalam Bahasa Indonesia yang natural dan singkat, padat, jelas.

Riwayat percakapan:
${conversation}

Balas pesan terakhir dari user secara natural.`;

    const reply = await this.generate(prompt);

    await this.prisma.aiChatMessage.create({
      data: { userId, role: ChatRole.ASSISTANT, content: reply },
    });

    return { reply };
  }

  async getChatHistory(userId: string) {
    return this.prisma.aiChatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async clearChatHistory(userId: string) {
    await this.prisma.aiChatMessage.deleteMany({ where: { userId } });
    return { message: 'Riwayat chat berhasil dihapus' };
  }

  // ---------------- Smart Daily Planner ----------------
  async generateDailyPlan(userId: string, preferences?: string) {
    const [tasks, events] = await Promise.all([
      this.prisma.task.findMany({
        where: { userId, status: { not: TaskStatus.DONE } },
        take: 20,
      }),
      this.prisma.calendarEvent.findMany({
        where: { userId, startTime: { gte: new Date() } },
        orderBy: { startTime: 'asc' },
        take: 10,
      }),
    ]);

    const prompt = `Buatkan rencana harian (daily planner) yang realistis untuk user berdasarkan data berikut.

Tugas yang belum selesai:
${JSON.stringify(tasks.map((t) => ({ title: t.title, priority: t.priority, dueDate: t.dueDate })))}

Jadwal/event mendatang:
${JSON.stringify(events.map((e) => ({ title: e.title, startTime: e.startTime, endTime: e.endTime })))}

Preferensi user: ${preferences || 'tidak ada preferensi khusus'}

Kembalikan array JSON dengan format:
[{ "time": "08:00 - 09:00", "activity": "...", "reason": "..." }]
Urutkan dari pagi sampai malam, maksimal 8 item.`;

    return this.generateJson(prompt);
  }

  // ---------------- Task Prioritization ----------------
  async prioritizeTasks(userId: string) {
    const tasks = await this.prisma.task.findMany({
      where: { userId, status: { not: TaskStatus.DONE } },
    });

    if (tasks.length === 0) return [];

    const prompt = `Analisis daftar tugas berikut dan berikan rekomendasi prioritas yang tepat berdasarkan urgensi, deadline, dan dampaknya.

Tugas:
${JSON.stringify(tasks.map((t) => ({ id: t.id, title: t.title, currentPriority: t.priority, dueDate: t.dueDate, description: t.description })))}

Kembalikan array JSON dengan format:
[{ "taskId": "...", "title": "...", "suggestedPriority": "LOW|MEDIUM|HIGH|URGENT", "reason": "..." }]`;

    return this.generateJson(prompt);
  }

  // ---------------- Productivity Analysis ----------------
  async analyzeProductivity(userId: string): Promise<IProductivityAnalysis> {
    const since = new Date();
    since.setDate(since.getDate() - 14);

    const tasks = await this.prisma.task.findMany({
      where: { userId, createdAt: { gte: since } },
    });
    const habits = await this.prisma.habit.findMany({ where: { userId } });

    const completed = tasks.filter((t) => t.status === TaskStatus.DONE).length;
    const overdue = tasks.filter(
      (t) => t.dueDate && t.dueDate < new Date() && t.status !== TaskStatus.DONE,
    ).length;

    const prompt = `Analisis produktivitas user 14 hari terakhir berdasarkan data berikut, berikan insight yang membangun dan actionable (bukan menghakimi).

Total tugas: ${tasks.length}, selesai: ${completed}, terlambat: ${overdue}
Habit aktif: ${JSON.stringify(habits.map((h) => ({ title: h.title, streak: h.streak })))}

Kembalikan JSON dengan format:
{ "summary": "ringkasan 2-3 kalimat", "strengths": ["..."], "improvements": ["..."], "score": angka 0-100 }`;

    return this.generateJson<IProductivityAnalysis>(prompt);
  }

  // ---------------- Habit & Goal Recommendation ----------------
  async recommendHabits(userId: string) {
    const goals = await this.prisma.goal.findMany({
      where: { userId, status: GoalStatus.ACTIVE },
    });

    if (goals.length === 0) {
      return {
        message: 'Belum ada goal aktif. Tambahkan goal terlebih dahulu untuk mendapatkan rekomendasi habit.',
        recommendations: [],
      };
    }

    const prompt = `Berdasarkan goal aktif berikut, rekomendasikan habit harian/mingguan yang bisa membantu mencapainya.

Goals:
${JSON.stringify(goals.map((g) => ({ title: g.title, description: g.description, progress: g.progress })))}

Kembalikan array JSON dengan format:
[{ "title": "...", "reason": "...", "frequency": "daily|weekly" }]
Maksimal 5 rekomendasi.`;

    const recommendations = await this.generateJson(prompt);
    return { recommendations };
  }

  // ---------------- Weekly Summary ----------------
  async generateWeeklySummary(userId: string): Promise<IWeeklySummary> {
    const since = new Date();
    since.setDate(since.getDate() - 7);

    const [tasks, habits, goals] = await Promise.all([
      this.prisma.task.findMany({ where: { userId, updatedAt: { gte: since } } }),
      this.prisma.habit.findMany({ where: { userId } }),
      this.prisma.goal.findMany({ where: { userId } }),
    ]);

    const prompt = `Buat ringkasan mingguan (weekly summary) yang memotivasi berdasarkan data aktivitas user berikut.

Tugas minggu ini: ${JSON.stringify(tasks.map((t) => ({ title: t.title, status: t.status })))}
Habit: ${JSON.stringify(habits.map((h) => ({ title: h.title, streak: h.streak })))}
Goals: ${JSON.stringify(goals.map((g) => ({ title: g.title, progress: g.progress })))}

Kembalikan JSON dengan format:
{ "summary": "ringkasan 3-4 kalimat", "highlights": ["pencapaian penting"], "suggestionsForNextWeek": ["saran untuk minggu depan"] }`;

    return this.generateJson<IWeeklySummary>(prompt);
  }
}
