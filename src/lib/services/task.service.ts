/**
 * Task Service
 * Business logic for task operations
 */

import { TaskRepository, type TaskFilters } from '@/lib/repositories/task.repository';
import { ProjectRepository } from '@/lib/repositories/project.repository';
import { NotFoundError, ForbiddenError } from '@/lib/utils/errors';
import { requirePermission } from '@/lib/middleware/rbac.middleware';
import type { AuthUser } from '@/lib/middleware/auth.middleware';
import type { CreateTaskInput, UpdateTaskInput } from '@/lib/validators/task.schema';
import { ActivityService } from './activity.service';
import { NotificationService } from './notification.service';

export class TaskService {
  /**
   * Creates a new task
   */
  static async createTask(user: AuthUser, data: CreateTaskInput) {
    requirePermission(user, 'task:create');

    // Verify project exists and user has access
    const project = await ProjectRepository.findById(data.projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    const hasAccess = await ProjectRepository.hasAccess(data.projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this project');
    }

    // If assignee is specified, verify they are a project member or owner
    if (data.assigneeId) {
      const isMember = await ProjectRepository.isMember(data.projectId, data.assigneeId);
      const isOwner = project.ownerId === data.assigneeId;
      if (!isMember && !isOwner) {
        throw new ForbiddenError('Assignee must be a project member');
      }
    }

    const task = await TaskRepository.create({
      title: data.title,
      description: data.description,
      priority: data.priority || 'MEDIUM',
      status: data.status || 'TODO',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      project: {
        connect: { id: data.projectId },
      },
      creator: {
        connect: { id: user.id },
      },
      ...(data.assigneeId && {
        assignee: {
          connect: { id: data.assigneeId },
        },
      }),
    });

    // Log activity
    await ActivityService.logTaskCreated(user.id, task.id, task.title, data.projectId, project.name);

    // Notify assignee if task is assigned to someone else
    if (data.assigneeId && data.assigneeId !== user.id) {
      const assignee = task.assignee;
      if (assignee) {
        await NotificationService.notifyTaskAssigned(
          data.assigneeId,
          task.title,
          task.id,
          user.name
        );
        await ActivityService.logTaskAssigned(
          user.id,
          task.id,
          task.title,
          data.projectId,
          assignee.name,
          data.assigneeId
        );
      }
    }

    return task;
  }

  /**
   * Gets a task by ID
   */
  static async getTask(user: AuthUser, taskId: string) {
    requirePermission(user, 'task:read');

    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    // Check if user has access to the project
    const hasAccess = await ProjectRepository.hasAccess(task.projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this task');
    }

    return task;
  }

  /**
   * Gets tasks with optional filters
   */
  static async getTasks(user: AuthUser, filters: TaskFilters) {
    requirePermission(user, 'task:read');

    // If projectId filter is provided, verify access
    if (filters.projectId) {
      const hasAccess = await ProjectRepository.hasAccess(filters.projectId, user.id);
      if (!hasAccess && user.role !== 'ADMIN') {
        throw new ForbiddenError('You do not have access to this project');
      }
    }

    // Get tasks, filtered by user's accessible projects
    return TaskRepository.findMany(filters, user.id);
  }

  /**
   * Gets tasks assigned to current user
   */
  static async getMyTasks(user: AuthUser) {
    requirePermission(user, 'task:read');
    return TaskRepository.findByAssignee(user.id);
  }

  /**
   * Updates a task
   */
  static async updateTask(user: AuthUser, taskId: string, data: UpdateTaskInput) {
    requirePermission(user, 'task:update');

    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    // Check if user has access to the project
    const hasAccess = await ProjectRepository.hasAccess(task.projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this task');
    }

    // If assignee is being changed, verify they are a project member or owner
    if (data.assigneeId !== undefined) {
      if (data.assigneeId) {
        const isMember = await ProjectRepository.isMember(task.projectId, data.assigneeId);
        const project = await ProjectRepository.findById(task.projectId);
        const isOwner = project?.ownerId === data.assigneeId;
        if (!isMember && !isOwner) {
          throw new ForbiddenError('Assignee must be a project member');
        }
      }
    }

    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }
    if (data.assigneeId !== undefined) {
      if (data.assigneeId) {
        updateData.assignee = { connect: { id: data.assigneeId } };
      } else {
        updateData.assignee = { disconnect: true };
      }
    }

    const updatedTask = await TaskRepository.update(taskId, updateData);

    // Track changes for logging and notifications
    const changes: string[] = [];
    if (data.status && data.status !== task.status) {
      changes.push('status');
      await ActivityService.logTaskStatusChanged(
        user.id,
        taskId,
        task.title,
        task.projectId,
        task.status,
        data.status
      );
    }
    if (data.priority && data.priority !== task.priority) {
      changes.push('priority');
      await ActivityService.logTaskPriorityChanged(
        user.id,
        taskId,
        task.title,
        task.projectId,
        task.priority,
        data.priority
      );
    }
    if (data.title || data.description) {
      changes.push(data.title ? 'title' : 'description');
    }

    // Log general task update if changes were made
    if (changes.length > 0 && !data.status && !data.priority) {
      await ActivityService.logTaskUpdated(user.id, taskId, task.title, task.projectId, data);
    }

    // Handle assignee change notification
    if (data.assigneeId !== undefined && data.assigneeId !== task.assigneeId) {
      if (data.assigneeId && data.assigneeId !== user.id) {
        const assignee = updatedTask.assignee;
        if (assignee) {
          await NotificationService.notifyTaskAssigned(
            data.assigneeId,
            task.title,
            taskId,
            user.name
          );
          await ActivityService.logTaskAssigned(
            user.id,
            taskId,
            task.title,
            task.projectId,
            assignee.name,
            data.assigneeId
          );
        }
      }
    }

    // Notify task participants about updates (except the updater)
    if (changes.length > 0) {
      const notifyIds: string[] = [];
      if (task.assigneeId && task.assigneeId !== user.id) {
        notifyIds.push(task.assigneeId);
      }
      if (task.creatorId !== user.id && !notifyIds.includes(task.creatorId)) {
        notifyIds.push(task.creatorId);
      }

      if (notifyIds.length > 0) {
        await NotificationService.notifyTaskUpdated(
          notifyIds,
          task.title,
          taskId,
          user.name,
          changes
        );
      }
    }

    return updatedTask;
  }

  /**
   * Deletes a task
   */
  static async deleteTask(user: AuthUser, taskId: string) {
    requirePermission(user, 'task:delete');

    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Task');
    }

    // Check if user has access to the project
    const hasAccess = await ProjectRepository.hasAccess(task.projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this task');
    }

    // Only creator, project owner, or admin can delete
    const project = await ProjectRepository.findById(task.projectId);
    if (
      task.creatorId !== user.id &&
      project?.ownerId !== user.id &&
      user.role !== 'ADMIN'
    ) {
      throw new ForbiddenError('Only task creator, project owner, or admin can delete tasks');
    }

    // Log activity before deletion
    await ActivityService.logTaskDeleted(user.id, taskId, task.title, task.projectId);

    return TaskRepository.delete(taskId);
  }

  /**
   * Gets task statistics for dashboard
   */
  static async getMyTaskStats(user: AuthUser) {
    requirePermission(user, 'task:read');
    return TaskRepository.getStatsByUser(user.id);
  }

  /**
   * Gets task statistics for a project
   */
  static async getProjectTaskStats(user: AuthUser, projectId: string) {
    requirePermission(user, 'task:read');

    // Verify access to project
    const hasAccess = await ProjectRepository.hasAccess(projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this project');
    }

    return TaskRepository.getStatsByProject(projectId);
  }
}
