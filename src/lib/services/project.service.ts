/**
 * Project Service
 * Business logic for project operations
 */

import { ProjectRepository } from '@/lib/repositories/project.repository';
import { NotFoundError, ForbiddenError } from '@/lib/utils/errors';
import { requireOwnerOrAdmin, requirePermission } from '@/lib/middleware/rbac.middleware';
import type { AuthUser } from '@/lib/middleware/auth.middleware';
import type { CreateProjectInput, UpdateProjectInput } from '@/lib/validators/project.schema';
import { ActivityService } from './activity.service';
import { NotificationService } from './notification.service';

export class ProjectService {
  /**
   * Creates a new project
   */
  static async createProject(user: AuthUser, data: CreateProjectInput) {
    requirePermission(user, 'project:create');

    const project = await ProjectRepository.create({
      name: data.name,
      description: data.description,
      status: data.status || 'ACTIVE',
      owner: {
        connect: { id: user.id },
      },
    });

    // Automatically add owner as a member
    await ProjectRepository.addMember(project.id, user.id);

    // Log activity
    await ActivityService.logProjectCreated(user.id, project.id, project.name);

    return project;
  }

  /**
   * Gets a project by ID
   */
  static async getProject(user: AuthUser, projectId: string) {
    requirePermission(user, 'project:read');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Check if user has access to this project
    const hasAccess = await ProjectRepository.hasAccess(projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this project');
    }

    return project;
  }

  /**
   * Gets all projects for a user
   */
  static async getUserProjects(user: AuthUser) {
    requirePermission(user, 'project:read');
    return ProjectRepository.findByUser(user.id);
  }

  /**
   * Updates a project
   */
  static async updateProject(user: AuthUser, projectId: string, data: UpdateProjectInput) {
    requirePermission(user, 'project:update');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Only owner or admin can update
    requireOwnerOrAdmin(user, project.ownerId);

    const oldStatus = project.status;
    const updated = await ProjectRepository.update(projectId, data);

    // Log activity
    if (data.status && data.status !== oldStatus) {
      await ActivityService.logProjectStatusChanged(
        user.id,
        projectId,
        project.name,
        oldStatus,
        data.status
      );
    } else {
      await ActivityService.logProjectUpdated(user.id, projectId, project.name, data);
    }

    // Notify project members (except the updater)
    const members = await ProjectRepository.getMembers(projectId);
    const memberIds = members
      .filter((member: any) => member.user.id !== user.id)
      .map((member: any) => member.user.id);

    if (memberIds.length > 0) {
      await NotificationService.notifyProjectUpdated(
        memberIds,
        project.name,
        projectId,
        user.name
      );
    }

    return updated;
  }

  /**
   * Deletes a project
   */
  static async deleteProject(user: AuthUser, projectId: string) {
    requirePermission(user, 'project:delete');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Only owner or admin can delete
    requireOwnerOrAdmin(user, project.ownerId);

    // Log activity before deletion
    await ActivityService.logProjectDeleted(user.id, projectId, project.name);

    return ProjectRepository.delete(projectId);
  }

  /**
   * Adds a member to a project
   */
  static async addMember(user: AuthUser, projectId: string, memberUserId: string) {
    requirePermission(user, 'member:add');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Only owner or admin can add members
    requireOwnerOrAdmin(user, project.ownerId);

    // Check if already a member
    const isMember = await ProjectRepository.isMember(projectId, memberUserId);
    if (isMember) {
      throw new ForbiddenError('User is already a member of this project');
    }

    const result = await ProjectRepository.addMember(projectId, memberUserId);
    const memberName = result.user.name;

    // Log activity
    await ActivityService.logMemberAdded(user.id, projectId, project.name, memberName, memberUserId);

    // Notify the new member
    await NotificationService.notifyMemberAdded(memberUserId, project.name, projectId, user.name);

    return result;
  }

  /**
   * Removes a member from a project
   */
  static async removeMember(user: AuthUser, projectId: string, memberUserId: string) {
    requirePermission(user, 'member:remove');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Only owner or admin can remove members
    requireOwnerOrAdmin(user, project.ownerId);

    // Cannot remove the owner
    if (memberUserId === project.ownerId) {
      throw new ForbiddenError('Cannot remove project owner');
    }

    // Get member info before removal
    const members = await ProjectRepository.getMembers(projectId);
    const member = members.find((m: any) => m.user.id === memberUserId);
    const memberName = member?.user.name || 'Unknown';

    const result = await ProjectRepository.removeMember(projectId, memberUserId);

    // Log activity
    await ActivityService.logMemberRemoved(user.id, projectId, project.name, memberName, memberUserId);

    return result;
  }

  /**
   * Gets all members of a project
   */
  static async getMembers(user: AuthUser, projectId: string) {
    requirePermission(user, 'project:read');

    const project = await ProjectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project');
    }

    // Check if user has access
    const hasAccess = await ProjectRepository.hasAccess(projectId, user.id);
    if (!hasAccess && user.role !== 'ADMIN') {
      throw new ForbiddenError('You do not have access to this project');
    }

    return ProjectRepository.getMembers(projectId);
  }
}
