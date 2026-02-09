/**
 * GET /api/users - Get all users
 */

import { NextRequest } from 'next/server';
import { UserService } from '@/lib/services/user.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  const users = query
    ? await UserService.searchUsers(user, query)
    : await UserService.getAllUsers(user);

  return successResponse(users);
}

export const GET = withErrorHandler(getHandler);
