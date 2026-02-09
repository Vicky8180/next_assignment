/**
 * POST /api/auth/login
 * User login endpoint
 */

import { NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { loginSchema } from '@/lib/validators/auth.schema';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function handler(req: NextRequest) {
  const body = await req.json();
  const validated = loginSchema.parse(body);

  const result = await AuthService.login(validated);

  return successResponse(result);
}

export const POST = withErrorHandler(handler);
