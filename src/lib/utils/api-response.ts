/**
 * API Response Utilities
 * Standardized response format for all API endpoints
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Creates a successful API response
 */
export function successResponse<T>(data: T, statusCode: number = 200): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  };

  return Response.json(response, { status: statusCode });
}

/**
 * Creates an error API response
 */
export function errorResponse(
  code: string,
  message: string,
  statusCode: number = 400,
  details?: any
): Response {
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };

  return Response.json(response, { status: statusCode });
}

/**
 * Creates a validation error response
 */
export function validationErrorResponse(errors: any): Response {
  return errorResponse('VALIDATION_ERROR', 'Validation failed', 400, errors);
}

/**
 * Creates a not found error response
 */
export function notFoundResponse(resource: string): Response {
  return errorResponse('NOT_FOUND', `${resource} not found`, 404);
}

/**
 * Creates an unauthorized error response
 */
export function unauthorizedResponse(message: string = 'Unauthorized access'): Response {
  return errorResponse('UNAUTHORIZED', message, 401);
}

/**
 * Creates a forbidden error response
 */
export function forbiddenResponse(message: string = 'Insufficient permissions'): Response {
  return errorResponse('FORBIDDEN', message, 403);
}
