/**
 * Change Password API Route
 * PUT /api/auth/change-password - Change current user's password
 */

import { NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { changePasswordSchema } from '@/lib/validators/auth.schema';
import { ValidationError } from '@/lib/utils/errors';

async function putHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const body = await req.json();

  // Validate request body
  const validation = changePasswordSchema.safeParse(body);
  if (!validation.success) {
    throw new ValidationError('Invalid password data', validation.error.issues);
  }

  await AuthService.changePassword(user.id, validation.data);
  return successResponse({ message: 'Password changed successfully' });
}

export const PUT = withErrorHandler(putHandler);
