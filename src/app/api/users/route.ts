/**
 * User Management API Routes
 * GET /api/users - Get all users
 * POST /api/users - Create a new user (admin only)
 */

import { NextRequest } from 'next/server';
import { UserService } from '@/lib/services/user.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { createUserSchema } from '@/lib/validators/user.schema';
import { ValidationError } from '@/lib/utils/errors';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  const users = query
    ? await UserService.searchUsers(user, query)
    : await UserService.getAllUsers(user);

  return successResponse(users);
}

async function postHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  const body = await req.json();

  // Validate request body
  const validation = createUserSchema.safeParse(body);
  if (!validation.success) {
    throw new ValidationError('Invalid user data', validation.error.issues);
  }

  const newUser = await UserService.createUser(user, validation.data);
  return successResponse(newUser, 201);
}

export const GET = withErrorHandler(getHandler);
export const POST = withErrorHandler(postHandler);
