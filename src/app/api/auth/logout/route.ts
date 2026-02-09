/**
 * POST /api/auth/logout
 * User logout endpoint (client-side token removal)
 */

import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function handler() {
  // Since we're using JWT, logout is handled client-side
  // This endpoint exists for consistency and future server-side session handling
  return successResponse({ message: 'Logged out successfully' });
}

export const POST = withErrorHandler(handler);
