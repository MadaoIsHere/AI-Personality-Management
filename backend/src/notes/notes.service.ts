import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteEntity } from './entities/note.entity';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateNoteDto): Promise<NoteEntity> {
    const note = await this.prisma.note.create({
      data: { userId, title: dto.title, content: dto.content, tags: dto.tags ?? [] },
    });
    return new NoteEntity(note);
  }

  async findAll(userId: string, search?: string, tag?: string) {
    const notes = await this.prisma.note.findMany({
      where: {
        userId,
        ...(search && {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { content: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...(tag && { tags: { has: tag } }),
      },
      orderBy: [{ pinned: 'desc' }, { updatedAt: 'desc' }],
    });
    return notes.map((n) => new NoteEntity(n));
  }

  async findOne(userId: string, id: string): Promise<NoteEntity> {
    const note = await this.prisma.note.findUnique({ where: { id } });
    if (!note) throw new NotFoundException('Note tidak ditemukan');
    if (note.userId !== userId) throw new ForbiddenException();
    return new NoteEntity(note);
  }

  async update(userId: string, id: string, dto: UpdateNoteDto): Promise<NoteEntity> {
    await this.findOne(userId, id);
    const note = await this.prisma.note.update({ where: { id }, data: dto });
    return new NoteEntity(note);
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    await this.findOne(userId, id);
    await this.prisma.note.delete({ where: { id } });
    return { message: 'Note berhasil dihapus' };
  }
}
