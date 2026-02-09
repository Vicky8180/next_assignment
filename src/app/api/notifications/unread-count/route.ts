import { NextRequest } from 'next/server';
import { NotificationService } from '@/lib/services/notification.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';

/**
 * GET /api/notifications/unread-count
 * Get the count of unread notifications
 */
async function getUnreadCount(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const count = await NotificationService.getUnreadCount(user);

  return successResponse({ count });
}

export const GET = withErrorHandler(getUnreadCount);
