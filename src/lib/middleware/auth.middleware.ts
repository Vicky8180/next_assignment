/**
 * Authentication Middleware
 * Handles JWT verification and user authentication for API routes
 */

import { verifyToken, extractTokenFromHeader } from '@/lib/utils/jwt';
import { prisma } from '@/lib/prisma/client';
import { UnauthorizedError } from '@/lib/utils/errors';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
}

/**
 * Authenticates a request by verifying the JWT token
 * @param req - Request object
 * @returns Authenticated user or null
 */
export async function authenticateRequest(req: Request): Promise<AuthUser | null> {
  try {
    const authHeader = req.headers.get('authorization');
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return null;
    }

    const payload = verifyToken(token);

    // Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      return null;
    }

    return user;
  } catch (error) {
    return null;
  }
}

/**
 * Higher-order function to require authentication for route handlers
 * @param handler - Route handler function
 * @returns Wrapped handler with authentication
 */
export function requireAuth<T = any>(
  handler: (req: Request, context: T, user: AuthUser) => Promise<Response>
) {
  return async (req: Request, context: T): Promise<Response> => {
    const user = await authenticateRequest(req);

    if (!user) {
      throw new UnauthorizedError('Authentication required');
    }

    return handler(req, context, user);
  };
}

/**
 * Extracts user from request (used in API routes)
 * @param req - Request object
 * @returns User or throws error
 */
export async function getUserFromRequest(req: Request): Promise<AuthUser> {
  const user = await authenticateRequest(req);

  if (!user) {
    throw new UnauthorizedError('Authentication required');
  }

  return user;
}
