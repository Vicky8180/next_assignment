import { NextRequest } from 'next/server';
import { NotificationService } from '@/lib/services/notification.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';

/**
 * GET /api/notifications
 * Get notifications for the authenticated user
 * Query params: read (boolean), limit, offset
 */
async function getNotifications(req: NextRequest) {
  const user = await getUserFromRequest(req);

  const { searchParams } = new URL(req.url);
  const readParam = searchParams.get('read');
  const read = readParam !== null ? readParam === 'true' : undefined;
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;
  const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined;

  const notifications = await NotificationService.getNotifications(user, {
    read,
    limit,
    offset,
  });

  return successResponse(notifications);
}

export const GET = withErrorHandler(getNotifications);
