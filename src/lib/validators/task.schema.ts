/**
 * Task Validation Schemas
 * Zod schemas for validating task-related requests
 */

import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters').max(200),
  description: z.string().max(1000, 'Description must not exceed 1000 characters').optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional().default('TODO'),
  dueDate: z.string().datetime().optional().nullable(),
  projectId: z.string().cuid('Invalid project ID'),
  assigneeId: z.string().cuid('Invalid assignee ID').optional().nullable(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  assigneeId: z.string().cuid('Invalid assignee ID').optional().nullable(),
});

export const taskQuerySchema = z.object({
  projectId: z.string().cuid().optional(),
  assigneeId: z.string().cuid().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
