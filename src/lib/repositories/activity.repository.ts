import { prisma } from '../prisma/client';
import { ActivityType, Prisma } from '@prisma/client';

export class ActivityRepository {
  /**
   * Create a new activity record
   */
  static async create(data: {
    type: ActivityType;
    description: string;
    actorId: string;
    projectId?: string;
    taskId?: string;
    metadata?: any;
  }) {
    return prisma.activity.create({
      data: {
        type: data.type,
        description: data.description,
        actorId: data.actorId,
        projectId: data.projectId,
        taskId: data.taskId,
        metadata: data.metadata || Prisma.JsonNull,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Get activities with filtering and pagination
   */
  static async findMany(options: {
    actorId?: string;
    projectId?: string;
    taskId?: string;
    type?: ActivityType;
    limit?: number;
    offset?: number;
  }) {
    const { actorId, projectId, taskId, type, limit = 50, offset = 0 } = options;

    const where: Prisma.ActivityWhereInput = {};

    if (actorId) where.actorId = actorId;
    if (projectId) where.projectId = projectId;
    if (taskId) where.taskId = taskId;
    if (type) where.type = type;

    return prisma.activity.findMany({
      where,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get activities for a specific user (includes their projects and tasks)
   */
  static async findByUserId(userId: string, limit: number = 50, offset: number = 0) {
    return prisma.activity.findMany({
      where: {
        OR: [
          { actorId: userId },
          {
            project: {
              OR: [
                { ownerId: userId },
                { members: { some: { userId } } },
              ],
            },
          },
          {
            task: {
              OR: [
                { assigneeId: userId },
                { creatorId: userId },
              ],
            },
          },
        ],
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get all activities (admin only)
   */
  static async findAll(limit: number = 50, offset: number = 0) {
    return prisma.activity.findMany({
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get activity count for filtering
   */
  static async count(where?: Prisma.ActivityWhereInput) {
    return prisma.activity.count({ where });
  }

  /**
   * Delete old activities (for cleanup/retention policy)
   */
  static async deleteOlderThan(date: Date) {
    return prisma.activity.deleteMany({
      where: {
        createdAt: {
          lt: date,
        },
      },
    });
  }
}
