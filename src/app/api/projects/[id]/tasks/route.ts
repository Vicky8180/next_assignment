/**
 * GET /api/projects/[id]/tasks - Get all tasks for a project
 */

import { NextRequest } from 'next/server';
import { TaskRepository } from '@/lib/repositories/task.repository';
import { ProjectRepository } from '@/lib/repositories/project.repository';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { ForbiddenError, NotFoundError } from '@/lib/utils/errors';

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  // Verify project exists
  const project = await ProjectRepository.findById(id);
  if (!project) {
    throw new NotFoundError('Project');
  }

  // Verify access
  const hasAccess = await ProjectRepository.hasAccess(id, user.id);
  if (!hasAccess && user.role !== 'ADMIN') {
    throw new ForbiddenError('You do not have access to this project');
  }

  const tasks = await TaskRepository.findByProject(id);

  return successResponse(tasks);
}

export const GET = withErrorHandler(getHandler);
