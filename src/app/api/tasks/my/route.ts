/**
 * GET /api/tasks/my - Get tasks assigned to current user
 */

import { NextRequest } from 'next/server';
import { TaskService } from '@/lib/services/task.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const tasks = await TaskService.getMyTasks(user);

  return successResponse(tasks);
}

export const GET = withErrorHandler(getHandler);
