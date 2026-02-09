/**
 * Error Handler Middleware
 * Centralized error handling for API routes
 */

import { NextRequest } from 'next/server';
import { AppError } from '@/lib/utils/errors';
import { errorResponse } from '@/lib/utils/api-response';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

/**
 * Handles errors and returns appropriate API response
 * @param error - Error object
 * @returns API error response
 */
export function handleError(error: unknown): Response {
  console.error('API Error:', error);

  // Handle custom AppError
  if (error instanceof AppError) {
    return errorResponse(error.code, error.message, error.statusCode, error.details);
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const formattedErrors = error.issues?.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    })) || [];
    return errorResponse('VALIDATION_ERROR', 'Validation failed', 400, formattedErrors);
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        // Unique constraint violation
        const field = (error.meta?.target as string[])?.join(', ') || 'field';
        return errorResponse(
          'CONFLICT',
          `A record with this ${field} already exists`,
          409
        );
      case 'P2025':
        // Record not found
        return errorResponse('NOT_FOUND', 'Resource not found', 404);
      case 'P2003':
        // Foreign key constraint violation
        return errorResponse(
          'BAD_REQUEST',
          'Invalid reference to related resource',
          400
        );
      default:
        return errorResponse('DATABASE_ERROR', 'Database operation failed', 500);
    }
  }

  // Handle generic errors
  if (error instanceof Error) {
    return errorResponse('INTERNAL_ERROR', error.message, 500);
  }

  // Unknown error
  return errorResponse('INTERNAL_ERROR', 'An unexpected error occurred', 500);
}

/**
 * Wraps an async route handler with error handling
 * @param handler - Async route handler
 * @returns Wrapped handler with error handling
 */
export function withErrorHandler<T = any>(
  handler: (req: NextRequest, context: T) => Promise<Response>
) {
  return async (req: NextRequest, context: T): Promise<Response> => {
    try {
      return await handler(req, context);
    } catch (error) {
      return handleError(error);
    }
  };
}
