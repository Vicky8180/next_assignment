/**
 * GET /api/projects/[id] - Get a project by ID
 * PUT /api/projects/[id] - Update a project
 * DELETE /api/projects/[id] - Delete a project
 */

import { NextRequest } from 'next/server';
import { ProjectService } from '@/lib/services/project.service';
import { updateProjectSchema } from '@/lib/validators/project.schema';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  const project = await ProjectService.getProject(user, id);

  return successResponse(project);
}

async function putHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;
  const body = await req.json();
  const validated = updateProjectSchema.parse(body);

  const project = await ProjectService.updateProject(user, id, validated);

  return successResponse(project);
}

async function deleteHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  await ProjectService.deleteProject(user, id);

  return successResponse({ message: 'Project deleted successfully' });
}

export const GET = withErrorHandler(getHandler);
export const PUT = withErrorHandler(putHandler);
export const DELETE = withErrorHandler(deleteHandler);
