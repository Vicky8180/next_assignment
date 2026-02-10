/**
 * User Repository
 * Data access layer for user-related database operations
 */

import { prisma } from '@/lib/prisma/client';

export class UserRepository {
  /**
   * Gets all users (for member assignment)
   */
  static async findAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Finds a user by ID
   */
  static async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  /**
   * Searches users by name or email
   */
  static async search(query: string) {
    return prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      take: 10,
    });
  }

  /**
   * Creates a new user (admin only operation)
   */
  static async create(data: {
    email: string;
    passwordHash: string;
    name: string;
    role: 'ADMIN' | 'MEMBER';
  }) {
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        name: data.name,
        role: data.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  /**
   * Updates a user by ID
   */
  static async update(
    id: string,
    data: {
      email?: string;
      passwordHash?: string;
      name?: string;
      role?: 'ADMIN' | 'MEMBER';
    }
  ) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Deletes a user by ID
   */
  static async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }

  /**
   * Counts the number of admin users
   */
  static async countAdmins() {
    return prisma.user.count({
      where: {
        role: 'ADMIN',
      },
    });
  }

  /**
   * Checks if an email already exists
   */
  static async emailExists(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    return !!user;
  }
}
