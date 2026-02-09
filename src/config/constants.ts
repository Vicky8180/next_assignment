/**
 * Application Constants
 * Centralized configuration for app-wide constants
 */

export const APP_NAME = 'Task Management System';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  TASKS: '/tasks',
  API: {
    AUTH: {
      LOGIN: '/api/auth/login',
      SIGNUP: '/api/auth/signup',
      LOGOUT: '/api/auth/logout',
    },
    PROJECTS: '/api/projects',
    TASKS: '/api/tasks',
    USERS: '/api/users',
  },
} as const;

export const ROLES = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
} as const;

export const PROJECT_STATUS = {
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
} as const;

export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const;

export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export const PRIORITY_COLORS = {
  LOW: 'text-green-600 bg-green-50',
  MEDIUM: 'text-yellow-600 bg-yellow-50',
  HIGH: 'text-red-600 bg-red-50',
} as const;

export const STATUS_COLORS = {
  TODO: 'text-gray-600 bg-gray-50',
  IN_PROGRESS: 'text-blue-600 bg-blue-50',
  DONE: 'text-green-600 bg-green-50',
} as const;

export const PROJECT_STATUS_COLORS = {
  ACTIVE: 'text-green-600 bg-green-50',
  ON_HOLD: 'text-yellow-600 bg-yellow-50',
  COMPLETED: 'text-gray-600 bg-gray-50',
} as const;
