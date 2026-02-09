/**
 * Authentication Service
 * Business logic for authentication operations
 */

import { AuthRepository } from '@/lib/repositories/auth.repository';
import { hashPassword, verifyPassword } from '@/lib/utils/password';
import { generateToken } from '@/lib/utils/jwt';
import { ConflictError, UnauthorizedError } from '@/lib/utils/errors';
import type { SignupInput, LoginInput } from '@/lib/validators/auth.schema';

export class AuthService {
  /**
   * Registers a new user
   */
  static async signup(data: SignupInput) {
    // Check if email already exists
    const emailExists = await AuthRepository.emailExists(data.email);
    if (emailExists) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await AuthRepository.createUser({
      email: data.email,
      name: data.name,
      passwordHash,
      role: data.role || 'MEMBER',
    });

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user,
      token,
    };
  }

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
}
