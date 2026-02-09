import { ActivityRepository } from '../repositories/activity.repository';
import { ActivityType } from '@prisma/client';
import { AuthUser } from '../middleware/auth.middleware';
import { hasRole } from '../middleware/rbac.middleware';

export class ActivityService {
  /**
   * Log a new activity
   */
  static async logActivity(data: {
    type: ActivityType;
    description: string;
    actorId: string;
    projectId?: string;
    taskId?: string;
    metadata?: any;
  }) {
    return ActivityRepository.create(data);
  }

  /**
   * Get activities based on user role and filters
   */
  static async getActivities(
    user: AuthUser,
    filters?: {
      actorId?: string;
      projectId?: string;
      taskId?: string;
      type?: ActivityType;
      limit?: number;
      offset?: number;
    }
  ) {
    const limit = Math.min(filters?.limit || 50, 100); // Cap at 100
    const offset = filters?.offset || 0;

    // Admins can see all activities
    if (hasRole(user, ['ADMIN'])) {
      if (filters?.actorId || filters?.projectId || filters?.taskId || filters?.type) {
        return ActivityRepository.findMany({
          ...filters,
          limit,
          offset,
        });
      }
      return ActivityRepository.findAll(limit, offset);
    }

    // Members can only see activities related to their projects/tasks
    return ActivityRepository.findByUserId(user.id, limit, offset);
  }

  /**
   * Get activities for a specific project
   */
  static async getProjectActivities(
    user: AuthUser,
    projectId: string,
    limit?: number,
    offset?: number
  ) {
    // Users can see activities for projects they're part of
    // (validation should be done in the service layer before calling this)
    return ActivityRepository.findMany({
      projectId,
      limit: Math.min(limit || 50, 100),
      offset: offset || 0,
    });
  }

  /**
   * Get activities for a specific task
   */
  static async getTaskActivities(
    user: AuthUser,
    taskId: string,
    limit?: number,
    offset?: number
  ) {
    return ActivityRepository.findMany({
      taskId,
      limit: Math.min(limit || 50, 100),
      offset: offset || 0,
    });
  }

  /**
   * Get activities for a specific user (their own activities)
   */
  static async getUserActivities(
    requestingUser: AuthUser,
    targetUserId: string,
    limit?: number,
    offset?: number
  ) {
    // Admins can see any user's activities
    // Members can only see their own
    if (!hasRole(requestingUser, ['ADMIN']) && requestingUser.id !== targetUserId) {
      return ActivityRepository.findByUserId(requestingUser.id, limit, offset);
    }

    return ActivityRepository.findMany({
      actorId: targetUserId,
      limit: Math.min(limit || 50, 100),
      offset: offset || 0,
    });
  }

  // Helper methods for logging specific activity types

  static async logProjectCreated(actorId: string, projectId: string, projectName: string) {
    return this.logActivity({
      type: 'PROJECT_CREATED',
      description: `Created project "${projectName}"`,
      actorId,
      projectId,
      metadata: { projectName },
    });
  }

  static async logProjectUpdated(actorId: string, projectId: string, projectName: string, changes: any) {
    return this.logActivity({
      type: 'PROJECT_UPDATED',
      description: `Updated project "${projectName}"`,
      actorId,
      projectId,
      metadata: { projectName, changes },
    });
  }

  static async logProjectDeleted(actorId: string, projectId: string, projectName: string) {
    return this.logActivity({
      type: 'PROJECT_DELETED',
      description: `Deleted project "${projectName}"`,
      actorId,
      projectId,
      metadata: { projectName },
    });
  }

  static async logProjectStatusChanged(
    actorId: string,
    projectId: string,
    projectName: string,
    oldStatus: string,
    newStatus: string
  ) {
    return this.logActivity({
      type: 'PROJECT_STATUS_CHANGED',
      description: `Changed project "${projectName}" status from ${oldStatus} to ${newStatus}`,
      actorId,
      projectId,
      metadata: { projectName, oldStatus, newStatus },
    });
  }

  static async logMemberAdded(
    actorId: string,
    projectId: string,
    projectName: string,
    memberName: string,
    memberId: string
  ) {
    return this.logActivity({
      type: 'MEMBER_ADDED',
      description: `Added ${memberName} to project "${projectName}"`,
      actorId,
      projectId,
      metadata: { projectName, memberName, memberId },
    });
  }

  static async logMemberRemoved(
    actorId: string,
    projectId: string,
    projectName: string,
    memberName: string,
    memberId: string
  ) {
    return this.logActivity({
      type: 'MEMBER_REMOVED',
      description: `Removed ${memberName} from project "${projectName}"`,
      actorId,
      projectId,
      metadata: { projectName, memberName, memberId },
    });
  }

  static async logTaskCreated(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string,
    projectName: string
  ) {
    return this.logActivity({
      type: 'TASK_CREATED',
      description: `Created task "${taskTitle}" in project "${projectName}"`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle, projectName },
    });
  }

  static async logTaskUpdated(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string,
    changes: any
  ) {
    return this.logActivity({
      type: 'TASK_UPDATED',
      description: `Updated task "${taskTitle}"`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle, changes },
    });
  }

  static async logTaskDeleted(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string
  ) {
    return this.logActivity({
      type: 'TASK_DELETED',
      description: `Deleted task "${taskTitle}"`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle },
    });
  }

  static async logTaskAssigned(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string,
    assigneeName: string,
    assigneeId: string
  ) {
    return this.logActivity({
      type: 'TASK_ASSIGNED',
      description: `Assigned task "${taskTitle}" to ${assigneeName}`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle, assigneeName, assigneeId },
    });
  }

  static async logTaskStatusChanged(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string,
    oldStatus: string,
    newStatus: string
  ) {
    return this.logActivity({
      type: 'TASK_STATUS_CHANGED',
      description: `Changed task "${taskTitle}" status from ${oldStatus} to ${newStatus}`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle, oldStatus, newStatus },
    });
  }

  static async logTaskPriorityChanged(
    actorId: string,
    taskId: string,
    taskTitle: string,
    projectId: string,
    oldPriority: string,
    newPriority: string
  ) {
    return this.logActivity({
      type: 'TASK_PRIORITY_CHANGED',
      description: `Changed task "${taskTitle}" priority from ${oldPriority} to ${newPriority}`,
      actorId,
      taskId,
      projectId,
      metadata: { taskTitle, oldPriority, newPriority },
    });
  }
}
