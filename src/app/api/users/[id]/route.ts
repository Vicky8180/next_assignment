/**
 * User Management API Routes - Individual User Operations
 * GET /api/users/[id] - Get a single user
 * PUT /api/users/[id] - Update a user (admin only)
 * DELETE /api/users/[id] - Delete a user (admin only)
 */

import { NextRequest } from 'next/server';
import { UserService } from '@/lib/services/user.service';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';
import { updateUserSchema } from '@/lib/validators/user.schema';
import { ValidationError } from '@/lib/utils/errors';

async function getHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await getUserFromRequest(req); // Ensure authenticated
  const { id } = await params;
  const user = await UserService.getUser(id);
  return successResponse(user);
}

async function putHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  const { id } = await params;
  const body = await req.json();

  // Validate request body
  const validation = updateUserSchema.safeParse(body);
  if (!validation.success) {
    throw new ValidationError('Invalid user data', validation.error.issues);
  }

  const updatedUser = await UserService.updateUser(user, id, validation.data);
  return successResponse(updatedUser);
}

async function deleteHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  const { id } = await params;
  const result = await UserService.deleteUser(user, id);
  return successResponse(result);
}

export const GET = withErrorHandler(getHandler);
export const PUT = withErrorHandler(putHandler);
export const DELETE = withErrorHandler(deleteHandler);
