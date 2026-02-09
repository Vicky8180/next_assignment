/**
 * User Service
 * Business logic for user operations
 */

import { UserRepository } from '@/lib/repositories/user.repository';
import { requireRole } from '@/lib/middleware/rbac.middleware';
import type { AuthUser } from '@/lib/middleware/auth.middleware';

export class UserService {
  /**
   * Gets all users (for member assignment)
   */
  static async getAllUsers(user: AuthUser) {
    // Any authenticated user can view users for member assignment
    return UserRepository.findAll();
  }

  /**
   * Gets a user by ID
   */
  static async getUser(userId: string) {
    return UserRepository.findById(userId);
  }

  /**
   * Searches users by name or email
   */
  static async searchUsers(user: AuthUser, query: string) {
    return UserRepository.search(query);
  }
}
