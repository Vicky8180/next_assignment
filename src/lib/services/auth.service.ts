/**
 * Authentication Service
 * Business logic for authentication operations
 */

import { AuthRepository } from '@/lib/repositories/auth.repository';
import { verifyPassword, hashPassword } from '@/lib/utils/password';
import { generateToken } from '@/lib/utils/jwt';
import { UnauthorizedError } from '@/lib/utils/errors';
import type { LoginInput, ChangePasswordInput } from '@/lib/validators/auth.schema';

export class AuthService {
  /**
   * Authenticates a user and returns token
   */
  static async login(data: LoginInput) {
    // Find user by email
    const user = await AuthRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isValidPassword = await verifyPassword(data.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Remove passwordHash from response
    const { passwordHash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  /**
   * Gets user profile by ID
   */
  static async getProfile(userId: string) {
    const user = await AuthRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    return user;
  }

  /**
   * Changes user password (authenticated user only)
   */
  static async changePassword(userId: string, data: ChangePasswordInput) {
    // Get user with password hash
    const user = await AuthRepository.findByEmail(
      (await AuthRepository.findById(userId))!.email
    );
    
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    // Verify current password
    const isValidPassword = await verifyPassword(data.currentPassword, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await hashPassword(data.newPassword);

    // Update password
    const updatedUser = await AuthRepository.updatePassword(userId, newPasswordHash);

    return updatedUser;
  }
}
