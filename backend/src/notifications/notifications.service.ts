import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationEntity } from './entities/notification.entity';
import { INotificationCount } from './interface/notification.interface';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateNotificationDto): Promise<NotificationEntity> {
    const notification = await this.prisma.notification.create({
      data: { userId, ...dto },
    });
    return new NotificationEntity(notification);
  }

  async findAll(userId: string) {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return notifications.map((n) => new NotificationEntity(n));
  }

  async getCount(userId: string): Promise<INotificationCount> {
    const [total, unread] = await Promise.all([
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, read: false } }),
    ]);
    return { total, unread };
  }

  async markAsRead(userId: string, id: string): Promise<NotificationEntity> {
    const notif = await this.prisma.notification.findUnique({ where: { id } });
    if (!notif) throw new NotFoundException('Notifikasi tidak ditemukan');
    if (notif.userId !== userId) throw new ForbiddenException();

    const updated = await this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    return new NotificationEntity(updated);
  }

  async markAllAsRead(userId: string): Promise<{ message: string }> {
    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    return { message: 'Semua notifikasi ditandai sudah dibaca' };
  }

  async remove(userId: string, id: string): Promise<{ message: string }> {
    const notif = await this.prisma.notification.findUnique({ where: { id } });
    if (!notif) throw new NotFoundException('Notifikasi tidak ditemukan');
    if (notif.userId !== userId) throw new ForbiddenException();
    await this.prisma.notification.delete({ where: { id } });
    return { message: 'Notifikasi berhasil dihapus' };
  }
}
