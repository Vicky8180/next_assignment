import { NotificationRepository } from '../repositories/notification.repository';
import { NotificationType } from '@prisma/client';
import { AuthUser } from '../middleware/auth.middleware';

export class NotificationService {
  /**
   * Create a notification for a user
   */
  static async createNotification(data: {
    type: NotificationType;
    title: string;
    message: string;
    userId: string;
    metadata?: any;
  }) {
    return NotificationRepository.create(data);
  }

  /**
   * Create notifications for multiple users
   */
  static async createNotificationsForUsers(
    userIds: string[],
    data: {
      type: NotificationType;
      title: string;
      message: string;
      metadata?: any;
    }
  ) {
    const notifications = userIds.map(userId => ({
      ...data,
      userId,
    }));

    return NotificationRepository.createMany(notifications);
  }

  /**
   * Get notifications for the authenticated user
   */
  static async getNotifications(
    user: AuthUser,
    options?: {
      read?: boolean;
      limit?: number;
      offset?: number;
    }
  ) {
    return NotificationRepository.findByUserId(user.id, {
      read: options?.read,
      limit: Math.min(options?.limit || 50, 100),
      offset: options?.offset || 0,
    });
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount(user: AuthUser) {
    return NotificationRepository.countUnread(user.id);
  }

  /**
   * Mark a notification as read
   */
  static async markAsRead(user: AuthUser, notificationId: string) {
    return NotificationRepository.markAsRead(notificationId, user.id);
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(user: AuthUser) {
    return NotificationRepository.markAllAsRead(user.id);
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(user: AuthUser, notificationId: string) {
    return NotificationRepository.delete(notificationId, user.id);
  }

  /**
   * Delete all read notifications
   */
  static async deleteAllRead(user: AuthUser) {
    return NotificationRepository.deleteAllRead(user.id);
  }

  // Helper methods for creating specific notification types

  static async notifyTaskAssigned(
    assigneeId: string,
    taskTitle: string,
    taskId: string,
    assignedBy: string
  ) {
    return this.createNotification({
      type: 'TASK_ASSIGNED',
      title: 'New Task Assigned',
      message: `${assignedBy} assigned you the task "${taskTitle}"`,
      userId: assigneeId,
      metadata: { taskId, taskTitle, assignedBy },
    });
  }

  static async notifyTaskUpdated(
    userIds: string[],
    taskTitle: string,
    taskId: string,
    updatedBy: string,
    changes: string[]
  ) {
    return this.createNotificationsForUsers(userIds, {
      type: 'TASK_UPDATED',
      title: 'Task Updated',
      message: `${updatedBy} updated task "${taskTitle}": ${changes.join(', ')}`,
      metadata: { taskId, taskTitle, updatedBy, changes },
    });
  }

  static async notifyTaskDueSoon(
    assigneeId: string,
    taskTitle: string,
    taskId: string,
    dueDate: Date
  ) {
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    return this.createNotification({
      type: 'TASK_DUE_SOON',
      title: 'Task Due Soon',
      message: `Task "${taskTitle}" is due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`,
      userId: assigneeId,
      metadata: { taskId, taskTitle, dueDate: dueDate.toISOString() },
    });
  }

  static async notifyProjectUpdated(
    memberIds: string[],
    projectName: string,
    projectId: string,
    updatedBy: string
  ) {
    return this.createNotificationsForUsers(memberIds, {
      type: 'PROJECT_UPDATED',
      title: 'Project Updated',
      message: `${updatedBy} updated project "${projectName}"`,
      metadata: { projectId, projectName, updatedBy },
    });
  }

  static async notifyMemberAdded(
    newMemberId: string,
    projectName: string,
    projectId: string,
    addedBy: string
  ) {
    return this.createNotification({
      type: 'MEMBER_ADDED',
      title: 'Added to Project',
      message: `${addedBy} added you to project "${projectName}"`,
      userId: newMemberId,
      metadata: { projectId, projectName, addedBy },
    });
  }

  static async notifyMention(
    userId: string,
    mentionedBy: string,
    context: string,
    resourceType: 'task' | 'project',
    resourceId: string
  ) {
    return this.createNotification({
      type: 'MENTION',
      title: 'You were mentioned',
      message: `${mentionedBy} mentioned you in ${context}`,
      userId,
      metadata: { mentionedBy, context, resourceType, resourceId },
    });
  }
}
