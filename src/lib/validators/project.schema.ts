/**
 * Project Validation Schemas
 * Zod schemas for validating project-related requests
 */

import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters').max(100),
  description: z.string().max(500, 'Description must not exceed 500 characters').optional(),
  status: z.enum(['ACTIVE', 'ON_HOLD', 'COMPLETED']).optional().default('ACTIVE'),
});

export const updateProjectSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  status: z.enum(['ACTIVE', 'ON_HOLD', 'COMPLETED']).optional(),
});

export const addMemberSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),
});

export const removeMemberSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberSchema>;
