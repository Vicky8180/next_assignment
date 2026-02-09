/**
 * Role-Based Access Control (RBAC) Middleware
 * Handles permission checks and role-based authorization
 */

import { ForbiddenError } from '@/lib/utils/errors';
import { AuthUser } from './auth.middleware';

type Permission =
  | 'project:create'
  | 'project:read'
  | 'project:update'
  | 'project:delete'
  | 'task:create'
  | 'task:read'
  | 'task:update'
  | 'task:delete'
  | 'user:manage'
  | 'member:add'
  | 'member:remove';

type Role = 'ADMIN' | 'MEMBER';

/**
 * Permission mapping for each role
 */
const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    'project:create',
    'project:read',
    'project:update',
    'project:delete',
    'task:create',
    'task:read',
    'task:update',
    'task:delete',
    'user:manage',
    'member:add',
    'member:remove',
  ],
  MEMBER: [
    'project:create',
    'project:read',
    'project:update',
    'task:create',
    'task:read',
    'task:update',
    'member:add',
  ],
};

/**
 * Checks if a user has a specific permission
 * @param user - Authenticated user
 * @param permission - Permission to check
 * @returns True if user has permission
 */
export function hasPermission(user: AuthUser, permission: Permission): boolean {
  const permissions = rolePermissions[user.role] || [];
  return permissions.includes(permission);
}

/**
 * Checks if user has one of the specified roles
 * @param user - Authenticated user
 * @param roles - Array of allowed roles
 * @returns True if user has one of the roles
 */
export function hasRole(user: AuthUser, roles: Role[]): boolean {
  return roles.includes(user.role);
}

/**
 * Ensures user has required permission
 * @param user - Authenticated user
 * @param permission - Required permission
 * @throws ForbiddenError if user lacks permission
 */
export function requirePermission(user: AuthUser, permission: Permission): void {
  if (!hasPermission(user, permission)) {
    throw new ForbiddenError(`Insufficient permissions: ${permission} required`);
  }
}

/**
 * Ensures user has one of the required roles
 * @param user - Authenticated user
 * @param roles - Required roles
 * @throws ForbiddenError if user lacks role
 */
export function requireRole(user: AuthUser, roles: Role[]): void {
  if (!hasRole(user, roles)) {
    throw new ForbiddenError(`Insufficient permissions: ${roles.join(' or ')} role required`);
  }
}

/**
 * Checks if user is the owner of a resource
 * @param userId - User ID to check
 * @param ownerId - Owner ID of the resource
 * @returns True if user is the owner
 */
export function isOwner(userId: string, ownerId: string): boolean {
  return userId === ownerId;
}

/**
 * Ensures user is owner or has admin role
 * @param user - Authenticated user
 * @param ownerId - Owner ID of the resource
 * @throws ForbiddenError if user is not owner and not admin
 */
export function requireOwnerOrAdmin(user: AuthUser, ownerId: string): void {
  if (!isOwner(user.id, ownerId) && user.role !== 'ADMIN') {
    throw new ForbiddenError('You must be the owner or an admin to perform this action');
  }
}
