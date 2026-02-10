/**
 * User Service
 * Business logic for user operations
 */

import { UserRepository } from '@/lib/repositories/user.repository';
import { requireRole } from '@/lib/middleware/rbac.middleware';
import { hashPassword } from '@/lib/utils/password';
import { ConflictError, NotFoundError, ForbiddenError } from '@/lib/utils/errors';
import { ActivityService } from './activity.service';
import type { AuthUser } from '@/lib/middleware/auth.middleware';
import type { CreateUserInput, UpdateUserInput } from '@/lib/validators/user.schema';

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

  /**
   * Creates a new user (admin only)
   */
  static async createUser(adminUser: AuthUser, data: CreateUserInput) {
    // Ensure only admins can create users
    requireRole(adminUser, ['ADMIN']);

    // Check if email already exists
    const emailExists = await UserRepository.emailExists(data.email);
    if (emailExists) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const newUser = await UserRepository.create({
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role,
    });

    // Log activity
    await ActivityService.logActivity({
      type: 'USER_CREATED',
      description: `Created user ${newUser.name} (${newUser.role})`,
      actorId: adminUser.id,
      metadata: {
        userId: newUser.id,
        userEmail: newUser.email,
        userRole: newUser.role,
      },
    });

    return newUser;
  }

  /**
   * Updates a user (admin only)
   */
  static async updateUser(adminUser: AuthUser, userId: string, data: UpdateUserInput) {
    // Ensure only admins can update users
    requireRole(adminUser, ['ADMIN']);

    // Check if user exists
    const existingUser = await UserRepository.findById(userId);
    if (!existingUser) {
      throw new NotFoundError('User not found');
    }

    // If updating email, check for conflicts
    if (data.email && data.email !== existingUser.email) {
      const emailExists = await UserRepository.emailExists(data.email);
      if (emailExists) {
        throw new ConflictError('Email already registered');
      }
    }

    // If demoting from ADMIN to MEMBER, check if it's the last admin
    if (data.role === 'MEMBER' && existingUser.role === 'ADMIN') {
      const adminCount = await UserRepository.countAdmins();
      if (adminCount <= 1) {
        throw new ForbiddenError('Cannot demote the last admin');
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (data.email) updateData.email = data.email;
    if (data.name) updateData.name = data.name;
    if (data.role) updateData.role = data.role;
    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
    }

    // Update user
    const updatedUser = await UserRepository.update(userId, updateData);

    // Log activity
    const changes = [];
    if (data.name) changes.push('name');
    if (data.email) changes.push('email');
    if (data.role) changes.push('role');
    if (data.password) changes.push('password');

    await ActivityService.logActivity({
      type: 'USER_UPDATED',
      description: `Updated user ${updatedUser.name} (${changes.join(', ')})`,
      actorId: adminUser.id,
      metadata: {
        userId: updatedUser.id,
        changedFields: changes,
      },
    });

    return updatedUser;
  }

  /**
   * Deletes a user (admin only)
   */
  static async deleteUser(adminUser: AuthUser, userId: string) {
    // Ensure only admins can delete users
    requireRole(adminUser, ['ADMIN']);

    // Check if user exists
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Prevent deleting the last admin
    if (user.role === 'ADMIN') {
      const adminCount = await UserRepository.countAdmins();
      if (adminCount <= 1) {
        throw new ForbiddenError('Cannot delete the last admin');
      }
    }

    // Delete user
    await UserRepository.delete(userId);

    // Log activity
    await ActivityService.logActivity({
      type: 'USER_DELETED',
      description: `Deleted user ${user.name} (${user.role})`,
      actorId: adminUser.id,
      metadata: {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
      },
    });

    return { success: true, message: 'User deleted successfully' };
  }
}
