import { NextRequest } from 'next/server';
import { NotificationService } from '@/lib/services/notification.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';

/**
 * PUT /api/notifications/mark-all-read
 * Mark all notifications as read for the authenticated user
 */
async function markAllAsRead(req: NextRequest) {
  const user = await getUserFromRequest(req);

  await NotificationService.markAllAsRead(user);

  return successResponse({ message: 'All notifications marked as read' });
}

export const PUT = withErrorHandler(markAllAsRead);
