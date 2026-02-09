/**
 * Task Repository
 * Data access layer for task-related database operations
 */

import { prisma } from '@/lib/prisma/client';
import { Prisma } from '@prisma/client';

export interface TaskFilters {
  projectId?: string;
  assigneeId?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
}

export class TaskRepository {
  /**
   * Creates a new task
   */
  static async create(data: Prisma.TaskCreateInput) {
    return prisma.task.create({
      data,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Finds a task by ID
   */
  static async findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            ownerId: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Gets tasks with optional filters
   */
  static async findMany(filters: TaskFilters, userId?: string) {
    const where: Prisma.TaskWhereInput = {};

    if (filters.projectId) {
      where.projectId = filters.projectId;
    }

    if (filters.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    // If userId is provided, only get tasks from accessible projects
    if (userId) {
      where.project = {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      };
    }

    return prisma.task.findMany({
      where,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { status: 'asc' },
        { priority: 'desc' },
        { dueDate: 'asc' },
      ],
    });
  }

  /**
   * Gets tasks assigned to a specific user
   */
  static async findByAssignee(userId: string) {
    return prisma.task.findMany({
      where: { assigneeId: userId },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' },
      ],
    });
  }

  /**
   * Gets tasks for a specific project
   */
  static async findByProject(projectId: string) {
    return prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { status: 'asc' },
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  /**
   * Updates a task
   */
  static async update(id: string, data: Prisma.TaskUpdateInput) {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Deletes a task
   */
  static async delete(id: string) {
    return prisma.task.delete({
      where: { id },
    });
  }

  /**
   * Gets task statistics for dashboard
   */
  static async getStatsByUser(userId: string) {
    const [total, byStatus, byPriority] = await Promise.all([
      // Total tasks assigned to user
      prisma.task.count({
        where: { assigneeId: userId },
      }),

      // Tasks by status
      prisma.task.groupBy({
        by: ['status'],
        where: { assigneeId: userId },
        _count: true,
      }),

      // Tasks by priority
      prisma.task.groupBy({
        by: ['priority'],
        where: { assigneeId: userId },
        _count: true,
      }),
    ]);

    return {
      total,
      byStatus,
      byPriority,
    };
  }

  /**
   * Gets task statistics for a project
   */
  static async getStatsByProject(projectId: string) {
    const [total, byStatus, byPriority] = await Promise.all([
      prisma.task.count({
        where: { projectId },
      }),

      prisma.task.groupBy({
        by: ['status'],
        where: { projectId },
        _count: true,
      }),

      prisma.task.groupBy({
        by: ['priority'],
        where: { projectId },
        _count: true,
      }),
    ]);

    return {
      total,
      byStatus,
      byPriority,
    };
  }
}
