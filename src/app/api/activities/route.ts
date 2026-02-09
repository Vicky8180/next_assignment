import { NextRequest } from 'next/server';
import { ActivityService } from '@/lib/services/activity.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { ActivityType } from '@prisma/client';

/**
 * GET /api/activities
 * Get activities based on user role and filters
 * Query params: actorId, projectId, taskId, type, limit, offset
 */
async function getActivities(req: NextRequest) {
  const user = await getUserFromRequest(req);

  const { searchParams } = new URL(req.url);
  const actorId = searchParams.get('actorId') || undefined;
  const projectId = searchParams.get('projectId') || undefined;
  const taskId = searchParams.get('taskId') || undefined;
  const type = searchParams.get('type') as ActivityType | undefined;
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;
  const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined;

  const activities = await ActivityService.getActivities(user, {
    actorId,
    projectId,
    taskId,
    type,
    limit,
    offset,
  });

  return successResponse(activities);
}

export const GET = withErrorHandler(getActivities);
