import { NextRequest } from 'next/server';
import { ActivityService } from '@/lib/services/activity.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';

/**
 * GET /api/projects/[id]/activities
 * Get activities for a specific project
 */
async function getProjectActivities(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  const { id } = await params;
  const projectId = id;

  const { searchParams } = new URL(req.url);
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;
  const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined;

  const activities = await ActivityService.getProjectActivities(user, projectId, limit, offset);

  return successResponse(activities);
}

export const GET = withErrorHandler(getProjectActivities);
