/**
 * GET /api/projects - Get all projects for current user
 * POST /api/projects - Create a new project
 */

import { NextRequest } from 'next/server';
import { ProjectService } from '@/lib/services/project.service';
import { createProjectSchema } from '@/lib/validators/project.schema';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const projects = await ProjectService.getUserProjects(user);

  return successResponse(projects);
}

async function postHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const body = await req.json();
  const validated = createProjectSchema.parse(body);

  const project = await ProjectService.createProject(user, validated);

  return successResponse(project, 201);
}

export const GET = withErrorHandler(getHandler);
export const POST = withErrorHandler(postHandler);
