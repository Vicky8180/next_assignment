/**
 * POST /api/auth/signup
 * User registration endpoint
 */

import { NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { signupSchema } from '@/lib/validators/auth.schema';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function handler(req: NextRequest) {
  const body = await req.json();
  const validated = signupSchema.parse(body);

  const result = await AuthService.signup(validated);

  return successResponse(result, 201);
}

export const POST = withErrorHandler(handler);
