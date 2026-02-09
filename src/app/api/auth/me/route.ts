/**
 * GET /api/auth/me
 * Get current user profile
 */

import { NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function handler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const profile = await AuthService.getProfile(user.id);

  return successResponse(profile);
}

export const GET = withErrorHandler(handler);
