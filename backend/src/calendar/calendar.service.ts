import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CalendarEventEntity } from './entities/event.entity';

@Injectable()
export class CalendarService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateEventDto): Promise<CalendarEventEntity> {
    const event = await this.prisma.calendarEvent.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        location: dto.location,
        allDay: dto.allDay ?? false,
      },
    });
    return new CalendarEventEntity(event);
  }

  async findAll(userId: string, from?: string, to?: string) {
    const events = await this.prisma.calendarEvent.findMany({
      where: {
        userId,
        ...(from && to && {
          startTime: { gte: new Date(from) },
          endTime: { lte: new Date(to) },
        }),
      },
      orderBy: { startTime: 'asc' },
    });
    return events.map((e) => new CalendarEventEntity(e));
  }

  async findOne(userId: string, id: string): Promise<CalendarEventEntity> {
    const event = await this.prisma.calendarEvent.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Event tidak ditemukan');
    if (event.userId !== userId) throw new ForbiddenException();
    return new CalendarEventEntity(event);
  }

  async update(userId: string, id: string, dto: UpdateEventDto): Promise<CalendarEventEntity> {
    await this.findOne(userId, id);
    const event = await this.prisma.calendarEvent.update({
      where: { id },
      data: {
        ...dto,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
        endTime: dto.endTime ? new Date(dto.endTime) : undefined,
      },
    });
    return new CalendarEventEntity(event);
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    await this.findOne(userId, id);
    await this.prisma.calendarEvent.delete({ where: { id } });
    return { message: 'Event berhasil dihapus' };
  }
}
