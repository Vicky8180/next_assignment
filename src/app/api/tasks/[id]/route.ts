/**
 * GET /api/tasks/[id] - Get a task by ID
 * PUT /api/tasks/[id] - Update a task
 * PATCH /api/tasks/[id] - Partially update a task
 * DELETE /api/tasks/[id] - Delete a task
 */

import { NextRequest } from 'next/server';
import { TaskService } from '@/lib/services/task.service';
import { updateTaskSchema } from '@/lib/validators/task.schema';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  const task = await TaskService.getTask(user, id);

  return successResponse(task);
}

async function putHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;
  const body = await req.json();
  const validated = updateTaskSchema.parse(body);

  const task = await TaskService.updateTask(user, id, validated);

  return successResponse(task);
}

async function deleteHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  await TaskService.deleteTask(user, id);

  return successResponse({ message: 'Task deleted successfully' });
}

export const GET = withErrorHandler(getHandler);
export const PUT = withErrorHandler(putHandler);
export const PATCH = withErrorHandler(putHandler); // PATCH uses same handler as PUT
export const DELETE = withErrorHandler(deleteHandler);
