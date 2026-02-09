/**
 * GET /api/tasks - Get tasks with optional filters
 * POST /api/tasks - Create a new task
 */

import { NextRequest } from 'next/server';
import { TaskService } from '@/lib/services/task.service';
import { createTaskSchema, taskQuerySchema } from '@/lib/validators/task.schema';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const { searchParams } = new URL(req.url);

  const filters = taskQuerySchema.parse({
    projectId: searchParams.get('projectId') || undefined,
    assigneeId: searchParams.get('assigneeId') || undefined,
    status: searchParams.get('status') || undefined,
    priority: searchParams.get('priority') || undefined,
  });

  const tasks = await TaskService.getTasks(user, filters);

  return successResponse(tasks);
}

async function postHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const body = await req.json();
  const validated = createTaskSchema.parse(body);

  const task = await TaskService.createTask(user, validated);

  return successResponse(task, 201);
}

export const GET = withErrorHandler(getHandler);
export const POST = withErrorHandler(postHandler);
