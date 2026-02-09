import { Activity, Notification, ActivityType } from '@prisma/client';

// Extended types with relations

export interface ActivityWithRelations extends Activity {
  actor: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  project?: {
    id: string;
    name: string;
  } | null;
  task?: {
    id: string;
    title: string;
  } | null;
}

export type NotificationWithRelations = Notification;

// Re-export Prisma types for convenience
export type { ActivityType };

// API response types
export interface ActivitiesResponse {
  activities: ActivityWithRelations[];
  total?: number;
}

export interface NotificationsResponse {
  notifications: NotificationWithRelations[];
  total?: number;
}

export interface UnreadCountResponse {
  count: number;
}
