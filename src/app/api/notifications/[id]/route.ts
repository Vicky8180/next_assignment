import { NextRequest } from 'next/server';
import { NotificationService } from '@/lib/services/notification.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { successResponse } from '@/lib/utils/api-response';

/**
 * PUT /api/notifications/[id]/read
 * Mark a notification as read
 */
async function markAsRead(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  const { id } = await params;
  const notificationId = id;

  await NotificationService.markAsRead(user, notificationId);

  return successResponse({ message: 'Notification marked as read' });
}

/**
 * DELETE /api/notifications/[id]
 * Delete a notification
 */
async function deleteNotification(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  const { id } = await params;
  const notificationId = id;

  await NotificationService.deleteNotification(user, notificationId);

  return successResponse({ message: 'Notification deleted' });
}

export const PUT = withErrorHandler(markAsRead);
export const DELETE = withErrorHandler(deleteNotification);
