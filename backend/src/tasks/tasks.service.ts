import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { TaskEntity } from './entities/task.entity';
import { ITaskStats } from './interface/task.interface';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateTaskDto): Promise<TaskEntity> {
    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
    return new TaskEntity(task);
  }

  async findAll(userId: string, query: QueryTaskDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where = {
      userId,
      ...(query.status && { status: query.status }),
      ...(query.priority && { priority: query.priority }),
      ...(query.search && {
        title: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      items: items.map((t) => new TaskEntity(t)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(userId: string, id: string): Promise<TaskEntity> {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task tidak ditemukan');
    if (task.userId !== userId) throw new ForbiddenException();
    return new TaskEntity(task);
  }

  async update(userId: string, id: string, dto: UpdateTaskDto): Promise<TaskEntity> {
    await this.findOne(userId, id);

    const task = await this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        completedAt: dto.status === TaskStatus.DONE ? new Date() : undefined,
      },
    });
    return new TaskEntity(task);
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    await this.findOne(userId, id);
    await this.prisma.task.delete({ where: { id } });
    return { message: 'Task berhasil dihapus' };
  }

  async getStats(userId: string): Promise<ITaskStats> {
    const tasks = await this.prisma.task.findMany({ where: { userId } });
    const now = new Date();

    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === TaskStatus.TODO).length,
      inProgress: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
      done: tasks.filter((t) => t.status === TaskStatus.DONE).length,
      overdue: tasks.filter(
        (t) => t.dueDate && t.dueDate < now && t.status !== TaskStatus.DONE,
      ).length,
    };
  }
}
