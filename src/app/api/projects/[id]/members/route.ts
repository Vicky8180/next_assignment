/**
 * GET /api/projects/[id]/members - Get project members
 * POST /api/projects/[id]/members - Add a member to project
 * DELETE /api/projects/[id]/members - Remove a member from project
 */

import { NextRequest } from 'next/server';
import { ProjectService } from '@/lib/services/project.service';
import { addMemberSchema, removeMemberSchema } from '@/lib/validators/project.schema';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;

  const members = await ProjectService.getMembers(user, id);

  return successResponse(members);
}

async function postHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;
  const body = await req.json();
  const validated = addMemberSchema.parse(body);

  const member = await ProjectService.addMember(user, id, validated.userId);

  return successResponse(member, 201);
}

async function deleteHandler(req: NextRequest, context: RouteContext) {
  const user = await getUserFromRequest(req);
  const { id } = await context.params;
  const body = await req.json();
  const validated = removeMemberSchema.parse(body);

  await ProjectService.removeMember(user, id, validated.userId);

  return successResponse({ message: 'Member removed successfully' });
}

export const GET = withErrorHandler(getHandler);
export const POST = withErrorHandler(postHandler);
export const DELETE = withErrorHandler(deleteHandler);
