/**
 * Project Repository
 * Data access layer for project-related database operations
 */

import { prisma } from '@/lib/prisma/client';
import { Prisma } from '@prisma/client';

export class ProjectRepository {
  /**
   * Creates a new project
   */
  static async create(data: Prisma.ProjectCreateInput) {
    return prisma.project.create({
      data,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });
  }

  /**
   * Finds a project by ID with full details
   */
  static async findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        tasks: {
          include: {
            assignee: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });
  }

  /**
   * Gets all projects for a user (owned or member)
   */
  static async findByUser(userId: string) {
    return prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  /**
   * Updates a project
   */
  static async update(id: string, data: Prisma.ProjectUpdateInput) {
    return prisma.project.update({
      where: { id },
      data,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });
  }

  /**
   * Deletes a project
   */
  static async delete(id: string) {
    return prisma.project.delete({
      where: { id },
    });
  }

  /**
   * Adds a member to a project
   */
  static async addMember(projectId: string, userId: string) {
    return prisma.projectMember.create({
      data: {
        projectId,
        userId,
      },
      include: {
        user: {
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
   * Removes a member from a project
   */
  static async removeMember(projectId: string, userId: string) {
    return prisma.projectMember.deleteMany({
      where: {
        projectId,
        userId,
      },
    });
  }

  /**
   * Checks if user is a member of a project
   */
  static async isMember(projectId: string, userId: string): Promise<boolean> {
    const count = await prisma.projectMember.count({
      where: {
        projectId,
        userId,
      },
    });
    return count > 0;
  }

  /**
   * Gets all members of a project
   */
  static async getMembers(projectId: string) {
    return prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  /**
   * Checks if user has access to project (owner or member)
   */
  static async hasAccess(projectId: string, userId: string): Promise<boolean> {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
    });
    return !!project;
  }
}
