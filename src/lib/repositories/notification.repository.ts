import { prisma } from '../prisma/client';
import { NotificationType, Prisma } from '@prisma/client';

export class NotificationRepository {
  /**
   * Create a new notification
   */
  static async create(data: {
    type: NotificationType;
    title: string;
    message: string;
    userId: string;
    metadata?: any;
  }) {
    return prisma.notification.create({
      data: {
        type: data.type,
        title: data.title,
        message: data.message,
        userId: data.userId,
        metadata: data.metadata || Prisma.JsonNull,
      },
    });
  }

  /**
   * Create multiple notifications at once
   */
  static async createMany(notifications: Array<{
    type: NotificationType;
    title: string;
    message: string;
    userId: string;
    metadata?: any;
  }>) {
    return prisma.notification.createMany({
      data: notifications.map(notif => ({
        ...notif,
        metadata: notif.metadata || Prisma.JsonNull,
      })),
    });
  }

  /**
   * Get notifications for a user
   */
  static async findByUserId(
    userId: string,
    options?: {
      read?: boolean;
      limit?: number;
      offset?: number;
    }
  ) {
    const { read, limit = 50, offset = 0 } = options || {};

    const where: Prisma.NotificationWhereInput = { userId };
    if (read !== undefined) {
      where.read = read;
    }

    return prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get unread notification count for a user
   */
  static async countUnread(userId: string) {
    return prisma.notification.count({
      where: {
        userId,
        read: false,
      },
    });
  }

  /**
   * Mark a notification as read
   */
  static async markAsRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId, // Ensure user owns this notification
      },
      data: {
        read: true,
        readAt: new Date(),
      },
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: {
        userId,
        read: false,
      },
      data: {
        read: true,
        readAt: new Date(),
      },
    });
  }

  /**
   * Delete a notification
   */
  static async delete(notificationId: string, userId: string) {
    return prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId, // Ensure user owns this notification
      },
    });
  }

  /**
   * Delete all read notifications for a user
   */
  static async deleteAllRead(userId: string) {
    return prisma.notification.deleteMany({
      where: {
        userId,
        read: true,
      },
    });
  }

  /**
   * Delete old notifications (for cleanup/retention policy)
   */
  static async deleteOlderThan(date: Date) {
    return prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: date,
        },
        read: true, // Only delete read notifications
      },
    });
  }
}
